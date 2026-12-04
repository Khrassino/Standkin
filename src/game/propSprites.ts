import type { TreeSeasonId } from './dataValidator';

export const PROP_SPRITE_SHEET_PATH = '/assets/aistudio/Sprites_cef24b53.png';

export const PROP_SPRITE_IDS = [
  'log_moss_a',
  'log_moss_b',
  'log_hollow',
  'log_small',
  'stump_a',
  'stump_b',
  'leaves_green',
  'leaves_autumn',
  'leaves_dry',
  'boulder_a',
  'boulder_b',
  'boulder_cluster',
  'rocks_scatter',
  'mushrooms_a',
  'mushrooms_b',
  'herb_clump',
  'bush_forest',
  'bush_teal',
  'bush_olive',
  'bush_autumn',
  'bush_winter',
  'bush_dry_gold',
  'dead_bush_a',
  'fern_a',
  'grass_green',
  'grass_dry',
  'clover_green',
] as const;

export type PropSpriteId = (typeof PROP_SPRITE_IDS)[number];

export type PropLayerKind = 'ground' | 'mid';

export interface PropSpriteCrop {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
  defaultLayer: PropLayerKind;
}

/**
 * Exact pixel-verified crop rectangles (zero border bleed) from
 * /public/assets/aistudio/Sprites_cef24b53.png (1536x1024).
 */
export const PROP_SPRITE_CROPS: Record<PropSpriteId, PropSpriteCrop> = {
  log_moss_a: { sx: 12, sy: 16, sw: 308, sh: 126, defaultLayer: 'mid' },
  log_moss_b: { sx: 324, sy: 6, sw: 302, sh: 138, defaultLayer: 'mid' },
  log_hollow: { sx: 866, sy: 14, sw: 274, sh: 136, defaultLayer: 'mid' },
  log_small: { sx: 16, sy: 146, sw: 232, sh: 108, defaultLayer: 'mid' },
  stump_a: { sx: 1148, sy: 20, sw: 146, sh: 130, defaultLayer: 'mid' },
  stump_b: { sx: 1298, sy: 20, sw: 124, sh: 130, defaultLayer: 'mid' },
  leaves_green: { sx: 12, sy: 526, sw: 158, sh: 116, defaultLayer: 'ground' },
  leaves_autumn: { sx: 320, sy: 526, sw: 158, sh: 116, defaultLayer: 'ground' },
  leaves_dry: { sx: 170, sy: 529, sw: 146, sh: 116, defaultLayer: 'ground' },
  boulder_a: { sx: 14, sy: 640, sw: 134, sh: 116, defaultLayer: 'mid' },
  boulder_b: { sx: 154, sy: 643, sw: 174, sh: 114, defaultLayer: 'mid' },
  boulder_cluster: { sx: 568, sy: 634, sw: 144, sh: 120, defaultLayer: 'mid' },
  rocks_scatter: { sx: 1405, sy: 646, sw: 112, sh: 98, defaultLayer: 'ground' },
  mushrooms_a: { sx: 1080, sy: 634, sw: 116, sh: 98, defaultLayer: 'ground' },
  mushrooms_b: { sx: 1198, sy: 634, sw: 114, sh: 100, defaultLayer: 'ground' },
  herb_clump: { sx: 932, sy: 632, sw: 150, sh: 118, defaultLayer: 'ground' },
  bush_forest: { sx: 14, sy: 756, sw: 146, sh: 132, defaultLayer: 'mid' },
  bush_teal: { sx: 158, sy: 748, sw: 138, sh: 140, defaultLayer: 'mid' },
  bush_olive: { sx: 418, sy: 748, sw: 146, sh: 144, defaultLayer: 'mid' },
  bush_autumn: { sx: 566, sy: 750, sw: 144, sh: 146, defaultLayer: 'mid' },
  bush_winter: { sx: 706, sy: 750, sw: 144, sh: 138, defaultLayer: 'mid' },
  bush_dry_gold: { sx: 844, sy: 754, sw: 136, sh: 132, defaultLayer: 'mid' },
  dead_bush_a: { sx: 1172, sy: 401, sw: 152, sh: 134, defaultLayer: 'mid' },
  fern_a: { sx: 1396, sy: 738, sw: 132, sh: 140, defaultLayer: 'ground' },
  grass_green: { sx: 12, sy: 888, sw: 152, sh: 124, defaultLayer: 'ground' },
  grass_dry: { sx: 292, sy: 892, sw: 138, sh: 118, defaultLayer: 'ground' },
  clover_green: { sx: 716, sy: 894, sw: 144, sh: 116, defaultLayer: 'ground' },
};

