import type { TreeSeasonId } from '../dataValidator';
import type { PropLayerKind, PropSpriteId } from '../propSprites';

/**
 * Runtime scatter presets for the procedural layer. Kept pure (no Phaser/DOM)
 * so both generation and collision can be validated in node:test.
 *
 * Seasonal variants intentionally mirror the authored prop mappings in
 * data/zones.json so generated vegetation follows the same visual language.
 */
export interface GeneratedPropTemplate {
  sprite: PropSpriteId;
  layer: PropLayerKind;
  weight: number;
  scaleMin: number;
  scaleMax: number;
  seasonSprites?: Partial<Record<TreeSeasonId, PropSpriteId>>;
}

const GRASS_SEASONS: Partial<Record<TreeSeasonId, PropSpriteId>> = {
  autumn: 'grass_dry',
  winter: 'grass_dry',
  winter_snow: 'grass_dry',
};

const LEAF_SEASONS: Partial<Record<TreeSeasonId, PropSpriteId>> = {
  autumn: 'leaves_autumn',
  winter: 'leaves_dry',
  winter_snow: 'leaves_dry',
};

const BUSH_SEASONS: Partial<Record<TreeSeasonId, PropSpriteId>> = {
  spring: 'bush_olive',
  autumn: 'bush_autumn',
  winter: 'bush_winter',
  winter_snow: 'dead_bush_a',
};

const DEAD_BUSH_SEASONS: Partial<Record<TreeSeasonId, PropSpriteId>> = {
  spring: 'bush_olive',
  summer: 'bush_teal',
  autumn: 'bush_dry_gold',
  winter: 'bush_winter',
  winter_snow: 'dead_bush_a',
};

export const GENERATED_PROP_TEMPLATES: readonly GeneratedPropTemplate[] = [
  // Ground decals — baked into chunk textures, zero per-frame sprite cost.
  { sprite: 'grass_green', layer: 'ground', weight: 18, scaleMin: 0.22, scaleMax: 0.5, seasonSprites: GRASS_SEASONS },
  { sprite: 'clover_green', layer: 'ground', weight: 8, scaleMin: 0.22, scaleMax: 0.45, seasonSprites: LEAF_SEASONS },
  { sprite: 'herb_clump', layer: 'ground', weight: 6, scaleMin: 0.24, scaleMax: 0.48, seasonSprites: LEAF_SEASONS },
  { sprite: 'fern_a', layer: 'ground', weight: 7, scaleMin: 0.24, scaleMax: 0.5, seasonSprites: LEAF_SEASONS },
  { sprite: 'leaves_green', layer: 'ground', weight: 8, scaleMin: 0.24, scaleMax: 0.52, seasonSprites: LEAF_SEASONS },
  { sprite: 'leaves_dry', layer: 'ground', weight: 3, scaleMin: 0.22, scaleMax: 0.46, seasonSprites: LEAF_SEASONS },
  { sprite: 'rocks_scatter', layer: 'ground', weight: 4, scaleMin: 0.2, scaleMax: 0.42 },
  { sprite: 'mushrooms_a', layer: 'ground', weight: 3, scaleMin: 0.22, scaleMax: 0.4 },
  { sprite: 'mushrooms_b', layer: 'ground', weight: 2, scaleMin: 0.22, scaleMax: 0.4 },

  // Mid-layer props — pooled images, culled with their chunk.
  { sprite: 'bush_forest', layer: 'mid', weight: 6, scaleMin: 0.32, scaleMax: 0.58, seasonSprites: BUSH_SEASONS },
  { sprite: 'bush_teal', layer: 'mid', weight: 5, scaleMin: 0.32, scaleMax: 0.56, seasonSprites: DEAD_BUSH_SEASONS },
  { sprite: 'bush_olive', layer: 'mid', weight: 5, scaleMin: 0.3, scaleMax: 0.52, seasonSprites: BUSH_SEASONS },
  { sprite: 'dead_bush_a', layer: 'mid', weight: 2, scaleMin: 0.3, scaleMax: 0.5, seasonSprites: DEAD_BUSH_SEASONS },
  { sprite: 'log_moss_a', layer: 'mid', weight: 2, scaleMin: 0.34, scaleMax: 0.5 },
  { sprite: 'log_moss_b', layer: 'mid', weight: 2, scaleMin: 0.34, scaleMax: 0.5 },
  { sprite: 'log_hollow', layer: 'mid', weight: 1, scaleMin: 0.32, scaleMax: 0.48 },
  { sprite: 'log_small', layer: 'mid', weight: 2, scaleMin: 0.3, scaleMax: 0.46 },
  { sprite: 'stump_a', layer: 'mid', weight: 2, scaleMin: 0.3, scaleMax: 0.46 },
  { sprite: 'stump_b', layer: 'mid', weight: 2, scaleMin: 0.3, scaleMax: 0.46 },
  { sprite: 'boulder_a', layer: 'mid', weight: 2, scaleMin: 0.3, scaleMax: 0.5 },
  { sprite: 'boulder_b', layer: 'mid', weight: 1, scaleMin: 0.3, scaleMax: 0.5 },
  { sprite: 'boulder_cluster', layer: 'mid', weight: 1, scaleMin: 0.28, scaleMax: 0.48 },
];

export function pickPropTemplate(random: number): GeneratedPropTemplate {
  const total = GENERATED_PROP_TEMPLATES.reduce((sum, item) => sum + item.weight, 0);
  let cursor = random * total;
  for (const template of GENERATED_PROP_TEMPLATES) {
    cursor -= template.weight;
    if (cursor <= 0) return template;
  }
  return GENERATED_PROP_TEMPLATES[GENERATED_PROP_TEMPLATES.length - 1];
}
