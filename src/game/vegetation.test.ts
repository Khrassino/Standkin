import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { DATA_FILE_PATHS, loadAndValidateContent } from './contentLoader';
import type {
  ContentRegistry,
  ZoneDef,
  ZoneTreeDef,
} from './dataValidator';
import { TerrainWorld, type TerrainCatalogs } from './terrain/terrainWorld';
import { WorldSimulation } from './worldSim';

const fsTextFetcher = async (relPath: string): Promise<string> => {
  const fullPath = path.resolve(process.cwd(), relPath);
  return fs.readFile(fullPath, 'utf-8');
};

let registryPromise: Promise<ContentRegistry> | null = null;
function getRegistry(): Promise<ContentRegistry> {
  if (!registryPromise) {
    registryPromise = loadAndValidateContent(fsTextFetcher);
  }
  return registryPromise;
}

async function loadFixtures(): Promise<{
  registry: ContentRegistry;
  zone: ZoneDef;
  catalogs: TerrainCatalogs;
}> {
  const registry = await getRegistry();
  const zone =
    registry.zones.zones.find((z) => z.id === 'test_zone') ??
    registry.zones.zones[0];
  assert.ok(zone.generator, 'test_zone must have a generator');
  return {
    registry,
    zone,
    catalogs: {
      vegetation: registry.vegetation,
      collision: registry.collision,
      density: registry.terrainDensity,
    },
  };
}

function isGenerated(tree: ZoneTreeDef): boolean {
  return tree.source === 'generated';
}

test('vegetation data drives 1 m = 40 px scale, trunk size and canopy range', async () => {
  const { registry, zone, catalogs } = await loadFixtures();
  const { vegetation } = registry;
  assert.equal(vegetation.scale.pixelsPerMeter, 40);
  assert.equal(vegetation.tree.trunkRadiusM, 0.2);
  assert.equal(vegetation.tree.trunkRadiusM * 40, 8);
  assert.equal(vegetation.tree.canopyDiameterM.min, 3);
  assert.equal(vegetation.tree.canopyDiameterM.max, 8);

  const terrain = new TerrainWorld(zone, catalogs);
  const chunk = terrain.getChunk(10, 10);
  assert.ok(chunk);
  const generated = chunk.trees.filter(
    (tree) => isGenerated(tree) && tree.kind === 'tree'
  );
  assert.ok(generated.length > 0, 'chunk should contain generated trees');
  for (const tree of generated) {
    assert.equal(tree.trunkRadius, 8);
    assert.ok(tree.canopyRadius >= 60 && tree.canopyRadius <= 160);
    assert.ok(
      tree.canopyRadius > tree.trunkRadius,
      'canopy is visual-only and much larger than the trunk'
    );
  }
});

test('generated layout is deterministic and identical across all five seasons', async () => {
  const { zone, catalogs } = await loadFixtures();
  const first = new TerrainWorld(zone, catalogs);
  const second = new TerrainWorld(zone, catalogs);

  const signatures: string[] = [];
  for (const season of ['spring', 'summer', 'autumn', 'winter', 'winter_snow'] as const) {
    // Season only changes the palette profile; it must never regenerate or
    // move the vegetation.
    first.getSeasonProfile(season);
    const chunk = first.getChunk(8, 9);
    assert.ok(chunk);
    signatures.push(
      chunk.trees
        .filter(isGenerated)
        .map((tree) => `${tree.id}:${tree.x}:${tree.y}:${tree.trunkRadius}`)
        .join('|')
    );
  }

  assert.equal(new Set(signatures).size, 1, 'all seasons must share one layout');

  const a = first.getChunk(8, 9);
  const b = second.getChunk(8, 9);
  assert.deepEqual(
    a!.trees.filter(isGenerated).map((tree) => tree.id),
    b!.trees.filter(isGenerated).map((tree) => tree.id)
  );
});

test('density multiplier nests generated trees and increases count monotonically', async () => {
  const { zone, catalogs } = await loadFixtures();
  const terrain = new TerrainWorld(zone, catalogs);
  const { min, max } = catalogs.density.multiplier;

  const sampleTrees = (multiplier: number): ZoneTreeDef[] => {
    const trees: ZoneTreeDef[] = [];
    for (let cy = 9; cy < 13; cy++) {
      for (let cx = 9; cx < 13; cx++) {
        const chunk = terrain.getChunk(cx, cy);
        if (!chunk) continue;
        for (const tree of chunk.trees) {
          if (!isGenerated(tree)) continue;
          if (terrain.isTreeActive(tree, multiplier)) trees.push(tree);
        }
      }
    }
    return trees;
  };

  const low = sampleTrees(min);
  const one = sampleTrees(1);
  const four = sampleTrees(4);
  const high = sampleTrees(max);

  assert.ok(low.length <= one.length);
  assert.ok(one.length <= four.length);
  assert.ok(four.length <= high.length);
  assert.ok(high.length > one.length, '8x should contain more trees than 1x');
  assert.ok(one.length > 0, '1x should produce a visible forest');

  for (const tree of low) {
    assert.ok(
      one.some((entry) => entry.id === tree.id),
      `0.5x tree ${tree.id} must remain active at 1x`
    );
  }
});