export type PropDebugCategory = 'bushes' | 'rocks' | 'logs' | 'grass';

const PROP_DEBUG_CATEGORY: Record<PropSpriteId, PropDebugCategory> = {
  log_moss_a: 'logs',
  log_moss_b: 'logs',
  log_hollow: 'logs',
  log_small: 'logs',
  stump_a: 'logs',
  stump_b: 'logs',
  leaves_green: 'grass',
  leaves_autumn: 'grass',
  leaves_dry: 'grass',
  boulder_a: 'rocks',
  boulder_b: 'rocks',
  boulder_cluster: 'rocks',
  rocks_scatter: 'rocks',
  mushrooms_a: 'grass',
  mushrooms_b: 'grass',
  herb_clump: 'grass',
  bush_forest: 'bushes',
  bush_teal: 'bushes',
  bush_olive: 'bushes',
  bush_autumn: 'bushes',
  bush_winter: 'bushes',
  bush_dry_gold: 'bushes',
  dead_bush_a: 'bushes',
  fern_a: 'grass',
  grass_green: 'grass',
  grass_dry: 'grass',
  clover_green: 'grass',
};

export function getPropDebugCategory(spriteId: PropSpriteId): PropDebugCategory {
  return PROP_DEBUG_CATEGORY[spriteId];
}

export function isValidPropSpriteId(value: string): value is PropSpriteId {
  return (PROP_SPRITE_IDS as readonly string[]).includes(value);
}

/**
 * Resolves which sprite variant a decorative prop should display for a given season.
 */
export function resolveSeasonalPropSpriteId(
  baseSprite: PropSpriteId,
  seasonSprites: Partial<Record<TreeSeasonId, PropSpriteId>> | undefined,
  season: TreeSeasonId
): PropSpriteId {
  if (!seasonSprites) return baseSprite;
  return seasonSprites[season] ?? baseSprite;
}

function isNearWhiteBackgroundPixel(r: number, g: number, b: number, a: number): boolean {
  if (a <= 16) return true;
  const maxC = Math.max(r, g, b);
  const minC = Math.min(r, g, b);
  const lum = (r * 299 + g * 587 + b * 114) / 1000;
  return lum >= 224 && maxC - minC <= 26;
}

/**
 * Performs an edge-seeded flood fill on an RGBA pixel buffer to clear only the
 * exterior white sprite-sheet backdrop and soften anti-aliased white fringes,
 * while preserving bright interior highlights (rings, mushroom stems, stones).
 */
export function stripWhiteBackgroundFromRgba(
  data: Uint8ClampedArray,
  width: number,
  height: number
): void {
  if (width <= 0 || height <= 0) return;

  const total = width * height;
  const cleared = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const tryEnqueue = (idx: number) => {
    if (cleared[idx]) return;
    const off = idx * 4;
    if (isNearWhiteBackgroundPixel(data[off], data[off + 1], data[off + 2], data[off + 3])) {
      cleared[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < width; x++) {
    tryEnqueue(x);
    tryEnqueue((height - 1) * width + x);
  }
  for (let y = 1; y < height - 1; y++) {
    tryEnqueue(y * width);
    tryEnqueue(y * width + (width - 1));
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % width;
    const y = (idx - x) / width;

    if (x > 0) tryEnqueue(idx - 1);
    if (x + 1 < width) tryEnqueue(idx + 1);
    if (y > 0) tryEnqueue(idx - width);
    if (y + 1 < height) tryEnqueue(idx + width);
  }

  for (let idx = 0; idx < total; idx++) {
    if (cleared[idx]) {
      data[idx * 4 + 3] = 0;
    }
  }

  // Soften 1-2px bright anti-aliased fringe immediately bordering cleared backdrop
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      if (cleared[idx]) continue;

      const touchesBg =
        cleared[idx - 1] ||
        cleared[idx + 1] ||
        cleared[idx - width] ||
        cleared[idx + width];
      if (!touchesBg) continue;

      const off = idx * 4;
      const r = data[off];
      const g = data[off + 1];
      const b = data[off + 2];
      const a = data[off + 3];
      const lum = (r * 299 + g * 587 + b * 114) / 1000;
      const spread = Math.max(r, g, b) - Math.min(r, g, b);

      if (lum > 145 && spread <= 36) {
        const fade = Math.max(0.18, Math.min(1, (238 - lum) / 96));
        data[off] = Math.round(r * 0.45);
        data[off + 1] = Math.round(g * 0.45);
        data[off + 2] = Math.round(b * 0.45);
        data[off + 3] = Math.round(a * fade);
      }
    }
  }
}
