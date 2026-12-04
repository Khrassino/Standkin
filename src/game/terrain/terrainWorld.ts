import type {
  TreeSeasonId,
  ZoneDef,
  ZoneObstacleDef,
  ZonePropDef,
  ZoneTreeDef,
} from '../dataValidator';
import { generateChunk } from './chunkGenerator';
import { chunkKey } from './rng';
import { SpatialHash } from './spatialHash';
import type {
  TerrainChunk,
  TerrainSeasonProfile,
  TerrainStats,
} from './terrainTypes';

const DEFAULT_CHUNK_SIZE = 512;

function obstacleBounds(obstacle: ZoneObstacleDef): {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  radius: number;
} {
  if (obstacle.kind === 'rect') {
    return {
      minX: obstacle.x,
      minY: obstacle.y,
      maxX: obstacle.x + obstacle.width,
      maxY: obstacle.y + obstacle.height,
      radius: Math.hypot(obstacle.width, obstacle.height) / 2,
    };
  }
  return {
    minX: obstacle.x - obstacle.radius,
    minY: obstacle.y - obstacle.radius,
    maxX: obstacle.x + obstacle.radius,
    maxY: obstacle.y + obstacle.radius,
    radius: obstacle.radius,
  };
}

/**
 * Unified, Phaser-free view of a zone's world:
 * - authored trees/props/obstacles are bucketed by chunk;
 * - generated chunk data is deterministic and cached lazily;
 * - collision queries only touch nearby chunks.
 *
 * The renderer and the simulation consume the same instance so visuals and
 * colliders can never disagree.
 */
export class TerrainWorld {
  readonly chunkSize: number;
  readonly hasGenerator: boolean;
  readonly seed: number;

  private readonly zone: ZoneDef;
  private readonly chunks = new Map<string, TerrainChunk>();
  private readonly authoredTreesByChunk = new Map<string, ZoneTreeDef[]>();
  private readonly authoredPropsByChunk = new Map<string, ZonePropDef[]>();
  private readonly obstaclesByChunk = new Map<string, ZoneObstacleDef[]>();
  private readonly staticTrees = new SpatialHash<ZoneTreeDef>(256);
  private readonly staticObstacles = new SpatialHash<ZoneObstacleDef>(384);
  private readonly maxObstacleRadius: number;
  private readonly totalChunksX: number;
  private readonly totalChunksY: number;

  constructor(zone: ZoneDef) {
    this.zone = zone;
    this.hasGenerator = Boolean(zone.generator);
    this.seed = zone.generator?.seed ?? 0;
    this.chunkSize = zone.generator?.chunkSize ?? DEFAULT_CHUNK_SIZE;
    this.totalChunksX = Math.ceil(zone.width / this.chunkSize);
    this.totalChunksY = Math.ceil(zone.height / this.chunkSize);

    let maxObstacleRadius = 0;

    for (const tree of zone.trees) {
      const cx = Math.floor(tree.x / this.chunkSize);
      const cy = Math.floor(tree.y / this.chunkSize);
      this.pushToBucket(this.authoredTreesByChunk, chunkKey(cx, cy), tree);
      this.staticTrees.insert(tree.x, tree.y, tree.trunkRadius, tree);
    }

    for (const prop of zone.props) {
      const cx = Math.floor(prop.x / this.chunkSize);
      const cy = Math.floor(prop.y / this.chunkSize);
      this.pushToBucket(this.authoredPropsByChunk, chunkKey(cx, cy), prop);
    }

    for (const obstacle of zone.obstacles) {
      const bounds = obstacleBounds(obstacle);
      maxObstacleRadius = Math.max(maxObstacleRadius, bounds.radius);
      this.staticObstacles.insert(
        obstacle.x + (obstacle.kind === 'rect' ? obstacle.width / 2 : 0),
        obstacle.y + (obstacle.kind === 'rect' ? obstacle.height / 2 : 0),
        bounds.radius,
        obstacle
      );

      const minCx = Math.floor(bounds.minX / this.chunkSize);
      const maxCx = Math.floor(bounds.maxX / this.chunkSize);
      const minCy = Math.floor(bounds.minY / this.chunkSize);
      const maxCy = Math.floor(bounds.maxY / this.chunkSize);
      for (let cy = minCy; cy <= maxCy; cy++) {
        for (let cx = minCx; cx <= maxCx; cx++) {
          this.pushToBucket(this.obstaclesByChunk, chunkKey(cx, cy), obstacle);
        }
      }
    }

    this.maxObstacleRadius = maxObstacleRadius;
  }

