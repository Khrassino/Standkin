import {
  CharacterBodyConfig,
  ComputedBodyDimensions,
  computeBodyDimensions,
} from './characterBody';
import {
  CharacterAppearanceConfig,
  interpolateSkinTonePalette,
} from './characterProfile';
import { AppearanceDataCatalog } from './dataValidator';

export interface SkinPalette {
  base: string;
  light: string;
  midShadow: string;
  deepShadow: string;
}

export interface RenderCharacterOptions {
  /** Facing angle in radians where +Math.PI/2 faces downward (+Y) */
  facingAngle: number;
  /** Optional independent head aim angle in radians; defaults to facingAngle */
  headAngle?: number;
  zoom?: number;
  appearance?: CharacterAppearanceConfig;
  appearanceCatalog?: AppearanceDataCatalog;
}

const INK_COLOR = '#090807';
const DEFAULT_SKIN_PALETTE: SkinPalette = {
  light: '#98765F',
  base: '#8B6A54',
  midShadow: '#785945',
  deepShadow: '#624636',
};

export function resolveSkinPalette(
  appearance?: CharacterAppearanceConfig,
  catalog?: AppearanceDataCatalog
): SkinPalette {
  if (!appearance || !catalog) {
    return DEFAULT_SKIN_PALETTE;
  }
  return interpolateSkinTonePalette(catalog, appearance.skinTone);
}

function buildTorsoPath(ctx: CanvasRenderingContext2D, d: ComputedBodyDimensions) {
  const isFemale = d.bodyType === 'female';
  const neckY = -d.torsoLen * 0.48;
  const shoulderOuterX = d.shoulderHalf;
  const shoulderReach = Math.max(12, shoulderOuterX - d.waistHalf);

  const shoulderTopX = d.neckHalf + (shoulderOuterX - d.neckHalf) * (isFemale ? 0.62 : 0.72);
  const shoulderTopY = d.shoulderY - (isFemale ? 9 : 11);
  const armpitY = d.armpitY + (isFemale ? 4 : 3);

  ctx.beginPath();
  ctx.moveTo(0, neckY - 4);

  ctx.bezierCurveTo(
    d.neckHalf * 0.85,
    neckY - 1,
    d.neckHalf + (shoulderTopX - d.neckHalf) * 0.48,
    neckY + (shoulderTopY - neckY) * (isFemale ? 0.62 : 0.45),
    shoulderTopX,
    shoulderTopY
  );

  if (isFemale) {
    ctx.bezierCurveTo(
      shoulderOuterX + 3,
      shoulderTopY + 3,
      shoulderOuterX + 3,
      armpitY + 4,
      d.waistHalf + shoulderReach * 0.24,
      armpitY + 2
    );
  } else {
    ctx.bezierCurveTo(
      shoulderOuterX + 4,
      shoulderTopY + 1,
      shoulderOuterX + 4,
      armpitY + 5,
      d.waistHalf + shoulderReach * 0.26,
      armpitY + 2
    );
  }

  ctx.quadraticCurveTo(d.waistHalf + 1, armpitY + 3, d.waistHalf, d.chestSideY);

  if (isFemale) {
    const lobeY = d.torsoBottomY + d.breastLobeDepth;
    const cleavageY = d.torsoBottomY + d.breastLobeDepth * 0.62;
    const peakX = d.breastSpreadX;

    ctx.bezierCurveTo(
      d.waistHalf + 1,
      d.chestSideY + (lobeY - d.chestSideY) * 0.65,
      peakX + (d.waistHalf - peakX) * 0.68,
      lobeY + 1,
      peakX,
      lobeY
    );
    ctx.bezierCurveTo(
      peakX * 0.52,
      lobeY - 0.5,
      peakX * 0.25,
      cleavageY + 1,
      0,
      cleavageY
    );
    ctx.bezierCurveTo(
      -peakX * 0.25,
      cleavageY + 1,
      -peakX * 0.52,
      lobeY - 0.5,
      -peakX,
      lobeY
    );
    ctx.bezierCurveTo(
      -peakX - (d.waistHalf - peakX) * 0.68,
      lobeY + 1,
      -d.waistHalf - 1,
      d.chestSideY + (lobeY - d.chestSideY) * 0.65,
      -d.waistHalf,
      d.chestSideY
    );
  } else {
    const chestFrontY = d.torsoBottomY + d.chestProjection * 0.72;
    const cornerX = d.waistHalf * 0.68;

    ctx.bezierCurveTo(
      d.waistHalf - 1,
      d.chestSideY + (chestFrontY - d.chestSideY) * 0.66,
      cornerX + 9,
      chestFrontY - 1,
      cornerX,
      chestFrontY
    );
    ctx.bezierCurveTo(
      cornerX * 0.45,
      chestFrontY + 2.5,
      -cornerX * 0.45,
      chestFrontY + 2.5,
      -cornerX,
      chestFrontY
    );
    ctx.bezierCurveTo(
      -cornerX - 9,
      chestFrontY - 1,
      -d.waistHalf + 1,
      d.chestSideY + (chestFrontY - d.chestSideY) * 0.66,
      -d.waistHalf,
      d.chestSideY
    );
  }

  ctx.quadraticCurveTo(
    -d.waistHalf - 1,
    armpitY + 3,
    -d.waistHalf - shoulderReach * (isFemale ? 0.24 : 0.26),
    armpitY + 2
  );

  if (isFemale) {
    ctx.bezierCurveTo(
      -shoulderOuterX - 3,
      armpitY + 4,
      -shoulderOuterX - 3,
      shoulderTopY + 3,
      -shoulderTopX,
      shoulderTopY
    );
  } else {
    ctx.bezierCurveTo(
      -shoulderOuterX - 4,
      armpitY + 5,
      -shoulderOuterX - 4,
      shoulderTopY + 1,
      -shoulderTopX,
      shoulderTopY
    );
  }

  ctx.bezierCurveTo(
    -d.neckHalf - (shoulderTopX - d.neckHalf) * 0.48,
    neckY + (shoulderTopY - neckY) * (isFemale ? 0.62 : 0.45),
    -d.neckHalf * 0.85,
    neckY - 1,
    0,
    neckY - 4
  );

  ctx.closePath();
}

