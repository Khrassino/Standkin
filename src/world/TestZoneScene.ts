import * as Phaser from 'phaser';
import { computeBodyDimensions, lerpAngle } from '../game/characterBody';
import { CharacterProfile } from '../game/characterProfile';
import {
  renderHeadLayer,
  renderTorsoAndHandsLayer,
  resolveSkinPalette,
} from '../game/characterRenderer';
import {
  renderPineCanopy,
  renderTreeGroundShadow,
  renderWoodTrunk,
} from '../game/treeRenderer';
import { AppearanceDataCatalog, ZoneDef, ZoneTreeDef } from '../game/dataValidator';
import { GameEventBus, WorldStateUpdatedEvent } from '../game/events';

const TORSO_TEX_KEY = 'strandkin-player-torso';
const HEAD_TEX_KEY = 'strandkin-player-head';
const WORLD_SPRITE_SCALE = 0.56;
const TREE_BAKE_SCALE = 2;

interface RenderedTreeVisual {
  def: ZoneTreeDef;
  canopySprite: Phaser.GameObjects.Image;
  alpha: number;
}

export interface TestZoneSceneConfig {
  bus: GameEventBus;
  zone: ZoneDef;
  profile: CharacterProfile;
  appearanceCatalog: AppearanceDataCatalog;
  initialPosition: { x: number; y: number; facingAngle: number };
}

function hexStringToNumber(hex: string): number {
  return Number.parseInt(hex.replace('#', ''), 16);
}

export class TestZoneScene extends Phaser.Scene {
  private readonly cfg: TestZoneSceneConfig;
  private torsoSprite!: Phaser.GameObjects.Image;
  private headSprite!: Phaser.GameObjects.Image;
  private shadowEllipse!: Phaser.GameObjects.Ellipse;
  private cameraTarget!: Phaser.GameObjects.Rectangle;
  private treeVisuals: RenderedTreeVisual[] = [];

