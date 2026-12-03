import { TreeVariantId } from './dataValidator';

export interface TreeVariantPalette {
  deepShadow: string;
  shadow: string;
  mid: string;
  light: string;
  tipHighlight: string;
  ink: string;
  needleDensity: number;
  jaggedness: number;
}

export const TREE_VARIANT_PALETTES: Record<TreeVariantId, TreeVariantPalette> = {
  forest_pine: {
    deepShadow: '#0E1B11',
    shadow: '#182E1C',
    mid: '#29472B',
    light: '#3E623A',
    tipHighlight: '#5A804D',
    ink: '#090E0A',
    needleDensity: 1.0,
    jaggedness: 1.0,
  },
  olive_pine: {
    deepShadow: '#121B0C',
    shadow: '#223013',
    mid: '#394D1E',
    light: '#526B2B',
    tipHighlight: '#728B3F',
    ink: '#0B0F08',
    needleDensity: 1.12,
    jaggedness: 1.08,
  },
  spruce_teal: {
    deepShadow: '#0A1A18',
    shadow: '#132E29',
    mid: '#204A41',
    light: '#326A5B',
    tipHighlight: '#4E8974',
    ink: '#08100E',
    needleDensity: 0.96,
    jaggedness: 1.04,
  },
  sage_conifer: {
    deepShadow: '#0F1C15',
    shadow: '#1B3225',
    mid: '#2D4F3B',
    light: '#447053',
    tipHighlight: '#628E6B',
    ink: '#090F0B',
    needleDensity: 1.06,
    jaggedness: 0.94,
  },
  emerald_pine: {
    deepShadow: '#0B1915',
    shadow: '#152C25',
    mid: '#23473B',
    light: '#366453',
    tipHighlight: '#52836B',
    ink: '#080F0C',
    needleDensity: 1.02,
    jaggedness: 1.12,
  },
};