function renderTorso(
  ctx: CanvasRenderingContext2D,
  d: ComputedBodyDimensions,
  skin: SkinPalette
) {
  const isFemale = d.bodyType === 'female';

  buildTorsoPath(ctx, d);
  ctx.save();
  ctx.clip();

  const torsoGrad = ctx.createLinearGradient(
    0,
    -d.torsoLen * 0.5,
    0,
    d.torsoBottomY + d.chestProjection + 12
  );
  torsoGrad.addColorStop(0, skin.midShadow);
  torsoGrad.addColorStop(0.32, skin.light);
  torsoGrad.addColorStop(0.75, skin.base);
  torsoGrad.addColorStop(1, skin.midShadow);
  ctx.fillStyle = torsoGrad;
  ctx.fillRect(-160, -140, 320, 300);

  ctx.strokeStyle = 'rgba(32, 20, 14, 0.26)';
  ctx.lineWidth = 12;
  ctx.lineJoin = 'round';
  buildTorsoPath(ctx, d);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(42, 26, 18, 0.18)';
  ctx.lineWidth = isFemale ? 5.0 : 6.0;
  ctx.lineCap = 'round';
  for (const sign of [-1, 1] as const) {
    ctx.beginPath();
    ctx.moveTo(sign * (d.shoulderHalf * 0.66), d.shoulderY - 5);
    ctx.quadraticCurveTo(
      sign * (d.waistHalf * 1.02),
      d.armpitY,
      sign * (d.waistHalf * 0.78),
      d.armpitY + 11
    );
    ctx.stroke();
  }

  if (isFemale) {
    const lobeY = d.torsoBottomY + d.breastLobeDepth;
    const cleavageY = d.torsoBottomY + d.breastLobeDepth * 0.62;
    const peakX = d.breastSpreadX;
    const breastIntensity = Math.min(1, d.breastLobeDepth / 12.5);

    ctx.fillStyle = `rgba(38, 23, 16, ${0.18 + breastIntensity * 0.20})`;
    ctx.beginPath();
    ctx.moveTo(-d.waistHalf, d.chestSideY);
    ctx.quadraticCurveTo(-peakX, lobeY - 4, 0, cleavageY - 8 - breastIntensity * 3);
    ctx.quadraticCurveTo(peakX, lobeY - 4, d.waistHalf, d.chestSideY);
    ctx.lineTo(d.waistHalf + 6, lobeY + 12);
    ctx.lineTo(-d.waistHalf - 6, lobeY + 12);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = `rgba(255, 232, 214, ${0.10 + breastIntensity * 0.12})`;
    for (const sign of [-1, 1] as const) {
      ctx.beginPath();
      ctx.ellipse(
        sign * peakX * 0.9,
        lobeY - 8 - breastIntensity * 2.5,
        Math.max(8, peakX * 0.56),
        Math.max(5, 4.5 + breastIntensity * 3.5),
        sign * 0.16,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
  } else {
    const chestFrontY = d.torsoBottomY + d.chestProjection * 0.72;
    const pecIntensity = Math.min(1, d.chestContourDepth / 9.5);

    ctx.fillStyle = `rgba(38, 23, 16, ${0.20 + pecIntensity * 0.22})`;
    ctx.beginPath();
    ctx.moveTo(-d.waistHalf * 0.88, chestFrontY - 11 - pecIntensity * 2);
    ctx.quadraticCurveTo(
      -d.waistHalf * 0.35,
      chestFrontY - 8,
      0,
      chestFrontY - 12 - pecIntensity * 2
    );
    ctx.quadraticCurveTo(
      d.waistHalf * 0.35,
      chestFrontY - 8,
      d.waistHalf * 0.88,
      chestFrontY - 11 - pecIntensity * 2
    );
    ctx.lineTo(d.waistHalf + 4, chestFrontY + 12);
    ctx.lineTo(-d.waistHalf - 4, chestFrontY + 12);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = `rgba(255, 232, 214, ${0.08 + pecIntensity * 0.10})`;
    for (const sign of [-1, 1] as const) {
      ctx.beginPath();
      ctx.ellipse(
        sign * d.waistHalf * 0.44,
        chestFrontY - 15,
        d.waistHalf * 0.34,
        5.5 + pecIntensity * 2.0,
        sign * -0.1,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
  }

  // Head cast shadow onto neck/collarbones
  ctx.fillStyle = 'rgba(20, 13, 9, 0.34)';
  ctx.beginPath();
  ctx.ellipse(
    0,
    d.headCenterY + 6,
    d.headHalfW * 0.98,
    d.headFrontLen * 0.94,
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();

  ctx.restore();

  buildTorsoPath(ctx, d);
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 5.2;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
}

function buildHandPath(ctx: CanvasRenderingContext2D, isFemale: boolean) {
  const w = isFemale ? 9.2 : 10.6;
  const h = isFemale ? 10.8 : 11.8;

  ctx.beginPath();
  ctx.moveTo(0, -h * 0.9);
  ctx.bezierCurveTo(w * 0.96, -h * 0.84, w * 1.06, 0, w * 0.72, h * 0.74);
  ctx.bezierCurveTo(w * 0.44, h * 1.04, w * 0.1, h * 0.9, 0, h * 0.7);
  ctx.bezierCurveTo(-w * 0.14, h * 0.92, -w * 0.56, h * 0.96, -w * 0.78, h * 0.62);
  ctx.bezierCurveTo(-w * 1.02, h * 0.1, -w * 0.9, -h * 0.82, 0, -h * 0.9);
  ctx.closePath();
}

function renderFloatingHand(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  side: -1 | 1,
  scale: number,
  isFemale: boolean,
  skin: SkinPalette
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(side * -0.22);
  ctx.scale(side * scale, scale);

  buildHandPath(ctx, isFemale);
  ctx.save();
  ctx.clip();

  const grad = ctx.createLinearGradient(0, -12, 0, 12);
  grad.addColorStop(0, skin.base);
  grad.addColorStop(0.55, skin.light);
  grad.addColorStop(1, skin.midShadow);
  ctx.fillStyle = grad;
  ctx.fillRect(-18, -18, 36, 36);

  ctx.fillStyle = 'rgba(32, 20, 14, 0.28)';
  ctx.beginPath();
  ctx.ellipse(-1.5, 6.5, 6.5, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  buildHandPath(ctx, isFemale);
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 4.6 / Math.max(0.75, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();

  ctx.restore();
}

function buildHeadPath(
  ctx: CanvasRenderingContext2D,
  d: ComputedBodyDimensions,
  centerY: number = d.headCenterY
) {
  const cy = centerY;
  const hw = d.headHalfW;
  const topY = cy - d.headBackLen;
  const frontY = cy + d.headFrontLen;
  const jawW = hw * d.jawWidthRatio;
  const noseStartY = frontY - 4.8;

  ctx.beginPath();
  ctx.moveTo(0, topY);
  ctx.bezierCurveTo(
    hw * 0.76,
    topY,
    hw * 1.05,
    cy - d.headBackLen * 0.42,
    hw,
    cy - 1
  );
  ctx.bezierCurveTo(
    hw * 0.96,
    cy + d.headFrontLen * 0.46,
    jawW * 0.64,
    noseStartY - 2.5,
    jawW * 0.24,
    noseStartY
  );
  ctx.quadraticCurveTo(0, frontY + 1.8, -jawW * 0.24, noseStartY);
  ctx.bezierCurveTo(
    -jawW * 0.64,
    noseStartY - 2.5,
    -hw * 0.96,
    cy + d.headFrontLen * 0.46,
    -hw,
    cy - 1
  );
  ctx.bezierCurveTo(
    -hw * 1.05,
    cy - d.headBackLen * 0.42,
    -hw * 0.76,
    topY,
    0,
    topY
  );
  ctx.closePath();
}

export function renderHeadLayer(
  ctx: CanvasRenderingContext2D,
  d: ComputedBodyDimensions,
  skin: SkinPalette,
  centerY: number = d.headCenterY,
  _appearance?: CharacterAppearanceConfig,
  _appearanceCatalog?: AppearanceDataCatalog
) {
  buildHeadPath(ctx, d, centerY);
  ctx.save();
  ctx.clip();

  const cy = centerY;
  const topY = cy - d.headBackLen;
  const frontY = cy + d.headFrontLen;

  const headGrad = ctx.createLinearGradient(0, topY, 0, frontY + 2);
  headGrad.addColorStop(0, skin.light);
  headGrad.addColorStop(0.55, skin.base);
  headGrad.addColorStop(0.84, skin.midShadow);
  headGrad.addColorStop(1, skin.deepShadow);
  ctx.fillStyle = headGrad;
  ctx.fillRect(
    -d.headHalfW - 8,
    topY - 8,
    d.headHalfW * 2 + 16,
    d.headBackLen + d.headFrontLen + 20
  );

  ctx.fillStyle = 'rgba(28, 17, 12, 0.22)';
  ctx.beginPath();
  ctx.ellipse(
    0,
    frontY - d.headFrontLen * 0.26,
    d.headHalfW * 0.76,
    d.headFrontLen * 0.44,
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 232, 214, 0.12)';
  ctx.beginPath();
  ctx.ellipse(
    0,
    cy - d.headBackLen * 0.34,
    d.headHalfW * 0.56,
    d.headBackLen * 0.44,
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 224, 200, 0.14)';
  ctx.beginPath();
  ctx.ellipse(0, frontY - 4.2, 3.2, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  buildHeadPath(ctx, d, centerY);
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 5.2;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
}

export function renderTorsoAndHandsLayer(
  ctx: CanvasRenderingContext2D,
  d: ComputedBodyDimensions,
  skin: SkinPalette
) {
  renderTorso(ctx, d, skin);

  const isFemale = d.bodyType === 'female';
  renderFloatingHand(ctx, -d.handOffsetX, d.handOffsetY, -1, d.handScale, isFemale, skin);
  renderFloatingHand(ctx, d.handOffsetX, d.handOffsetY, 1, d.handScale, isFemale, skin);
}

export function renderTopDownBody(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  config: CharacterBodyConfig,
  options: RenderCharacterOptions
) {
  const dims = computeBodyDimensions(config);
  const skin = resolveSkinPalette(options.appearance, options.appearanceCatalog);
  const zoom = options.zoom ?? 2.05;
  const cx = width * 0.5;
  const cy = height * 0.5;
  const headAngle = options.headAngle ?? options.facingAngle;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(zoom, zoom);

  // Soft circular ground shadow
  ctx.save();
  const groundR = Math.max(dims.shadowRadiusX, dims.shadowRadiusY);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.beginPath();
  ctx.arc(0, 2, groundR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Torso & hands rotated to body facingAngle
  ctx.save();
  ctx.rotate(options.facingAngle - Math.PI / 2);
  renderTorsoAndHandsLayer(ctx, dims, skin);

  // Pivot to neck anchor for independent head rotation toward headAngle
  ctx.translate(0, dims.headCenterY);
  ctx.rotate(headAngle - options.facingAngle);
  renderHeadLayer(ctx, dims, skin, 0, options.appearance, options.appearanceCatalog);
  ctx.restore();

  ctx.restore();
}