test('generator never creates trunk gaps between 0 and 0.6 m', async () => {
  const { zone, catalogs } = await loadFixtures();
  const terrain = new TerrainWorld(zone, catalogs);
  const minGapPx =
    catalogs.collision.gaps.generationMinM *
    catalogs.vegetation.scale.pixelsPerMeter;

  const trees: ZoneTreeDef[] = [];
  for (let cy = 8; cy < 13; cy++) {
    for (let cx = 8; cx < 13; cx++) {
      const chunk = terrain.getChunk(cx, cy);
      if (!chunk) continue;
      for (const tree of chunk.trees) {
        if (isGenerated(tree) && tree.trunkRadius > 0) trees.push(tree);
      }
    }
  }
  assert.ok(trees.length > 100, 'spacing sample should be large enough');

  const cellSize = 64;
  const grid = new Map<string, ZoneTreeDef[]>();
  const key = (x: number, y: number) => `${x},${y}`;
  for (const tree of trees) {
    const gx = Math.floor(tree.x / cellSize);
    const gy = Math.floor(tree.y / cellSize);
    const k = key(gx, gy);
    const bucket = grid.get(k);
    if (bucket) bucket.push(tree);
    else grid.set(k, [tree]);
  }

  let pairsChecked = 0;
  for (const tree of trees) {
    const gx = Math.floor(tree.x / cellSize);
    const gy = Math.floor(tree.y / cellSize);
    for (let oy = gy - 1; oy <= gy + 1; oy++) {
      for (let ox = gx - 1; ox <= gx + 1; ox++) {
        const bucket = grid.get(key(ox, oy));
        if (!bucket) continue;
        for (const other of bucket) {
          if (other.id <= tree.id) continue;
          const gap =
            Math.hypot(other.x - tree.x, other.y - tree.y) -
            other.trunkRadius -
            tree.trunkRadius;
          pairsChecked++;
          assert.ok(
            gap >= minGapPx - 1e-6 || gap <= 0,
            `trunk gap ${(gap / 40).toFixed(2)} m between ${tree.id} and ${other.id} is inside the forbidden 0-0.6 m band`
          );
        }
      }
    }
  }
  assert.ok(pairsChecked > 0);
});

test('0.1 m flood-fill reports reachable area per density multiplier', async () => {
  const { zone, catalogs } = await loadFixtures();
  const terrain = new TerrainWorld(zone, catalogs);
  const { min, max } = catalogs.density.multiplier;

  const multipliers: number[] = [];
  for (let m = min; m <= max + 1e-9; m += 0.5) {
    multipliers.push(Math.round(m * 10) / 10);
  }

  const report: Array<{ multiplier: number; reachable: number }> = [];
  for (const multiplier of multipliers) {
    const result = terrain.computePathMap(multiplier);
    report.push({
      multiplier,
      reachable: Math.round(result.percentageOfWalkable * 10) / 10,
    });
  }

  console.log(
    'reachability (0.1 m grid, 0.55 m body): ' +
      report
        .map((entry) => `${entry.multiplier}x=${entry.reachable}%`)
        .join(' · ')
  );

  const atOne = report.find((entry) => entry.multiplier === 1);
  assert.ok(atOne, 'report must include the 1x multiplier');
  assert.ok(
    atOne!.reachable > 90,
    `1x reachability must stay above 90%, got ${atOne!.reachable}%`
  );

  for (let i = 1; i < report.length; i++) {
    assert.ok(
      report[i].reachable <= report[i - 1].reachable + 0.5,
      'reachable area must not grow when density increases'
    );
  }
});

function pairZone(zone: ZoneDef, trees: ZoneTreeDef[]): ZoneDef {
  return {
    ...zone,
    trees,
    props: [],
    obstacles: [],
    generator: undefined,
  };
}

function pairTree(
  id: string,
  x: number,
  y: number,
  exception = false
): ZoneTreeDef {
  return {
    id,
    variant: 'sage_conifer',
    x,
    y,
    trunkRadius: 8,
    canopyRadius: 60,
    seed: 1,
    rotation: 0,
    winterBare: false,
    kind: 'tree',
    blocksMovement: true,
    ...(exception ? { exception: true } : {}),
  };
}

function makePair(zone: ZoneDef, gapM: number, exception = false): ZoneDef {
  const centerDistance = gapM * 40 + 16;
  return pairZone(zone, [
    pairTree('pair_n', 200, 200 - centerDistance / 2, exception),
    pairTree('pair_s', 200, 200 + centerDistance / 2, exception),
  ]);
}