function mulberry32(seed: number): () => number {
  let state = (Math.floor(seed) || 1) >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Renders a soft radial shadow directly on the ground underneath a pine canopy.
 * Expects ctx centered at (0, 0).
 */
export function renderTreeGroundShadow(
  ctx: CanvasRenderingContext2D,
  canopyRadius: number
): void {
  const outer = canopyRadius * 1.18;
  const grad = ctx.createRadialGradient(0, 0, canopyRadius * 0.14, 0, 0, outer);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.56)');
  grad.addColorStop(0.58, 'rgba(0, 0, 0, 0.34)');
  grad.addColorStop(0.84, 'rgba(0, 0, 0, 0.12)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

  ctx.save();
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(0, 0, outer, outer * 0.96, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Renders a round top-down wooden trunk with root buttresses, ridged dark bark,
 * and subtle wood ring / grain detail proportional to trunkRadius.
 * Expects ctx centered at (0, 0).
 */
export function renderWoodTrunk(
  ctx: CanvasRenderingContext2D,
  trunkRadius: number,
  seed: number
): void {
  const rng = mulberry32(seed * 31 + 17);
  ctx.save();

  // 1. Subtle ground contact occlusion under the base
  const contactGrad = ctx.createRadialGradient(
    0,
    0,
    trunkRadius * 0.55,
    0,
    0,
    trunkRadius * 1.48
  );
  contactGrad.addColorStop(0, 'rgba(0, 0, 0, 0.52)');
  contactGrad.addColorStop(0.68, 'rgba(0, 0, 0, 0.24)');
  contactGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = contactGrad;
  ctx.beginPath();
  ctx.arc(0, 0, trunkRadius * 1.48, 0, Math.PI * 2);
  ctx.fill();

  // 2. Modest organic root flares hugging the trunk base
  const rootCount = trunkRadius >= 22 ? 6 : 5;
  const rootOffsets: Array<{ angle: number; reach: number; width: number }> = [];
  for (let i = 0; i < rootCount; i++) {
    const baseAngle = (i / rootCount) * Math.PI * 2 + (rng() - 0.5) * 0.35;
    rootOffsets.push({
      angle: baseAngle,
      reach: trunkRadius * (1.1 + rng() * 0.16),
      width: 0.22 + rng() * 0.12,
    });
  }

  ctx.fillStyle = '#332116';
  ctx.strokeStyle = '#0B0907';
  ctx.lineWidth = Math.max(1.2, trunkRadius * 0.08);
  ctx.lineJoin = 'round';
  for (const root of rootOffsets) {
    const a1 = root.angle - root.width;
    const a2 = root.angle + root.width;
    const tipX = Math.cos(root.angle) * root.reach;
    const tipY = Math.sin(root.angle) * root.reach;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a1) * trunkRadius * 0.72, Math.sin(a1) * trunkRadius * 0.72);
    ctx.quadraticCurveTo(
      Math.cos(root.angle - root.width * 0.45) * (root.reach * 0.94),
      Math.sin(root.angle - root.width * 0.45) * (root.reach * 0.94),
      tipX,
      tipY
    );
    ctx.quadraticCurveTo(
      Math.cos(root.angle + root.width * 0.45) * (root.reach * 0.94),
      Math.sin(root.angle + root.width * 0.45) * (root.reach * 0.94),
      Math.cos(a2) * trunkRadius * 0.72,
      Math.sin(a2) * trunkRadius * 0.72
    );
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // 3. Outer ridged bark circle (strictly matching trunkRadius collision circle)
  const barkSegments = Math.max(18, Math.round(trunkRadius * 1.1));
  const barkPoints: Array<{ x: number; y: number; angle: number; r: number }> = [];
  for (let i = 0; i < barkSegments; i++) {
    const angle = (i / barkSegments) * Math.PI * 2;
    const wobble = 1 + (rng() - 0.5) * 0.09;
    const r = trunkRadius * wobble;
    barkPoints.push({
      x: Math.cos(angle) * r,
      y: Math.sin(angle) * r,
      angle,
      r,
    });
  }

  const barkGrad = ctx.createRadialGradient(
    -trunkRadius * 0.25,
    -trunkRadius * 0.25,
    trunkRadius * 0.12,
    0,
    0,
    trunkRadius * 1.06
  );
  barkGrad.addColorStop(0, '#5E402B');
  barkGrad.addColorStop(0.68, '#462E1E');
  barkGrad.addColorStop(1, '#291A10');

  ctx.beginPath();
  for (let i = 0; i < barkPoints.length; i++) {
    const curr = barkPoints[i];
    const next = barkPoints[(i + 1) % barkPoints.length];
    const midX = (curr.x + next.x) * 0.5;
    const midY = (curr.y + next.y) * 0.5;
    if (i === 0) {
      const prev = barkPoints[barkPoints.length - 1];
      ctx.moveTo((prev.x + curr.x) * 0.5, (prev.y + curr.y) * 0.5);
    }
    ctx.quadraticCurveTo(curr.x, curr.y, midX, midY);
  }
  ctx.closePath();
  ctx.fillStyle = barkGrad;
  ctx.fill();

  ctx.lineWidth = Math.max(1.5, trunkRadius * 0.095);
  ctx.strokeStyle = '#0B0907';
  ctx.stroke();

  // 4. Radial bark fissures along the collar
  const fissureCount = Math.max(8, Math.round(trunkRadius * 0.55));
  ctx.strokeStyle = 'rgba(13, 9, 6, 0.72)';
  ctx.lineWidth = Math.max(0.9, trunkRadius * 0.05);
  ctx.lineCap = 'round';
  for (let i = 0; i < fissureCount; i++) {
    const angle = (i / fissureCount) * Math.PI * 2 + (rng() - 0.5) * 0.22;
    const rStart = trunkRadius * (0.64 + rng() * 0.1);
    const rEnd = trunkRadius * (0.94 + rng() * 0.04);
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * rStart, Math.sin(angle) * rStart);
    ctx.lineTo(Math.cos(angle + (rng() - 0.5) * 0.08) * rEnd, Math.sin(angle + (rng() - 0.5) * 0.08) * rEnd);
    ctx.stroke();
  }

  // 5. Inner round wood heart / crown core so wood grain is immediately legible
  const innerRadius = trunkRadius * 0.68;
  const heartGrad = ctx.createRadialGradient(
    -innerRadius * 0.26,
    -innerRadius * 0.26,
    innerRadius * 0.08,
    0,
    0,
    innerRadius
  );
  heartGrad.addColorStop(0, '#8A6345');
  heartGrad.addColorStop(0.55, '#6F4D34');
  heartGrad.addColorStop(1, '#4E3422');

  ctx.beginPath();
  ctx.arc(0, 0, innerRadius, 0, Math.PI * 2);
  ctx.fillStyle = heartGrad;
  ctx.fill();

  ctx.lineWidth = Math.max(0.85, trunkRadius * 0.045);
  ctx.strokeStyle = 'rgba(20, 12, 8, 0.72)';
  ctx.stroke();

  // Concentric wood growth rings
  const ringRadii = [0.46, 0.28, 0.13];
  ctx.strokeStyle = 'rgba(34, 21, 13, 0.42)';
  ctx.lineWidth = Math.max(0.6, trunkRadius * 0.032);
  for (const mult of ringRadii) {
    ctx.beginPath();
    ctx.arc(
      (rng() - 0.5) * trunkRadius * 0.05,
      (rng() - 0.5) * trunkRadius * 0.05,
      trunkRadius * mult,
      0,
      Math.PI * 2
    );
    ctx.stroke();
  }

  // Fine radial heartwood checks
  const checkCount = trunkRadius >= 20 ? 3 : 2;
  ctx.strokeStyle = 'rgba(18, 11, 7, 0.56)';
  ctx.lineWidth = Math.max(0.7, trunkRadius * 0.036);
  for (let c = 0; c < checkCount; c++) {
    const a = rng() * Math.PI * 2;
    const len = innerRadius * (0.45 + rng() * 0.42);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
    ctx.stroke();
  }

  ctx.restore();
}

interface FrondPoint {
  x: number;
  y: number;
}

interface BoughTip {
  angle: number;
  radius: number;
}

/**
 * Generates a jagged evergreen star-tier polygon with primary boughs,
 * lateral needle-tuft sub-spikes along each flank, and deep inner crevices.
 */
function buildPineTierGeometry(
  tierRadius: number,
  boughCount: number,
  jaggedness: number,
  rng: () => number
): { points: FrondPoint[]; tips: BoughTip[] } {
  const points: FrondPoint[] = [];
  const tips: BoughTip[] = [];
  const step = (Math.PI * 2) / boughCount;
  const baseOffset = rng() * step;

  for (let i = 0; i < boughCount; i++) {
    const angle = baseOffset + i * step + (rng() - 0.5) * step * 0.24;
    const tipR = tierRadius * (0.86 + rng() * 0.2);
    const notchDepth = 0.54 + rng() * 0.12;
    const notchAngleL = angle - step * (0.46 + (rng() - 0.5) * 0.06);
    const subAngleL1 = angle - step * 0.29;
    const subAngleL2 = angle - step * 0.14;
    const subAngleR1 = angle + step * 0.14;
    const subAngleR2 = angle + step * 0.29;

    const jag = jaggedness;
    const notchR = tierRadius * notchDepth;
    const flankOuter = tipR * (0.76 + rng() * 0.08 * jag);
    const flankInner = tipR * (0.64 + rng() * 0.06 * jag);
    const shoulderSpike = tipR * (0.85 + rng() * 0.08 * jag);

    // Valley entering this bough
    points.push({
      x: Math.cos(notchAngleL) * notchR,
      y: Math.sin(notchAngleL) * notchR,
    });
    // Left lower flank tuft
    points.push({
      x: Math.cos(subAngleL1) * flankOuter,
      y: Math.sin(subAngleL1) * flankOuter,
    });
    // Left mid indentation + sub-spike
    points.push({
      x: Math.cos(subAngleL1 + step * 0.06) * flankInner,
      y: Math.sin(subAngleL1 + step * 0.06) * flankInner,
    });
    points.push({
      x: Math.cos(subAngleL2) * shoulderSpike,
      y: Math.sin(subAngleL2) * shoulderSpike,
    });
    // Left upper mini-notch
    points.push({
      x: Math.cos(angle - step * 0.06) * (tipR * 0.8),
      y: Math.sin(angle - step * 0.06) * (tipR * 0.8),
    });

    // Primary pointed frond tip
    points.push({
      x: Math.cos(angle) * tipR,
      y: Math.sin(angle) * tipR,
    });
    tips.push({ angle, radius: tipR });

    // Right upper mini-notch
    points.push({
      x: Math.cos(angle + step * 0.06) * (tipR * 0.8),
      y: Math.sin(angle + step * 0.06) * (tipR * 0.8),
    });
    // Right shoulder spike
    points.push({
      x: Math.cos(subAngleR1) * shoulderSpike,
      y: Math.sin(subAngleR1) * shoulderSpike,
    });
    // Right mid indentation + lower flank tuft
    points.push({
      x: Math.cos(subAngleR1 + step * 0.07) * flankInner,
      y: Math.sin(subAngleR1 + step * 0.07) * flankInner,
    });
    points.push({
      x: Math.cos(subAngleR2) * flankOuter,
      y: Math.sin(subAngleR2) * flankOuter,
    });
  }

  return { points, tips };
}

function tracePolygonPath(ctx: CanvasRenderingContext2D, points: FrondPoint[]): void {
  if (points.length === 0) return;
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i].x, points[i].y);
  }
  ctx.closePath();
}

