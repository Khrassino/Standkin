import type { ZoneObstacleDef, ZoneTreeDef } from '../dataValidator';

export interface PathBlockerCircle {
  x: number;
  y: number;
  radius: number;
}

export interface PathBlockerRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PathMapInput {
  worldWidth: number;
  worldHeight: number;
  spawnX: number;
  spawnY: number;
  /** Grid cell size in world pixels (0.1 m = 4 px). */
  gridPx: number;
  /** Player body radius used for reachability (0.55 m = 22 px). */
  bodyRadiusPx: number;
  trees: ZoneTreeDef[];
  circles: PathBlockerCircle[];
  rects: PathBlockerRect[];
  obstacles?: ZoneObstacleDef[];
}

export interface PathMapResult {
  cols: number;
  rows: number;
  gridPx: number;
  /** 0 = unvisited, 1 = blocked, 2 = reachable, 3 = walkable but unreachable. */
  state: Uint8Array;
  reachableCells: number;
  walkableCells: number;
  totalCells: number;
  percentageOfWalkable: number;
  percentageOfWorld: number;
}

function markCircle(
  state: Uint8Array,
  cols: number,
  rows: number,
  gridPx: number,
  cx: number,
  cy: number,
  radius: number
): void {
  if (radius <= 0) return;
  const minX = Math.max(0, Math.floor((cx - radius) / gridPx));
  const maxX = Math.min(cols - 1, Math.ceil((cx + radius) / gridPx));
  const minY = Math.max(0, Math.floor((cy - radius) / gridPx));
  const maxY = Math.min(rows - 1, Math.ceil((cy + radius) / gridPx));
  const r2 = radius * radius;

  for (let gy = minY; gy <= maxY; gy++) {
    const py = (gy + 0.5) * gridPx;
    const dy = py - cy;
    const rowOffset = gy * cols;
    for (let gx = minX; gx <= maxX; gx++) {
      const px = (gx + 0.5) * gridPx;
      const dx = px - cx;
      if (dx * dx + dy * dy <= r2) {
        state[rowOffset + gx] = 1;
      }
    }
  }
}

function markRect(
  state: Uint8Array,
  cols: number,
  rows: number,
  gridPx: number,
  rect: PathBlockerRect,
  bodyRadius: number
): void {
  const minX = Math.max(0, Math.floor((rect.x - bodyRadius) / gridPx));
  const maxX = Math.min(
    cols - 1,
    Math.ceil((rect.x + rect.width + bodyRadius) / gridPx)
  );
  const minY = Math.max(0, Math.floor((rect.y - bodyRadius) / gridPx));
  const maxY = Math.min(
    rows - 1,
    Math.ceil((rect.y + rect.height + bodyRadius) / gridPx)
  );
  const b2 = bodyRadius * bodyRadius;

  for (let gy = minY; gy <= maxY; gy++) {
    const py = (gy + 0.5) * gridPx;
    const rowOffset = gy * cols;
    for (let gx = minX; gx <= maxX; gx++) {
      const px = (gx + 0.5) * gridPx;
      const dx = Math.max(rect.x - px, 0, px - (rect.x + rect.width));
      const dy = Math.max(rect.y - py, 0, py - (rect.y + rect.height));
      if (dx * dx + dy * dy <= b2) {
        state[rowOffset + gx] = 1;
      }
    }
  }
}

/**
 * Flood-fill on a fixed metric grid. A cell is walkable when the player's body
 * circle does not intersect any trunk, prop or water body. This is the same
 * geometry used by the debug path map and by the automated reachability test.
 */
export function computePathMap(input: PathMapInput): PathMapResult {
  const gridPx = input.gridPx;
  const cols = Math.max(1, Math.ceil(input.worldWidth / gridPx));
  const rows = Math.max(1, Math.ceil(input.worldHeight / gridPx));
  const state = new Uint8Array(cols * rows);

  for (const tree of input.trees) {
    if (tree.blocksMovement === false) continue;
    if (tree.trunkRadius <= 0) continue;
    markCircle(
      state,
      cols,
      rows,
      gridPx,
      tree.x,
      tree.y,
      input.bodyRadiusPx + tree.trunkRadius
    );
  }

  for (const circle of input.circles) {
    markCircle(
      state,
      cols,
      rows,
      gridPx,
      circle.x,
      circle.y,
      input.bodyRadiusPx + circle.radius
    );
  }

  for (const rect of input.rects) {
    markRect(state, cols, rows, gridPx, rect, input.bodyRadiusPx);
  }

  if (input.obstacles) {
    for (const obstacle of input.obstacles) {
      if (obstacle.kind === 'rect') {
        markRect(
          state,
          cols,
          rows,
          gridPx,
          {
            x: obstacle.x,
            y: obstacle.y,
            width: obstacle.width,
            height: obstacle.height,
          },
          input.bodyRadiusPx
        );
      } else {
        markCircle(
          state,
          cols,
          rows,
          gridPx,
          obstacle.x,
          obstacle.y,
          input.bodyRadiusPx + obstacle.radius
        );
      }
    }
  }

  let blockedCells = 0;
  for (let i = 0; i < state.length; i++) {
    if (state[i] === 1) blockedCells++;
  }

  const startX = Math.max(
    0,
    Math.min(cols - 1, Math.floor(input.spawnX / gridPx))
  );
  const startY = Math.max(
    0,
    Math.min(rows - 1, Math.floor(input.spawnY / gridPx))
  );
  const startIndex = startY * cols + startX;

  const queue = new Int32Array(state.length);
  let head = 0;
  let tail = 0;
  if (state[startIndex] !== 1) {
    state[startIndex] = 2;
    queue[tail++] = startIndex;
  }

  while (head < tail) {
    const index = queue[head++];
    const gx = index % cols;
    const gy = (index - gx) / cols;

    if (gx > 0) {
      const next = index - 1;
      if (state[next] === 0) {
        state[next] = 2;
        queue[tail++] = next;
      }
    }
    if (gx + 1 < cols) {
      const next = index + 1;
      if (state[next] === 0) {
        state[next] = 2;
        queue[tail++] = next;
      }
    }
    if (gy > 0) {
      const next = index - cols;
      if (state[next] === 0) {
        state[next] = 2;
        queue[tail++] = next;
      }
    }
    if (gy + 1 < rows) {
      const next = index + cols;
      if (state[next] === 0) {
        state[next] = 2;
        queue[tail++] = next;
      }
    }
  }

  let reachableCells = 0;
  for (let i = 0; i < state.length; i++) {
    if (state[i] === 2) {
      reachableCells++;
    } else if (state[i] === 0) {
      state[i] = 3;
    }
  }

  const totalCells = state.length;
  const walkableCells = totalCells - blockedCells;
  return {
    cols,
    rows,
    gridPx,
    state,
    reachableCells,
    walkableCells,
    totalCells,
    percentageOfWalkable:
      walkableCells > 0 ? (reachableCells / walkableCells) * 100 : 0,
    percentageOfWorld: (reachableCells / totalCells) * 100,
  };
}
