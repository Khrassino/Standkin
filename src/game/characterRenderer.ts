import {
  CharacterBodyConfig,
  ComputedBodyDimensions,
  computeBodyDimensions,
} from './characterBody';

export interface RenderCharacterOptions {
  /** Facing angle in radians where +Math.PI/2 faces downward (+Y) */
  facingAngle: number;
  zoom?: number;
}

const INK_COLOR = '#090807';
const SKIN_LIGHT = '#98765F';
const SKIN_BASE = '#8B6A54';
const SKIN_MID_SHADOW = '#785945';
const SKIN_DEEP_SHADOW = '#624636';

function buildTorsoPath(ctx: CanvasRenderingContext2D, d: ComputedBodyDimensions) {
  const isFemale = d.bodyType === 'female';
  const neckY = -d.torsoLen * 0.48;
  const shoulderOuterX = d.shoulderHalf;
  const shoulderReach = Math.max(12, shoulderOuterX - d.waistHalf);

  // Outer deltoid apex & lower dome anchor
  const shoulderTopX = d.neckHalf + (shoulderOuterX - d.neckHalf) * (isFemale ? 0.62 : 0.72);
  const shoulderTopY = d.shoulderY - (isFemale ? 9 : 11);
  const shoulderApexY = d.shoulderY + (isFemale ? 4 : 3);
  const armpitY = d.armpitY + (isFemale ? 4 : 3);

  ctx.beginPath();
  // Start at top-center behind neck
  ctx.moveTo(0, neckY - 4);

  // 1. Right Neck -> Trapezius -> Upper Deltoid Top
  ctx.bezierCurveTo(
    d.neckHalf * 0.85,
    neckY - 1,
    d.neckHalf + (shoulderTopX - d.neckHalf) * 0.48,
    neckY + (shoulderTopY - neckY) * (isFemale ? 0.62 : 0.45),
    shoulderTopX,
    shoulderTopY
  );

  // 2. Smooth Continuous Deltoid Shoulder Dome -> Armpit Tuck
  if (isFemale) {
    // Round, continuous feminine shoulder dome
    ctx.bezierCurveTo(
      shoulderOuterX + 3,
      shoulderTopY + 3,
      shoulderOuterX + 3,
      armpitY + 4,
      d.waistHalf + shoulderReach * 0.24,
      armpitY + 2
    );
  } else {
    // Broader, squarer masculine shoulder dome
    ctx.bezierCurveTo(
      shoulderOuterX + 4,
      shoulderTopY + 1,
      shoulderOuterX + 4,
      armpitY + 5,
      d.waistHalf + shoulderReach * 0.26,
      armpitY + 2
    );
  }

  // 3. Armpit Tuck -> Right Ribcage Side
  ctx.quadraticCurveTo(
    d.waistHalf + 1,
    armpitY + 3,
    d.waistHalf,
    d.chestSideY
  );

  // Front Chest Contour (Right -> Center -> Left)
  if (isFemale) {
    const lobeY = d.torsoBottomY + d.breastLobeDepth;
    const cleavageY = d.torsoBottomY + d.breastLobeDepth * 0.62;
    const peakX = d.breastSpreadX;

    // Right side smoothly wrapping into right breast lobe
    ctx.bezierCurveTo(
      d.waistHalf + 1,
      d.chestSideY + (lobeY - d.chestSideY) * 0.65,
      peakX + (d.waistHalf - peakX) * 0.68,
      lobeY + 1,
      peakX,
      lobeY
    );
    // Gentle curved cleavage bridge between breasts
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
    // Left breast outer curve up to left ribcage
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

    // Right ribcage taper into broad front chest
    ctx.bezierCurveTo(
      d.waistHalf - 1,
      d.chestSideY + (chestFrontY - d.chestSideY) * 0.66,
      cornerX + 9,
      chestFrontY - 1,
      cornerX,
      chestFrontY
    );
    // Broad pectoral front rim across sternum
    ctx.bezierCurveTo(
      cornerX * 0.45,
      chestFrontY + 2.5,
      -cornerX * 0.45,
      chestFrontY + 2.5,
      -cornerX,
      chestFrontY
    );
    // Left chest corner up to left ribcage
    ctx.bezierCurveTo(
      -cornerX - 9,
      chestFrontY - 1,
      -d.waistHalf + 1,
      d.chestSideY + (chestFrontY - d.chestSideY) * 0.66,
      -d.waistHalf,
      d.chestSideY
    );
  }

  // 4. Left Ribcage Side -> Armpit Tuck
  ctx.quadraticCurveTo(
    -d.waistHalf - 1,
    armpitY + 3,
    -d.waistHalf - shoulderReach * (isFemale ? 0.24 : 0.26),
    armpitY + 2
  );

  // 5. Left Deltoid Shoulder Dome -> Upper Deltoid Top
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

  // 6. Left Trapezius -> Back Center
  ctx.bezierCurveTo(
    -d.neckHalf - (shoulderTopX - d.neckHalf) * 0.48,
    neckY + (shoulderTopY - neckY) * (isFemale ? 0.62 : 0.45),
    -d.neckHalf * 0.85,
    neckY - 1,
    0,
    neckY - 4
  );

  // Keep reference to shoulderApexY clean for TypeScript
  void shoulderApexY;

  ctx.closePath();
}

