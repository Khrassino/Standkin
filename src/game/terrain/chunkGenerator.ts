import type {
  TreeVariantId,
  ZoneDef,
  ZonePropDef,
  ZoneTreeDef,
} from '../dataValidator';
import { fbm2D, smoothRange } from './noise';
import { chunkKey, hash32, mulberry32 } from './rng';
import { pickPropTemplate } from './scatterPresets';
import {
  TERRAIN_MATERIAL,
  TerrainChunk,
  TerrainMaterialId,
} from './terrainTypes';

const TREE_VARIANTS: readonly TreeVariantId[] = [
  'forest_pine',
  'olive_pine',
  'spruce_teal',
  'sage_conifer',
  'emerald_pine',
];

const WORLD_EDGE_MARGIN = 180;
const TREE_MIN_SPACING = 64;
const PROP_MIN_SPACING = 26;

function clampByte(value: number): number {
  return value < 0 ? 0 : value > 255 ? 255 : Math.round(value);
}

function buildFlatChunk(zone: ZoneDef, cx: number, cy: number, chunkSize: number, tileSize: number): TerrainChunk {
  const tilesPerSide = Math.floor(chunkSize / tileSize);
  const tileCount = tilesPerSide * tilesPerSide;
  const materials = new Uint8Array(tileCount);
  const mossWeights = new Uint8Array(tileCount);
  const soilWeights = new Uint8Array(tileCount);
  const litterWeights = new Uint8Array(tileCount);
  const shades = new Uint8Array(tileCount);
  const snowMask = new Uint8Array(tileCount);
  shades.fill(128);

  return {
    cx,
    cy,
    originX: cx * chunkSize,
    originY: cy * chunkSize,
    size: chunkSize,
    tileSize,
    tilesPerSide,
    materials,
    mossWeights,
    soilWeights,
    litterWeights,
    shades,
    snowMask,
    trees: [],
    props: [],
    obstacles: [],
  };
}

function generateMaterials(
  zone: ZoneDef,
  chunk: TerrainChunk,
  seed: number
): void {
  const {
    materials,
    mossWeights,
    soilWeights,
    litterWeights,
    shades,
    snowMask,
    tilesPerSide,
    tileSize,
    originX,
    originY,
  } = chunk;

  for (let ty = 0; ty < tilesPerSide; ty++) {
    for (let tx = 0; tx < tilesPerSide; tx++) {
      const index = ty * tilesPerSide + tx;
      const wx = originX + (tx + 0.5) * tileSize;
      const wy = originY + (ty + 0.5) * tileSize;

      // Gentle low-frequency domain warp breaks axis-aligned noise edges.
      const warpX = (fbm2D(wx * 0.0014 + 13, wy * 0.0014 - 29, seed + 7, 2) - 0.5) * 180;
      const warpY = (fbm2D(wx * 0.0014 - 41, wy * 0.0014 + 59, seed + 11, 2) - 0.5) * 180;
      const sx = wx + warpX;
      const sy = wy + warpY;

      const elevation = fbm2D(sx * 0.0016, sy * 0.0016, seed + 17, 4);
      const moisture = fbm2D(sx * 0.0024 + 97, sy * 0.0024 - 31, seed + 53, 3);
      const detail = fbm2D(sx * 0.0062, sy * 0.0062, seed + 101, 3);
      const microTone = fbm2D(wx * 0.0038 - 19, wy * 0.0038 + 73, seed + 131, 2);

      // Wide feather intervals prevent abrupt 1-tile jumps between ground materials.
      const mossW = smoothRange(0.46, 0.72, moisture);
      const soilW = smoothRange(0.51, 0.27, elevation) * (1 - mossW * 0.72);
      const litterW =
        smoothRange(0.47, 0.74, detail) *
        smoothRange(0.62, 0.34, moisture) *
        (1 - soilW * 0.65);

      let material: TerrainMaterialId = TERRAIN_MATERIAL.BASE;
      if (mossW >= 0.45 && mossW >= soilW && mossW >= litterW) {
        material = TERRAIN_MATERIAL.MOSS;
      } else if (soilW >= 0.42 && soilW >= litterW) {
        material = TERRAIN_MATERIAL.SOIL;
      } else if (litterW >= 0.42) {
        material = TERRAIN_MATERIAL.LITTER;
      }

      const snowSignal =
        moisture * 0.58 + (1 - elevation) * 0.36 + (detail - 0.5) * 0.16;

      materials[index] = material;
      mossWeights[index] = clampByte(mossW * 255);
      soilWeights[index] = clampByte(soilW * 255);
      litterWeights[index] = clampByte(litterW * 255);
      shades[index] = clampByte((0.83 + microTone * 0.2 + (elevation - 0.5) * 0.14) * 128);
      snowMask[index] = clampByte(smoothRange(0.42, 0.82, snowSignal) * 255);
    }
  }
}