/**
 * Renders a layered hand-inked top-down conifer canopy matching the reference style:
 * 4-5 concentric jagged frond tiers, inter-tier drop shadows, radial pine-needle strokes,
 * and crisp dark ink outlines. Expects ctx centered at (0, 0).
 */
export function renderPineCanopy(
  ctx: CanvasRenderingContext2D,
  canopyRadius: number,
  variant: TreeVariantId,
  seed: number
): void {
  const palette = TREE_VARIANT_PALETTES[variant];
  const rng = mulberry32(seed * 97 + 43);

  ctx.save();

  // Larger canopies use 5 tiers; smaller saplings use 4 tiers
  const tierCount = canopyRadius >= 58 ? 5 : 4;
  const tierScaleRatios =
    tierCount === 5 ? [1.0, 0.78, 0.56, 0.36, 0.2] : [1.0, 0.73, 0.47, 0.24];
  const boughCounts =
    tierCount === 5 ? [15, 13, 11, 9, 7] : [13, 11, 8, 6];

  for (let tierIdx = 0; tierIdx < tierCount; tierIdx++) {
    const ratio = tierScaleRatios[tierIdx];
    const tierRadius = canopyRadius * ratio;
    const boughCount = boughCounts[tierIdx];
    const tierNorm = tierIdx / Math.max(1, tierCount - 1); // 0 = base, 1 = top crown

    const { points, tips } = buildPineTierGeometry(
      tierRadius,
      boughCount,
      palette.jaggedness,
      rng
    );

    // Slight upper-tier offset toward sun/height for organic 3D parallax
    const tierOffsetX = (tierNorm - 0.1) * canopyRadius * 0.015;
    const tierOffsetY = -tierNorm * canopyRadius * 0.025;

    ctx.save();
    ctx.translate(tierOffsetX, tierOffsetY);

    // Inter-tier soft drop shadow onto the boughs underneath
    if (tierIdx > 0) {
      ctx.save();
      ctx.translate(-canopyRadius * 0.025, canopyRadius * 0.045);
      tracePolygonPath(ctx, points);
      ctx.fillStyle = hexToRgba(palette.deepShadow, 0.62);
      ctx.fill();
      ctx.restore();
    }

    // Main tier body gradient (darker at core/base, brighter on upper outer fronds)
    tracePolygonPath(ctx, points);
    const tierGrad = ctx.createRadialGradient(
      -tierRadius * 0.14,
      -tierRadius * 0.16,
      tierRadius * 0.16,
      0,
      0,
      tierRadius * 1.06
    );
    if (tierIdx === 0) {
      tierGrad.addColorStop(0, palette.deepShadow);
      tierGrad.addColorStop(0.58, palette.shadow);
      tierGrad.addColorStop(0.86, palette.mid);
      tierGrad.addColorStop(1, palette.light);
    } else if (tierIdx < tierCount - 1) {
      tierGrad.addColorStop(0, palette.shadow);
      tierGrad.addColorStop(0.45, palette.mid);
      tierGrad.addColorStop(0.82, palette.light);
      tierGrad.addColorStop(1, palette.tipHighlight);
    } else {
      // Crown spire catches the highest light
      tierGrad.addColorStop(0, palette.mid);
      tierGrad.addColorStop(0.55, palette.light);
      tierGrad.addColorStop(1, palette.tipHighlight);
    }
    ctx.fillStyle = tierGrad;
    ctx.fill();

    // Clip inside tier to paint radial needle brush strokes & spine highlights
    ctx.save();
    tracePolygonPath(ctx, points);
    ctx.clip();

    const strokesPerTip = Math.max(
      3,
      Math.round((canopyRadius >= 65 ? 5 : 3) * palette.needleDensity)
    );

    for (const tip of tips) {
      // Dark rib shadow crease between adjacent boughs
      const ribAngle = tip.angle + Math.PI / boughCount;
      ctx.strokeStyle = hexToRgba(palette.deepShadow, 0.55);
      ctx.lineWidth = Math.max(0.8, canopyRadius * 0.014);
      ctx.beginPath();
      ctx.moveTo(Math.cos(ribAngle) * tierRadius * 0.25, Math.sin(ribAngle) * tierRadius * 0.25);
      ctx.lineTo(Math.cos(ribAngle) * tierRadius * 0.72, Math.sin(ribAngle) * tierRadius * 0.72);
      ctx.stroke();

      // Sunlit needle highlight streaks along each bough tip
      const isLitQuadrant = Math.cos(tip.angle + Math.PI * 0.65) > -0.25;
      const strokeHex =
        tierIdx >= tierCount - 2 || isLitQuadrant ? palette.tipHighlight : palette.light;
      const strokeAlpha = 0.28 + tierNorm * 0.34;
      ctx.strokeStyle = hexToRgba(strokeHex, strokeAlpha);
      ctx.lineWidth = Math.max(0.75, canopyRadius * 0.012);
      ctx.lineCap = 'round';

      for (let s = 0; s < strokesPerTip; s++) {
        const fanAngle = tip.angle + (rng() - 0.5) * 0.22;
        const innerR = tip.radius * (0.42 + rng() * 0.2);
        const outerR = tip.radius * (0.86 + rng() * 0.14);
        ctx.beginPath();
        ctx.moveTo(Math.cos(fanAngle) * innerR, Math.sin(fanAngle) * innerR);
        ctx.lineTo(Math.cos(fanAngle) * outerR, Math.sin(fanAngle) * outerR);
        ctx.stroke();
      }
    }

    ctx.restore();

    // Hand-inked crisp silhouette contour around every tier
    tracePolygonPath(ctx, points);
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(1.15, Math.min(2.1, canopyRadius * 0.022));
    ctx.strokeStyle = palette.ink;
    ctx.stroke();

    ctx.restore();
  }

  // Tiny center rosette bud on the very top of the pine spire
  const crownDotR = Math.max(2.2, canopyRadius * 0.036);
  ctx.fillStyle = palette.tipHighlight;
  ctx.strokeStyle = palette.ink;
  ctx.lineWidth = Math.max(0.9, canopyRadius * 0.014);
  ctx.beginPath();
  ctx.arc(0, -canopyRadius * 0.02, crownDotR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}
