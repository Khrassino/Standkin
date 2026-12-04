import { fbm2D } from '../terrain/noise';
import { hash32 } from '../terrain/rng';

/** 1 m = 40 px is fixed by the design document. */
export const DEFAULT_PIXELS_PER_METER = 40;

export function metersToPixels(meters: number, pixelsPerMeter: number): number {
  return meters * pixelsPerMeter;
}

export function pixelsToMeters(pixels: number, pixelsPerMeter: number): number {
  return pixels / pixelsPerMeter;
}

const HECTARE_M2 = 10_000;

/** Number of trees per hectare if every hex cell were occupied. */
export function hexLatticeDensityPerHectare(
  spacingPx: number,
  pixelsPerMeter: number
): number {
  const cellAreaPx2 = spacingPx * spacingPx * (Math.sqrt(3) / 2);
  return (HECTARE_M2 * pixelsPerMeter * pixelsPerMeter) / cellAreaPx2;
}

export interface DensitySamplingConfig {
  seed: number;
  forestBase: number;
  fieldBase: number;
  frequency: number;
  threshold: number;
  variationFrequency: number;
}

/**
 * Base density in trees per hectare at 1x, before the debug multiplier.
 * The forest/field mask is a low-frequency FBM so patches stay coherent across
 * chunks and seasons.
 */
export function baseDensityAt(
  x: number,
  y: number,
  config: DensitySamplingConfig
): number {
  const signal = fbm2D(
    x * config.frequency,
    y * config.frequency,
    config.seed + 911,
    3
  );
  const base = signal > config.threshold ? config.forestBase : config.fieldBase;
  const variation =
    0.75 +
    0.5 *
      fbm2D(
        x * config.variationFrequency,
        y * config.variationFrequency,
        config.seed + 913,
        2
      );
  return base * variation;
}

export function hashRank(
  seed: number,
  col: number,
  row: number,
  salt: number
): number {
  return hash32(seed, col, row, salt) / 4294967296;
}
