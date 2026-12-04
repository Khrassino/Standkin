import { hash32 } from '../terrain/rng';

const SQRT3_2 = Math.sqrt(3) / 2;

export interface HexLatticeConfig {
  spacingPx: number;
  jitterPx: number;
  seed: number;
}

export interface HexCell {
  col: number;
  row: number;
  x: number;
  y: number;
  /** Uniform 0..1 value used to nest density multipliers. */
  rank: number;
}

/**
 * Jittered hexagonal lattice.
 *
 * Using a global lattice (instead of a per-chunk RNG stream) makes placement
 * independent of chunk generation order. The jitter is bounded by the caller
 * so neighbouring trunks can never violate the configured minimum gap.
 */
export function hexCell(
  config: HexLatticeConfig,
  col: number,
  row: number
): HexCell {
  const dx = config.spacingPx;
  const dy = dx * SQRT3_2;
  const baseX = (col + 0.5 + 0.5 * (row & 1)) * dx;
  const baseY = (row + 0.5) * dy;

  const jitterX = hash32(config.seed, col, row, 1101) / 4294967296;
  const jitterY = hash32(config.seed, col, row, 2203) / 4294967296;
  const rank = hash32(config.seed, col, row, 3307) / 4294967296;

  return {
    col,
    row,
    x: baseX + (jitterX * 2 - 1) * config.jitterPx,
    y: baseY + (jitterY * 2 - 1) * config.jitterPx,
    rank,
  };
}

export function forEachHexCellInRect(
  config: HexLatticeConfig,
  minX: number,
  minY: number,
  maxX: number,
  maxY: number,
  visit: (cell: HexCell) => void
): void {
  const dx = config.spacingPx;
  const dy = dx * SQRT3_2;
  const jitter = config.jitterPx;

  const minRow = Math.floor((minY - jitter) / dy) - 1;
  const maxRow = Math.ceil((maxY + jitter) / dy) + 1;
  const minCol = Math.floor((minX - jitter - dx) / dx) - 1;
  const maxCol = Math.ceil((maxX + jitter + dx) / dx) + 1;

  for (let row = minRow; row <= maxRow; row++) {
    for (let col = minCol; col <= maxCol; col++) {
      const cell = hexCell(config, col, row);
      if (cell.x < minX || cell.x >= maxX || cell.y < minY || cell.y >= maxY) {
        continue;
      }
      visit(cell);
    }
  }
}