function walkEast(zone: ZoneDef, catalogs: TerrainCatalogs): {
  startX: number;
  endX: number;
  endY: number;
  speed: number;
  crossedGap: boolean;
} {
  const terrain = new TerrainWorld(zone, catalogs);
  const startX = 120;
  const y = 200;
  const speed = terrain.getVegetationSpeedMultiplier(200, y);
  const sim = new WorldSimulation(zone, { x: startX, y, facingAngle: 0 }, terrain);
  let state = sim.getState();
  let crossedGap = false;
  for (let i = 0; i < 200; i++) {
    state = sim.step({
      moveX: 1,
      moveY: 0,
      aimWorldX: 400,
      aimWorldY: y,
      dt: 0.05,
    });
    if (state.x > 220 && Math.abs(state.y - y) < 15) {
      crossedGap = true;
    }
  }
  return { startX, endX: state.x, endY: state.y, speed, crossedGap };
}

test('JSON gap thresholds produce normal, difficult and blocked passages', async () => {
  const { zone, catalogs } = await loadFixtures();

  const normal = walkEast(makePair(zone, 1.0), catalogs);
  assert.equal(normal.speed, 1, '1.0 m gap must move at full speed');
  assert.ok(
    normal.crossedGap,
    `1.0 m gap should be passable, ended at ${normal.endX},${normal.endY}`
  );

  const difficult = walkEast(makePair(zone, 0.7), catalogs);
  assert.equal(
    difficult.speed,
    catalogs.collision.gaps.difficultSpeedMultiplier,
    '0.7 m gap must halve movement speed'
  );
  assert.ok(
    difficult.crossedGap,
    `0.7 m gap should remain passable, ended at ${difficult.endX},${difficult.endY}`
  );

  const blocked = walkEast(makePair(zone, 0.5, true), catalogs);
  assert.equal(
    blocked.crossedGap,
    false,
    `0.5 m gap must block the player, but it crossed at ${blocked.endX},${blocked.endY}`
  );
});

test('changing trunk radius and lattice spacing in JSON changes generation and collision', async () => {
  const { registry, zone, catalogs } = await loadFixtures();

  const thickVegetation = structuredClone(registry.vegetation);
  thickVegetation.tree.trunkRadiusM = 0.5;
  thickVegetation.tree.lattice.spacingM = 3;
  const thickCatalogs: TerrainCatalogs = {
    ...catalogs,
    vegetation: thickVegetation,
  };

  const baseline = new TerrainWorld(zone, catalogs);
  const thick = new TerrainWorld(zone, thickCatalogs);

  let baseCount = 0;
  let thickCount = 0;
  let thickTrunk = 0;
  for (let cy = 8; cy < 12; cy++) {
    for (let cx = 8; cx < 12; cx++) {
      const baseTrees = baseline.getChunk(cx, cy)!.trees.filter(isGenerated);
      const thickTrees = thick.getChunk(cx, cy)!.trees.filter(isGenerated);
      baseCount += baseTrees.length;
      thickCount += thickTrees.length;
      if (thickTrees.length > 0) thickTrunk = thickTrees[0].trunkRadius;
    }
  }
  assert.ok(baseCount > 0 && thickCount > 0);
  assert.equal(thickTrunk, 20, 'JSON trunkRadiusM 0.5 must generate 20 px trunks');
  assert.ok(
    thickCount < baseCount,
    `larger lattice spacing must reduce tree count (${thickCount} vs ${baseCount})`
  );

  const clearanceFor = (trunkRadius: number): number => {
    const tree: ZoneTreeDef = {
      ...pairTree('single', 200, 200),
      trunkRadius,
    };
    const singleZone = pairZone(zone, [tree]);
    const terrain = new TerrainWorld(singleZone, catalogs);
    const sim = new WorldSimulation(
      singleZone,
      { x: 120, y: 200, facingAngle: 0 },
      terrain
    );
    let state = sim.getState();
    for (let i = 0; i < 12; i++) {
      state = sim.step({
        moveX: 1,
        moveY: 0,
        aimWorldX: 400,
        aimWorldY: 200,
        dt: 0.05,
      });
    }
    return Math.hypot(state.x - 200, state.y - 200);
  };

  const thinClearance = clearanceFor(8);
  const thickClearance = clearanceFor(20);
  const passageRadius =
    catalogs.collision.player.passageRadiusM *
    catalogs.vegetation.scale.pixelsPerMeter;

  assert.ok(
    Math.abs(thinClearance - (passageRadius + 8)) < 2,
    `8 px trunk should stop at ${passageRadius + 8} px, got ${thinClearance}`
  );
  assert.ok(
    Math.abs(thickClearance - (passageRadius + 20)) < 2,
    `20 px trunk should stop at ${passageRadius + 20} px, got ${thickClearance}`
  );
});

test('authored passage fixtures flag the sub-0.6 m exception', async () => {
  const { zone } = await loadFixtures();
  const blocked = zone.trees.filter((tree) =>
    tree.id.startsWith('passage_blocked_')
  );
  assert.equal(blocked.length, 2);
  for (const tree of blocked) {
    assert.equal(tree.exception, true);
  }
  const normal = zone.trees.filter((tree) => tree.id.startsWith('passage_normal_'));
  const difficult = zone.trees.filter((tree) =>
    tree.id.startsWith('passage_difficult_')
  );
  assert.equal(normal.length, 2);
  assert.equal(difficult.length, 2);
  for (const tree of [...normal, ...difficult]) {
    assert.notEqual(tree.exception, true);
  }
});
