import { normalizeAngle } from './characterBody';
import {
  ContentRegistry,
  TreeSeasonId,
  ZoneDef,
  ZoneObstacleDef,
} from './dataValidator';
import { GameEventBus, WorldInputEvent, WorldStateUpdatedEvent } from './events';
import {
  GameRunSave,
  SaveSlotRecord,
  loadSaveSlots,
  saveRunToSlot,
  switchSavePresetFlagsOnly,
} from './saves';
import { TerrainWorld, createTerrainWorld } from './terrain/terrainWorld';

export interface WorldPlayerState {
  zoneId: string;
  x: number;
  y: number;
  facingAngle: number;
  moving: boolean;
}

function resolveCircleVsRect(
  px: number,
  py: number,
  radius: number,
  rx: number,
  ry: number,
  rw: number,
  rh: number
): { x: number; y: number } {
  const closestX = Math.max(rx, Math.min(px, rx + rw));
  const closestY = Math.max(ry, Math.min(py, ry + rh));
  const dx = px - closestX;
  const dy = py - closestY;
  const distSq = dx * dx + dy * dy;

  if (distSq >= radius * radius) {
    return { x: px, y: py };
  }

  if (distSq > 0.0001) {
    const dist = Math.sqrt(distSq);
    const push = radius - dist;
    return {
      x: px + (dx / dist) * push,
      y: py + (dy / dist) * push,
    };
  }

  // Center is inside the rectangle — push out along shallowest axis
  const leftPen = px - rx;
  const rightPen = rx + rw - px;
  const topPen = py - ry;
  const bottomPen = ry + rh - py;
  const minPen = Math.min(leftPen, rightPen, topPen, bottomPen);

  if (minPen === leftPen) return { x: rx - radius, y: py };
  if (minPen === rightPen) return { x: rx + rw + radius, y: py };
  if (minPen === topPen) return { x: px, y: ry - radius };
  return { x: px, y: ry + rh + radius };
}

function resolveCircleVsCircle(
  px: number,
  py: number,
  radius: number,
  cx: number,
  cy: number,
  cr: number
): { x: number; y: number } {
  const dx = px - cx;
  const dy = py - cy;
  const minDist = radius + cr;
  const distSq = dx * dx + dy * dy;

  if (distSq >= minDist * minDist) {
    return { x: px, y: py };
  }

  if (distSq > 0.0001) {
    const dist = Math.sqrt(distSq);
    const push = minDist - dist;
    return {
      x: px + (dx / dist) * push,
      y: py + (dy / dist) * push,
    };
  }

  return { x: cx + minDist, y: cy };
}

function resolveObstacleCollision(
  px: number,
  py: number,
  radius: number,
  obstacle: ZoneObstacleDef
): { x: number; y: number } {
  if (obstacle.kind === 'rect') {
    return resolveCircleVsRect(
      px,
      py,
      radius,
      obstacle.x,
      obstacle.y,
      obstacle.width,
      obstacle.height
    );
  }
  return resolveCircleVsCircle(px, py, radius, obstacle.x, obstacle.y, obstacle.radius);
}

export class WorldSimulation {
  private state: WorldPlayerState;
  private readonly zone: ZoneDef;
  private readonly terrain?: TerrainWorld;

  constructor(
    zone: ZoneDef,
    initial?: Partial<WorldPlayerState>,
    terrain?: TerrainWorld
  ) {
    this.zone = zone;
    this.terrain = terrain;
    this.state = {
      zoneId: zone.id,
      x: initial?.x ?? zone.spawn.x,
      y: initial?.y ?? zone.spawn.y,
      facingAngle: initial?.facingAngle ?? zone.spawn.facingAngle,
      moving: false,
    };
  }

  getState(): WorldPlayerState {
    return { ...this.state };
  }