function scatterTrees(zone: ZoneDef, chunk: TerrainChunk, seed: number): void {
  const generator = zone.generator;
  if (!generator || generator.treesPerChunk <= 0) return;

  const random = mulberry32(hash32(seed, chunk.cx, chunk.cy, 7001));
  const attempts = Math.ceil(generator.treesPerChunk * 5);
  const placed: ZoneTreeDef[] = [];
  const spawn = zone.spawn;

  for (let i = 0; i < attempts && placed.length < generator.treesPerChunk; i++) {
    const x = chunk.originX + random() * chunk.size;
    const y = chunk.originY + random() * chunk.size;

    if (
      x < WORLD_EDGE_MARGIN ||
      y < WORLD_EDGE_MARGIN ||
      x > zone.width - WORLD_EDGE_MARGIN ||
      y > zone.height - WORLD_EDGE_MARGIN
    ) {
      continue;
    }

    const distToSpawn = Math.hypot(x - spawn.x, y - spawn.y);
    if (distToSpawn < generator.authoredRadius) {
      continue;
    }

    const forestDensity = fbm2D(x * 0.0012, y * 0.0012, seed + 301, 3);
    if (forestDensity < 0.32) {
      continue;
    }

    if (placed.some((tree) => Math.hypot(tree.x - x, tree.y - y) < TREE_MIN_SPACING)) {
      continue;
    }

    const variant = TREE_VARIANTS[Math.floor(random() * TREE_VARIANTS.length)];
    const trunkRadius = 10 + random() * 18;
    const canopyRadius = trunkRadius * (2.9 + random() * 1.3);
    const rotation = random() * Math.PI * 2;
    const winterBare = random() < 0.36;
    const treeSeed = Math.floor(random() * 1_000_000_000);
    const jitterX = (random() - 0.5) * 10;
    const jitterY = (random() - 0.5) * 10;

    placed.push({
      id: `gen_${chunk.cx}_${chunk.cy}_t_${i}`,
      variant,
      x: x + jitterX,
      y: y + jitterY,
      trunkRadius,
      canopyRadius,
      seed: treeSeed,
      rotation,
      winterBare,
    });
  }

  chunk.trees = placed;
}

function isNearWater(
  waterBodies: ReadonlyArray<{ kind: 'rect' | 'circle'; x: number; y: number; width?: number; height?: number; radius?: number }> | undefined,
  x: number,
  y: number,
  margin: number
): boolean {
  if (!waterBodies || waterBodies.length === 0) return false;
  for (const body of waterBodies) {
    if (body.kind === 'circle') {
      if (Math.hypot(x - body.x, y - body.y) < (body.radius ?? 0) + margin) {
        return true;
      }
    } else if (
      x >= body.x - margin &&
      x <= body.x + (body.width ?? 0) + margin &&
      y >= body.y - margin &&
      y <= body.y + (body.height ?? 0) + margin
    ) {
      return true;
    }
  }
  return false;
}

function scatterProps(
  zone: ZoneDef,
  chunk: TerrainChunk,
  seed: number,
  waterBodies?: GenerateChunkOptions['waterBodies']
): void {
  const generator = zone.generator;
  if (!generator || generator.propsPerChunk <= 0) return;

  const random = mulberry32(hash32(seed, chunk.cx, chunk.cy, 9109));
  const spawn = zone.spawn;
  const placed: ZonePropDef[] = [];
  const attempts = Math.ceil(generator.propsPerChunk * 4);

  for (let i = 0; i < attempts && placed.length < generator.propsPerChunk; i++) {
    const x = chunk.originX + random() * chunk.size;
    const y = chunk.originY + random() * chunk.size;

    if (
      x < 40 ||
      y < 40 ||
      x > zone.width - 40 ||
      y > zone.height - 40
    ) {
      continue;
    }

    if (Math.hypot(x - spawn.x, y - spawn.y) < generator.authoredRadius) {
      continue;
    }

    if (isNearWater(waterBodies, x, y, 22)) {
      continue;
    }

    if (placed.some((prop) => Math.hypot(prop.x - x, prop.y - y) < PROP_MIN_SPACING)) {
      continue;
    }

    const nearTree = chunk.trees.some(
      (tree) => Math.hypot(tree.x - x, tree.y - y) < tree.trunkRadius + 22
    );
    if (nearTree) {
      continue;
    }

    const template = pickPropTemplate(random());
    const scale = template.scaleMin + random() * (template.scaleMax - template.scaleMin);
    const rotation = random() * Math.PI * 2;

    placed.push({
      id: `gen_${chunk.cx}_${chunk.cy}_p_${i}`,
      sprite: template.sprite,
      x,
      y,
      scale,
      rotation,
      layer: template.layer,
      ...(template.seasonSprites
        ? { seasonSprites: { ...template.seasonSprites } }
        : {}),
    });
  }

  chunk.props = placed;
}

export interface GenerateChunkOptions {
  skipTrees?: boolean;
  waterBodies?: ReadonlyArray<{
    kind: 'rect' | 'circle';
    x: number;
    y: number;
    width?: number;
    height?: number;
    radius?: number;
  }>;
}

/**
 * Pure deterministic chunk generation. Layout never depends on season, so
 * switching season cannot move colliders or vegetation.
 */
export function generateChunk(
  zone: ZoneDef,
  cx: number,
  cy: number,
  chunkSizeOverride?: number,
  tileSizeOverride?: number,
  options?: GenerateChunkOptions
): TerrainChunk {
  const generator = zone.generator;
  const chunkSize =
    chunkSizeOverride ?? generator?.chunkSize ?? 512;
  const tileSize = tileSizeOverride ?? generator?.tileSize ?? 32;
  const key = chunkKey(cx, cy);
  void key;

  const chunk = buildFlatChunk(zone, cx, cy, chunkSize, tileSize);
  if (!generator) return chunk;

  generateMaterials(zone, chunk, generator.seed);
  if (!options?.skipTrees) {
    scatterTrees(zone, chunk, generator.seed);
  }
  scatterProps(zone, chunk, generator.seed, options?.waterBodies);
  return chunk;
}