  private keys!: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
  };

  private inputEnabled = true;
  private currentX: number;
  private currentY: number;
  private headAngle: number;
  private bodyAngle: number;
  private unsubState: (() => void) | null = null;

  constructor(cfg: TestZoneSceneConfig) {
    super({ key: 'TestZoneScene' });
    this.cfg = cfg;
    this.currentX = cfg.initialPosition.x;
    this.currentY = cfg.initialPosition.y;
    this.headAngle = cfg.initialPosition.facingAngle;
    this.bodyAngle = cfg.initialPosition.facingAngle;
  }

  setInputEnabled(enabled: boolean): void {
    this.inputEnabled = enabled;
  }

  private bakeCharacterTextures(): void {
    if (this.textures.exists(TORSO_TEX_KEY)) {
      this.textures.remove(TORSO_TEX_KEY);
    }
    if (this.textures.exists(HEAD_TEX_KEY)) {
      this.textures.remove(HEAD_TEX_KEY);
    }

    const dims = computeBodyDimensions(this.cfg.profile.body);
    const skin = resolveSkinPalette(
      this.cfg.profile.appearance,
      this.cfg.appearanceCatalog
    );

    const torsoTex = this.textures.createCanvas(TORSO_TEX_KEY, 240, 240);
    if (torsoTex) {
      const ctx = torsoTex.context;
      ctx.clearRect(0, 0, 240, 240);
      ctx.save();
      ctx.translate(120, 120);
      renderTorsoAndHandsLayer(ctx, dims, skin);
      ctx.restore();
      torsoTex.refresh();
    }

    const headTex = this.textures.createCanvas(HEAD_TEX_KEY, 180, 180);
    if (headTex) {
      const ctx = headTex.context;
      ctx.clearRect(0, 0, 180, 180);
      ctx.save();
      ctx.translate(90, 90);
      renderHeadLayer(
        ctx,
        dims,
        skin,
        0,
        this.cfg.profile.appearance,
        this.cfg.appearanceCatalog
      );
      ctx.restore();
      headTex.refresh();
    }
  }

  private buildTreeLayers(): void {
    this.treeVisuals = [];
    for (const tree of this.cfg.zone.trees) {
      const shadowKey = `strandkin-tree-shadow-${tree.id}`;
      const trunkKey = `strandkin-tree-trunk-${tree.id}`;
      const canopyKey = `strandkin-tree-canopy-${tree.id}`;

      if (this.textures.exists(shadowKey)) this.textures.remove(shadowKey);
      if (this.textures.exists(trunkKey)) this.textures.remove(trunkKey);
      if (this.textures.exists(canopyKey)) this.textures.remove(canopyKey);

      const shadowLogicalSize = Math.ceil(tree.canopyRadius * 2.6);
      const shadowTex = this.textures.createCanvas(
        shadowKey,
        shadowLogicalSize * TREE_BAKE_SCALE,
        shadowLogicalSize * TREE_BAKE_SCALE
      );
      if (shadowTex) {
        const ctx = shadowTex.context;
        ctx.clearRect(
          0,
          0,
          shadowLogicalSize * TREE_BAKE_SCALE,
          shadowLogicalSize * TREE_BAKE_SCALE
        );
        ctx.save();
        ctx.scale(TREE_BAKE_SCALE, TREE_BAKE_SCALE);
        ctx.translate(shadowLogicalSize / 2, shadowLogicalSize / 2);
        renderTreeGroundShadow(ctx, tree.canopyRadius);
        ctx.restore();
        shadowTex.refresh();
      }
      this.add
        .image(tree.x - 6, tree.y + 8, shadowKey)
        .setScale(1 / TREE_BAKE_SCALE)
        .setDepth(4);

      const trunkLogicalSize = Math.ceil(tree.trunkRadius * 3.4);
      const trunkTex = this.textures.createCanvas(
        trunkKey,
        trunkLogicalSize * TREE_BAKE_SCALE,
        trunkLogicalSize * TREE_BAKE_SCALE
      );
      if (trunkTex) {
        const ctx = trunkTex.context;
        ctx.clearRect(
          0,
          0,
          trunkLogicalSize * TREE_BAKE_SCALE,
          trunkLogicalSize * TREE_BAKE_SCALE
        );
        ctx.save();
        ctx.scale(TREE_BAKE_SCALE, TREE_BAKE_SCALE);
        ctx.translate(trunkLogicalSize / 2, trunkLogicalSize / 2);
        renderWoodTrunk(ctx, tree.trunkRadius, tree.seed);
        ctx.restore();
        trunkTex.refresh();
      }
      this.add
        .image(tree.x, tree.y, trunkKey)
        .setScale(1 / TREE_BAKE_SCALE)
        .setDepth(5);

      const canopyLogicalSize = Math.ceil(tree.canopyRadius * 2.45);
      const canopyTex = this.textures.createCanvas(
        canopyKey,
        canopyLogicalSize * TREE_BAKE_SCALE,
        canopyLogicalSize * TREE_BAKE_SCALE
      );
      if (canopyTex) {
        const ctx = canopyTex.context;
        ctx.clearRect(
          0,
          0,
          canopyLogicalSize * TREE_BAKE_SCALE,
          canopyLogicalSize * TREE_BAKE_SCALE
        );
        ctx.save();
        ctx.scale(TREE_BAKE_SCALE, TREE_BAKE_SCALE);
        ctx.translate(canopyLogicalSize / 2, canopyLogicalSize / 2);
        renderPineCanopy(ctx, tree.canopyRadius, tree.variant, tree.seed);
        ctx.restore();
        canopyTex.refresh();
      }

      const canopySprite = this.add
        .image(tree.x, tree.y, canopyKey)
        .setScale(1 / TREE_BAKE_SCALE)
        .setRotation(tree.rotation)
        .setDepth(30);

      this.treeVisuals.push({
        def: tree,
        canopySprite,
        alpha: 1,
      });
    }
  }

  private buildZoneGraphics(): void {
    const { zone } = this.cfg;
    const g = this.add.graphics();

    // Base ground
    g.fillStyle(hexStringToNumber(zone.palette.ground), 1);
    g.fillRect(0, 0, zone.width, zone.height);

    // Subtle clearing accent around center spawn
    g.fillStyle(hexStringToNumber(zone.palette.groundAccent), 0.75);
    g.fillCircle(zone.spawn.x, zone.spawn.y, 290);

    // Architectural metric grid (100px cells)
    g.lineStyle(1, hexStringToNumber(zone.palette.grid), 0.7);
    for (let gx = 0; gx <= zone.width; gx += 100) {
      g.lineBetween(gx, 0, gx, zone.height);
    }
    for (let gy = 0; gy <= zone.height; gy += 100) {
      g.lineBetween(0, gy, zone.width, gy);
    }

    // Perimeter boundary line
    g.lineStyle(3, hexStringToNumber(zone.palette.border), 0.9);
    g.strokeRect(2, 2, zone.width - 4, zone.height - 4);

    // Zone obstacles from zones.json
    for (const obs of zone.obstacles) {
      const fillNum = hexStringToNumber(obs.color);
      const strokeNum = hexStringToNumber(obs.stroke);
      g.fillStyle(fillNum, 1);
      g.lineStyle(3, strokeNum, 1);
      if (obs.kind === 'rect') {
        g.fillRect(obs.x, obs.y, obs.width, obs.height);
        g.strokeRect(obs.x, obs.y, obs.width, obs.height);
      } else {
        g.fillCircle(obs.x, obs.y, obs.radius);
        g.strokeCircle(obs.x, obs.y, obs.radius);
      }
    }
  }

  create(): void {
    const { zone } = this.cfg;

    this.input.setDefaultCursor('crosshair');
    this.buildZoneGraphics();
    this.buildTreeLayers();
    this.bakeCharacterTextures();

    const dims = computeBodyDimensions(this.cfg.profile.body);
    const groundRadius =
      Math.max(dims.shadowRadiusX, dims.shadowRadiusY) * WORLD_SPRITE_SCALE * 2;
    this.shadowEllipse = this.add
      .ellipse(
        this.currentX,
        this.currentY + 3,
        groundRadius,
        groundRadius,
        0x000000,
        0.28
      )
      .setDepth(9);

    this.torsoSprite = this.add
      .image(this.currentX, this.currentY, TORSO_TEX_KEY)
      .setScale(WORLD_SPRITE_SCALE)
      .setDepth(10);

    this.headSprite = this.add
      .image(this.currentX, this.currentY, HEAD_TEX_KEY)
      .setScale(WORLD_SPRITE_SCALE)
      .setDepth(20);

    this.cameraTarget = this.add
      .rectangle(this.currentX, this.currentY, 2, 2, 0x000000, 0)
      .setVisible(false);

    this.cameras.main.setBounds(0, 0, zone.width, zone.height);
    this.cameras.main.startFollow(this.cameraTarget, true, 0.16, 0.16);

    if (this.input.keyboard) {
      this.keys = {
        W: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        A: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        S: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        D: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      };
    }

    this.unsubState = this.cfg.bus.on(
      'world:stateUpdated',
      (state: WorldStateUpdatedEvent) => {
        this.currentX = state.x;
        this.currentY = state.y;
        this.headAngle = state.facingAngle;
      }
    );

    this.syncVisualTransforms(0.016);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.unsubState?.();
      this.unsubState = null;
      this.treeVisuals = [];
    });
  }

  private syncVisualTransforms(dt: number): void {
    const dims = computeBodyDimensions(this.cfg.profile.body);
    this.bodyAngle = lerpAngle(this.bodyAngle, this.headAngle, Math.min(1, dt * 8));
    const bodyRot = this.bodyAngle - Math.PI / 2;
    const headRot = this.headAngle - Math.PI / 2;

    this.shadowEllipse.setPosition(this.currentX, this.currentY + 3);
    this.torsoSprite.setPosition(this.currentX, this.currentY).setRotation(bodyRot);

    const neckOffset = dims.headCenterY * WORLD_SPRITE_SCALE;
    const headX = this.currentX - Math.sin(bodyRot) * neckOffset;
    const headY = this.currentY + Math.cos(bodyRot) * neckOffset;
    this.headSprite.setPosition(headX, headY).setRotation(headRot);

    const canopyTriggerPad = this.cfg.zone.playerCollisionRadius * 0.7;
    const fadeBlend = Math.min(1, dt * 10);
    for (const treeVisual of this.treeVisuals) {
      const dist = Math.hypot(
        this.currentX - treeVisual.def.x,
        this.currentY - treeVisual.def.y
      );
      const isUnderCanopy = dist < treeVisual.def.canopyRadius + canopyTriggerPad;
      const targetAlpha = isUnderCanopy ? 0.34 : 1;
      treeVisual.alpha += (targetAlpha - treeVisual.alpha) * fadeBlend;
      treeVisual.canopySprite.setAlpha(treeVisual.alpha);
    }

    this.cameraTarget.setPosition(this.currentX, this.currentY);
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(0.05, Math.max(0.001, delta / 1000));

    if (this.inputEnabled && this.keys) {
      let moveX = 0;
      let moveY = 0;
      if (this.keys.A.isDown) moveX -= 1;
      if (this.keys.D.isDown) moveX += 1;
      if (this.keys.W.isDown) moveY -= 1;
      if (this.keys.S.isDown) moveY += 1;

      const pointer = this.input.activePointer;
      const worldPt = pointer.positionToCamera(this.cameras.main) as Phaser.Math.Vector2;
      const aimWorldX = Number.isFinite(worldPt?.x) ? worldPt.x : this.currentX;
      const aimWorldY = Number.isFinite(worldPt?.y) ? worldPt.y : this.currentY + 80;

      this.cfg.bus.emit('world:input', {
        moveX,
        moveY,
        aimWorldX,
        aimWorldY,
        dt,
      });
    }

    this.syncVisualTransforms(dt);
  }
}
