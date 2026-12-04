/**
 * Small uniform-grid broadphase. Pure and deterministic; used to keep
 * collision queries local when zones contain thousands of generated trees.
 */
export class SpatialHash<T> {
  private readonly cells = new Map<string, T[]>();

  constructor(private readonly cellSize: number = 256) {}

  private key(cx: number, cy: number): string {
    return `${cx},${cy}`;
  }

  insert(x: number, y: number, radius: number, item: T): void {
    const minCx = Math.floor((x - radius) / this.cellSize);
    const maxCx = Math.floor((x + radius) / this.cellSize);
    const minCy = Math.floor((y - radius) / this.cellSize);
    const maxCy = Math.floor((y + radius) / this.cellSize);

    for (let cy = minCy; cy <= maxCy; cy++) {
      for (let cx = minCx; cx <= maxCx; cx++) {
        const key = this.key(cx, cy);
        let bucket = this.cells.get(key);
        if (!bucket) {
          bucket = [];
          this.cells.set(key, bucket);
        }
        bucket.push(item);
      }
    }
  }

  query(x: number, y: number, radius: number): T[] {
    const minCx = Math.floor((x - radius) / this.cellSize);
    const maxCx = Math.floor((x + radius) / this.cellSize);
    const minCy = Math.floor((y - radius) / this.cellSize);
    const maxCy = Math.floor((y + radius) / this.cellSize);
    const seen = new Set<T>();
    const result: T[] = [];

    for (let cy = minCy; cy <= maxCy; cy++) {
      for (let cx = minCx; cx <= maxCx; cx++) {
        const bucket = this.cells.get(this.key(cx, cy));
        if (!bucket) continue;
        for (const item of bucket) {
          if (seen.has(item)) continue;
          seen.add(item);
          result.push(item);
        }
      }
    }

    return result;
  }

  get size(): number {
    return this.cells.size;
  }
}