  step(input: WorldInputEvent): WorldStateUpdatedEvent {
    const dt = Math.max(0, Math.min(0.05, Number.isFinite(input.dt) ? input.dt : 0));

    let mx = Number.isFinite(input.moveX) ? input.moveX : 0;
    let my = Number.isFinite(input.moveY) ? input.moveY : 0;
    const len = Math.hypot(mx, my);
    const moving = len > 0.01;
    if (len > 1) {
      mx /= len;
      my /= len;
    }

    let nextX = this.state.x + mx * this.zone.playerMoveSpeed * dt;
    let nextY = this.state.y + my * this.zone.playerMoveSpeed * dt;

    const r = this.zone.playerCollisionRadius;
    const obstacles = this.terrain
      ? this.terrain.queryObstaclesNear(nextX, nextY, r)
      : this.zone.obstacles;
    for (const obstacle of obstacles) {
      const resolved = resolveObstacleCollision(nextX, nextY, r, obstacle);
      nextX = resolved.x;
      nextY = resolved.y;
    }

    const treeCandidates = this.terrain
      ? this.terrain.queryTreesNear(nextX, nextY, r + 48)
      : this.zone.trees;
    for (const tree of treeCandidates) {
      const resolved = resolveCircleVsCircle(
        nextX,
        nextY,
        r,
        tree.x,
        tree.y,
        tree.trunkRadius
      );
      nextX = resolved.x;
      nextY = resolved.y;
    }

    nextX = Math.max(r, Math.min(this.zone.width - r, nextX));
    nextY = Math.max(r, Math.min(this.zone.height - r, nextY));

    let nextAngle = this.state.facingAngle;
    if (Number.isFinite(input.aimWorldX) && Number.isFinite(input.aimWorldY)) {
      const dx = input.aimWorldX - nextX;
      const dy = input.aimWorldY - nextY;
      if (dx * dx + dy * dy > 4) {
        nextAngle = normalizeAngle(Math.atan2(dy, dx));
      }
    }

    this.state = {
      zoneId: this.zone.id,
      x: nextX,
      y: nextY,
      facingAngle: nextAngle,
      moving,
    };

    return this.getState();
  }
}

export interface WorldSystemsHandle {
  getRunSave: () => GameRunSave;
  getZone: () => ZoneDef;
  getTerrain: () => TerrainWorld;
  dispose: () => void;
}

/**
 * Connects pure WorldSimulation, SaveSystem, and Preset flag switching via EventBus.
 * Systems never invoke each other directly outside event subscriptions.
 */
export function createWorldSystemsBridge(
  bus: GameEventBus,
  initialRunSave: GameRunSave,
  registry: ContentRegistry,
  storage?: Storage
): WorldSystemsHandle {
  const zone =
    registry.zones.zones.find((z) => z.id === initialRunSave.world.zoneId) ??
    registry.zones.zones.find((z) => z.id === registry.zones.defaultZoneId) ??
    registry.zones.zones[0];

  const initialSeason: TreeSeasonId =
    initialRunSave.world.season ?? zone.defaultSeason;

  let currentRunSave: GameRunSave = {
    ...initialRunSave,
    world: {
      zoneId: zone.id,
      x: initialRunSave.world.x,
      y: initialRunSave.world.y,
      facingAngle: initialRunSave.world.facingAngle,
      season: initialSeason,
    },
  };

  const terrain = createTerrainWorld(zone);
  const sim = new WorldSimulation(zone, currentRunSave.world, terrain);

  const unsubInput = bus.on('world:input', (input) => {
    const updated = sim.step(input);
    currentRunSave = {
      ...currentRunSave,
      world: {
        ...currentRunSave.world,
        zoneId: updated.zoneId,
        x: updated.x,
        y: updated.y,
        facingAngle: updated.facingAngle,
      },
    };
    bus.emit('world:stateUpdated', updated);
  });

  const unsubSeason = bus.on('world:seasonChanged', ({ season }) => {
    currentRunSave = {
      ...currentRunSave,
      world: { ...currentRunSave.world, season },
    };
  });

  const unsubSave = bus.on('save:requested', ({ slotIndex }) => {
    const existingSlots: SaveSlotRecord[] = loadSaveSlots(storage, registry);
    const updatedAtIso = new Date().toISOString();
    const updatedSlots = saveRunToSlot(
      existingSlots,
      slotIndex,
      currentRunSave,
      storage,
      updatedAtIso
    );
    bus.emit('save:completed', {
      slotIndex,
      slots: updatedSlots,
      updatedAtIso,
      runSave: currentRunSave,
    });
  });

  const unsubPresetSwitch = bus.on('preset:switchRequested', ({ presetId }) => {
    const updated = switchSavePresetFlagsOnly(
      currentRunSave,
      presetId,
      registry.presets,
      registry.traits
    );
    currentRunSave = updated;
    bus.emit('preset:switched', {
      presetId: updated.character.presetId,
      flags: { ...updated.character.flags },
      runSave: updated,
    });
  });

  return {
    getRunSave: () => currentRunSave,
    getZone: () => zone,
    getTerrain: () => terrain,
    dispose: () => {
      unsubInput();
      unsubSeason();
      unsubSave();
      unsubPresetSwitch();
    },
  };
}