function renderTorso(ctx: CanvasRenderingContext2D, d: ComputedBodyDimensions) {
  const isFemale = d.bodyType === 'female';

  buildTorsoPath(ctx, d);
  ctx.save();
  ctx.clip();

  // Base warm skin gradient
  const torsoGrad = ctx.createLinearGradient(0, -d.torsoLen * 0.5, 0, d.torsoBottomY + d.chestProjection + 12);
  torsoGrad.addColorStop(0, SKIN_MID_SHADOW);
  torsoGrad.addColorStop(0.32, SKIN_LIGHT);
  torsoGrad.addColorStop(0.75, SKIN_BASE);
  torsoGrad.addColorStop(1, SKIN_MID_SHADOW);
  ctx.fillStyle = torsoGrad;
  ctx.fillRect(-160, -140, 320, 300);

  // Soft outer rim / deltoid contour shadow
  ctx.strokeStyle = 'rgba(72, 48, 36, 0.36)';
  ctx.lineWidth = 12;
  ctx.lineJoin = 'round';
  buildTorsoPath(ctx, d);
  ctx.stroke();

  // Soft painterly deltoid-to-chest collar shading plane
  ctx.strokeStyle = 'rgba(84, 58, 44, 0.22)';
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

  // Sculpted Chest / Breast Shading (painterly, soft-edged, matching reference)
  if (isFemale) {
    const lobeY = d.torsoBottomY + d.breastLobeDepth;
    const cleavageY = d.torsoBottomY + d.breastLobeDepth * 0.62;
    const peakX = d.breastSpreadX;
    const breastIntensity = Math.min(1, d.breastLobeDepth / 12.5);

    // Soft sculpted under-breast & central V-cleavage shading
    ctx.fillStyle = `rgba(68, 46, 35, ${0.22 + breastIntensity * 0.22})`;
    ctx.beginPath();
    ctx.moveTo(-d.waistHalf, d.chestSideY);
    ctx.quadraticCurveTo(-peakX, lobeY - 4, 0, cleavageY - 8 - breastIntensity * 3);
    ctx.quadraticCurveTo(peakX, lobeY - 4, d.waistHalf, d.chestSideY);
    ctx.lineTo(d.waistHalf + 6, lobeY + 12);
    ctx.lineTo(-d.waistHalf - 6, lobeY + 12);
    ctx.closePath();
    ctx.fill();

    // Soft highlight crescent on upper breast mounds
    ctx.fillStyle = `rgba(176, 140, 114, ${0.14 + breastIntensity * 0.16})`;
    for (const sign of [-1, 1] as const) {
      ctx.beginPath();
      ctx.ellipse(
        sign * peakX * 0.90,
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

    // Soft lower pectoral plane shadow (no harsh thin cartoon line)
    ctx.fillStyle = `rgba(66, 45, 34, ${0.24 + pecIntensity * 0.24})`;
    ctx.beginPath();
    ctx.moveTo(-d.waistHalf * 0.88, chestFrontY - 11 - pecIntensity * 2);
    ctx.quadraticCurveTo(-d.waistHalf * 0.35, chestFrontY - 8, 0, chestFrontY - 12 - pecIntensity * 2);
    ctx.quadraticCurveTo(d.waistHalf * 0.35, chestFrontY - 8, d.waistHalf * 0.88, chestFrontY - 11 - pecIntensity * 2);
    ctx.lineTo(d.waistHalf + 4, chestFrontY + 12);
    ctx.lineTo(-d.waistHalf - 4, chestFrontY + 12);
    ctx.closePath();
    ctx.fill();

    // Subtle upper pectoral highlight planes
    ctx.fillStyle = `rgba(176, 140, 114, ${0.10 + pecIntensity * 0.12})`;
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
  ctx.fillStyle = 'rgba(26, 17, 13, 0.36)';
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

  // Bold outer dark ink outline
  buildTorsoPath(ctx, d);
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 5.2;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
}

function buildHandPath(ctx: CanvasRenderingContext2D, isFemale: boolean) {
  // Compact clenched floating fist centered around (0,0)
  const w = isFemale ? 9.2 : 10.6;
  const h = isFemale ? 10.8 : 11.8;

  ctx.beginPath();
  ctx.moveTo(0, -h * 0.90);
  // Outer back of hand
  ctx.bezierCurveTo(w * 0.96, -h * 0.84, w * 1.06, 0, w * 0.72, h * 0.74);
  // Knuckle cleft / folded fingers along front
  ctx.bezierCurveTo(w * 0.44, h * 1.04, w * 0.10, h * 0.90, 0, h * 0.70);
  ctx.bezierCurveTo(-w * 0.14, h * 0.92, -w * 0.56, h * 0.96, -w * 0.78, h * 0.62);
  // Inner thumb curve
  ctx.bezierCurveTo(-w * 1.02, h * 0.10, -w * 0.90, -h * 0.82, 0, -h * 0.90);
  ctx.closePath();
}

function renderFloatingHand(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  side: -1 | 1,
  scale: number,
  isFemale: boolean
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(side * -0.22);
  ctx.scale(side * scale, scale);

  buildHandPath(ctx, isFemale);
  ctx.save();
  ctx.clip();

  const grad = ctx.createLinearGradient(0, -12, 0, 12);
  grad.addColorStop(0, SKIN_BASE);
  grad.addColorStop(0.55, SKIN_LIGHT);
  grad.addColorStop(1, SKIN_MID_SHADOW);
  ctx.fillStyle = grad;
  ctx.fillRect(-18, -18, 36, 36);

  // Subtle folded knuckle shadow
  ctx.fillStyle = 'rgba(58, 38, 28, 0.34)';
  ctx.beginPath();
  ctx.ellipse(-1.5, 6.5, 6.5, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // Keep ink outline thickness crisp regardless of hand scaling
  buildHandPath(ctx, isFemale);
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 4.6 / Math.max(0.75, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();

  ctx.restore();
}

function buildHeadPath(ctx: CanvasRenderingContext2D, d: ComputedBodyDimensions) {
  const cy = d.headCenterY;
  const hw = d.headHalfW;
  const topY = cy - d.headBackLen;
  const frontY = cy + d.headFrontLen;
  const jawW = hw * d.jawWidthRatio;
  const noseStartY = frontY - 4.8;

  ctx.beginPath();
  // Top crown of skull
  ctx.moveTo(0, topY);
  // Right temple & cheek (smooth oval egg profile)
  ctx.bezierCurveTo(
    hw * 0.76,
    topY,
    hw * 1.05,
    cy - d.headBackLen * 0.42,
    hw,
    cy - 1
  );
  // Right jaw taper down toward nose/chin tip
  ctx.bezierCurveTo(
    hw * 0.96,
    cy + d.headFrontLen * 0.46,
    jawW * 0.64,
    noseStartY - 2.5,
    jawW * 0.24,
    noseStartY
  );
  // Subtle rounded forward nose tip bump
  ctx.quadraticCurveTo(0, frontY + 1.8, -jawW * 0.24, noseStartY);
  // Left jaw taper
  ctx.bezierCurveTo(
    -jawW * 0.64,
    noseStartY - 2.5,
    -hw * 0.96,
    cy + d.headFrontLen * 0.46,
    -hw,
    cy - 1
  );
  // Left temple back to crown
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

function renderHead(ctx: CanvasRenderingContext2D, d: ComputedBodyDimensions) {
  buildHeadPath(ctx, d);
  ctx.save();
  ctx.clip();

  const cy = d.headCenterY;
  const topY = cy - d.headBackLen;
  const frontY = cy + d.headFrontLen;

  // Directional top-down head shading matching reference images
  const headGrad = ctx.createLinearGradient(0, topY, 0, frontY + 2);
  headGrad.addColorStop(0, SKIN_LIGHT);
  headGrad.addColorStop(0.55, SKIN_BASE);
  headGrad.addColorStop(0.84, SKIN_MID_SHADOW);
  headGrad.addColorStop(1, SKIN_DEEP_SHADOW);
  ctx.fillStyle = headGrad;
  ctx.fillRect(
    -d.headHalfW - 8,
    topY - 8,
    d.headHalfW * 2 + 16,
    d.headBackLen + d.headFrontLen + 20
  );

  // Subtle brow/face-plane shadow arc toward nose
  ctx.fillStyle = 'rgba(54, 36, 27, 0.24)';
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

  // Subtle top crown highlight
  ctx.fillStyle = 'rgba(182, 146, 120, 0.16)';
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

  // Subtle nose-bridge shading contour at front edge
  ctx.fillStyle = 'rgba(164, 128, 104, 0.20)';
  ctx.beginPath();
  ctx.ellipse(0, frontY - 4.2, 3.2, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // Bold dark ink outline
  buildHeadPath(ctx, d);
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 5.2;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
}

export function renderTopDownBody(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  config: CharacterBodyConfig,
  options: RenderCharacterOptions
) {
  const dims = computeBodyDimensions(config);
  const zoom = options.zoom ?? 2.05;
  const cx = width * 0.5;
  const cy = height * 0.5;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(zoom, zoom);

  // Soft circular ground shadow (matching reference aesthetic)
  ctx.save();
  const groundR = Math.max(dims.shadowRadiusX, dims.shadowRadiusY);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.beginPath();
  ctx.arc(0, 2, groundR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Rotate local character space so facingAngle = +PI/2 points straight downward (+Y)
  ctx.rotate(options.facingAngle - Math.PI / 2);

  // 1. Torso & Shoulder Caps (single unified silhouette, no forearms/legs/feet)
  renderTorso(ctx, dims);

  // 2. Floating Hands (left and right)
  const isFemale = dims.bodyType === 'female';
  renderFloatingHand(
    ctx,
    -dims.handOffsetX,
    dims.handOffsetY,
    -1,
    dims.handScale,
    isFemale
  );
  renderFloatingHand(
    ctx,
    dims.handOffsetX,
    dims.handOffsetY,
    1,
    dims.handScale,
    isFemale
  );

  // 3. Head on top of neck/upper chest
  renderHead(ctx, dims);

  ctx.restore();
}