  private pushToBucket<T>(map: Map<string, T[]>, key: string, item: T): void {
    const bucket = map.get(key);
    if (bucket) {
      bucket.push(item);
    } else {
      map.set(key, [item]);
    }
  }

  getZone(): ZoneDef {
    return this.zone;
  }

  get totalChunks(): number {
    return this.totalChunksX * this.totalChunksY;
  }

  get chunkCountX(): number {
    return this.totalChunksX;
  }

  get chunkCountY(): number {
    return this.totalChunksY;
  }

  isInside(cx: number, cy: number): boolean {
    return cx >= 0 && cy >= 0 && cx < this.totalChunksX && cy < this.totalChunksY;
  }

  getChunk(cx: number, cy: number): TerrainChunk | null {
    if (!this.isInside(cx, cy)) return null;

    const key = chunkKey(cx, cy);
    const cached = this.chunks.get(key);
    if (cached) return cached;

    const chunk = generateChunk(
      this.zone,
      cx,
      cy,
      this.chunkSize,
      this.zone.generator?.tileSize
    );

    const authoredTrees = this.authoredTreesByChunk.get(key);
    if (authoredTrees) chunk.trees.push(...authoredTrees);

    const authoredProps = this.authoredPropsByChunk.get(key);
    if (authoredProps) chunk.props.push(...authoredProps);

    const obstacles = this.obstaclesByChunk.get(key);
    if (obstacles) chunk.obstacles.push(...obstacles);

    this.chunks.set(key, chunk);
    return chunk;
  }

  getChunkAt(x: number, y: number): TerrainChunk | null {
    return this.getChunk(
      Math.floor(x / this.chunkSize),
      Math.floor(y / this.chunkSize)
    );
  }

  /** Returns candidate trees whose collision trunk can reach the query circle. */
  queryTreesNear(x: number, y: number, radius: number): ZoneTreeDef[] {
    const found = new Map<string, ZoneTreeDef>();

    for (const tree of this.staticTrees.query(x, y, radius)) {
      found.set(tree.id, tree);
    }

    const minCx = Math.floor((x - radius) / this.chunkSize);
    const maxCx = Math.floor((x + radius) / this.chunkSize);
    const minCy = Math.floor((y - radius) / this.chunkSize);
    const maxCy = Math.floor((y + radius) / this.chunkSize);

    for (let cy = minCy; cy <= maxCy; cy++) {
      for (let cx = minCx; cx <= maxCx; cx++) {
        const chunk = this.getChunk(cx, cy);
        if (!chunk) continue;
        for (const tree of chunk.trees) {
          if (found.has(tree.id)) continue;
          if (Math.hypot(tree.x - x, tree.y - y) <= radius + tree.trunkRadius) {
            found.set(tree.id, tree);
          }
        }
      }
    }

    return Array.from(found.values());
  }

  queryObstaclesNear(x: number, y: number, radius: number): ZoneObstacleDef[] {
    return this.staticObstacles.query(x, y, radius + this.maxObstacleRadius);
  }

  getSeasonProfile(season: TreeSeasonId): TerrainSeasonProfile {
    const generator = this.zone.generator;
    if (generator) {
      return {
        id: season,
        palette: generator.seasonPalettes[season],
        snowCover: generator.snowCover[season] ?? 0,
      };
    }

    return {
      id: season,
      palette: {
        base: this.zone.palette.ground,
        accent: this.zone.palette.groundAccent,
        moss: this.zone.palette.ground,
        soil: this.zone.palette.ground,
        litter: this.zone.palette.groundAccent,
        snow: '#E7EEF3',
      },
      snowCover: 0,
    };
  }

  getAccentRadius(): number {
    return this.zone.generator?.clearingRadius ?? 290;
  }

  getStats(): TerrainStats {
    return {
      generatedChunks: this.chunks.size,
      authoredTrees: this.zone.trees.length,
      authoredProps: this.zone.props.length,
      authoredObstacles: this.zone.obstacles.length,
      generatorEnabled: this.hasGenerator,
      seed: this.seed,
    };
  }
}

export function createTerrainWorld(zone: ZoneDef): TerrainWorld {
  return new TerrainWorld(zone);
}
