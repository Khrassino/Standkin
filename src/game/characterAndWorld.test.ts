import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { DEFAULT_CHARACTER_BODY } from './characterBody';
import {
  computeTotalPointBalance,
  computeTraitsPointBalance,
  createDefaultCharacterProfile,
  getClothingPointCost,
  interpolateSkinTonePalette,
  isTraitBlockedByOpposites,
  selectCreatorIdentity,
  toggleProfileTraitWithFlags,
  toggleTraitSelection,
} from './characterProfile';
import {
  DATA_FILE_PATHS,
  bootstrapContentWithEvents,
  loadAndValidateContent,
} from './contentLoader';
import {
  ContentValidationError,
  parseJsonSafe,
  validateAppearanceCatalog,
  validatePresetsCatalog,
  validateTraitsCatalog,
  validateZonesCatalog,
} from './dataValidator';
import { GameEventBus } from './events';
import {
  createInitialRunSave,
  loadSaveSlots,
  saveRunToSlot,
  switchSavePresetFlagsOnly,
} from './saves';
import { WorldSimulation, createWorldSystemsBridge } from './worldSim';
import { getDefaultRulesForDifficulty } from '../data/rules';

const fsTextFetcher = async (relPath: string): Promise<string> => {
  const fullPath = path.resolve(process.cwd(), relPath);
  return fs.readFile(fullPath, 'utf-8');
};

test('loads and validates all 4 JSON content files from data/', async () => {
  const registry = await loadAndValidateContent(fsTextFetcher);

  // Appearance checks
  assert.deepEqual(registry.appearance.accessories.defaultEquipped, []);
  assert.deepEqual(
    registry.appearance.accessories.slots.map((s) => s.id),
    ['glasses', 'hat', 'scarf', 'gloves']
  );
  for (const slot of registry.appearance.accessories.slots) {
    assert.equal(slot.variations.length, 8);
  }
  assert.deepEqual(
    registry.appearance.hair.categories.map((c) => c.id),
    ['none', 'straight', 'coily', 'wavy']
  );
  for (const cat of registry.appearance.hair.categories) {
    assert.equal(cat.types.length, 8);
  }
  assert.equal(registry.appearance.hair.growthStages.length, 4);
  assert.equal(registry.appearance.clothingTypes.clothingSlotEmptyByDefault, true);
  assert.deepEqual(
    registry.appearance.clothingTypes.categories.map((c) => c.id),
    ['casual', 'formal', 'warm_coat', 'none']
  );
  for (const cat of registry.appearance.clothingTypes.categories) {
    assert.equal(cat.variations.length, 8);
  }
  assert.equal(registry.appearance.clothingTypes.colors.length, 8);
  assert.deepEqual(registry.appearance.facialHair.availableForBodyTypes, ['male', 'female']);

  // Traits checks (6 positive + 6 negative, starting at 0 points)
  assert.equal(registry.traits.initialPoints, 0);
  assert.equal(registry.traits.traits.length, 12);
  assert.equal(
    registry.traits.traits.filter((t) => t.category === 'positive').length,
    6
  );
  assert.equal(
    registry.traits.traits.filter((t) => t.category === 'negative').length,
    6
  );

  // Presets checks (6 identities + extraConfig)
  assert.deepEqual(
    registry.presets.presets.map((p) => p.id),
    ['entusiasta', 'jornalista', 'militar', 'engenheiro', 'pesquisador', 'cacador']
  );
  for (const preset of registry.presets.presets) {
    assert.ok(preset.extraConfig.options.length >= 2);
  }
  const militarPreset = registry.presets.presets.find((p) => p.id === 'militar');
  assert.deepEqual(
    militarPreset?.extraConfig.options.map((o) => o.label['pt-BR']),
    ['Vardênia', 'Lestávia', 'Severia']
  );

  // Zones checks
  const testZone = registry.zones.zones.find((z) => z.id === 'test_zone');
  assert.ok(testZone);
  assert.ok(testZone.trees.length >= 10);
  const variantsPresent = new Set(testZone.trees.map((t) => t.variant));
  assert.equal(variantsPresent.size, 5);
  const trunkRadii = testZone.trees.map((t) => t.trunkRadius);
  assert.ok(Math.min(...trunkRadii) <= 14);
  assert.ok(Math.max(...trunkRadii) >= 28);
});

test('invalid JSON syntax and invalid fields report exact file and field names', async () => {
  assert.throws(
    () => parseJsonSafe('data/appearance.json', '{ broken json'),
    (err: unknown) =>
      err instanceof ContentValidationError &&
      err.file === 'data/appearance.json' &&
      err.field === '(root)'
  );

  const traitsJson = JSON.parse(await fsTextFetcher(DATA_FILE_PATHS.traits));
  traitsJson.traits[1].label['pt-BR'] = '';
  assert.throws(
    () => validateTraitsCatalog(traitsJson, DATA_FILE_PATHS.traits),
    (err: unknown) =>
      err instanceof ContentValidationError &&
      err.file === 'data/traits.json' &&
      err.field === 'traits[1].label.pt-BR'
  );

  const asymmetricTraitsJson = JSON.parse(await fsTextFetcher(DATA_FILE_PATHS.traits));
  asymmetricTraitsJson.traits[0].opposites = [];
  assert.throws(
    () => validateTraitsCatalog(asymmetricTraitsJson, DATA_FILE_PATHS.traits),
    (err: unknown) =>
      err instanceof ContentValidationError &&
      err.file === 'data/traits.json' &&
      err.field === 'traits[6].opposites'
  );

  const presetsJson = JSON.parse(await fsTextFetcher(DATA_FILE_PATHS.presets));
  presetsJson.presets[2].flags = {};
  assert.throws(
    () => validatePresetsCatalog(presetsJson, DATA_FILE_PATHS.presets),
    (err: unknown) =>
      err instanceof ContentValidationError &&
      err.file === 'data/presets.json' &&
      err.field === 'presets[2].flags'
  );

  const appearanceJson = JSON.parse(await fsTextFetcher(DATA_FILE_PATHS.appearance));
  appearanceJson.facialHair.availableForBodyTypes = ['male'];
  assert.throws(
    () => validateAppearanceCatalog(appearanceJson, DATA_FILE_PATHS.appearance),
    (err: unknown) =>
      err instanceof ContentValidationError &&
      err.file === 'data/appearance.json' &&
      err.field === 'facialHair.availableForBodyTypes'
  );

  const zonesJson = JSON.parse(await fsTextFetcher(DATA_FILE_PATHS.zones));
  zonesJson.zones[0].spawn.x = 99999;
  assert.throws(
    () => validateZonesCatalog(zonesJson, DATA_FILE_PATHS.zones),
    (err: unknown) =>
      err instanceof ContentValidationError &&
      err.file === 'data/zones.json' &&
      err.field === 'zones[0].spawn.x'
  );

  const badTreeZonesJson = JSON.parse(await fsTextFetcher(DATA_FILE_PATHS.zones));
  badTreeZonesJson.zones[0].trees[0].canopyRadius = 10;
  assert.throws(
    () => validateZonesCatalog(badTreeZonesJson, DATA_FILE_PATHS.zones),
    (err: unknown) =>
      err instanceof ContentValidationError &&
      err.file === 'data/zones.json' &&
      err.field === 'zones[0].trees[0].canopyRadius'
  );

  const dupTreeZonesJson = JSON.parse(await fsTextFetcher(DATA_FILE_PATHS.zones));
  dupTreeZonesJson.zones[0].trees[1].id = dupTreeZonesJson.zones[0].trees[0].id;
  assert.throws(
    () => validateZonesCatalog(dupTreeZonesJson, DATA_FILE_PATHS.zones),
    (err: unknown) =>
      err instanceof ContentValidationError &&
      err.file === 'data/zones.json' &&
      err.field === 'zones[0].trees[1].id'
  );

  const bus = new GameEventBus();
  let capturedError: { file: string; field: string } | null = null;
  bus.on('content:error', (payload) => {
    capturedError = { file: payload.file, field: payload.field };
  });
  await assert.rejects(() =>
    bootstrapContentWithEvents(bus, async (p) =>
      p === DATA_FILE_PATHS.traits ? '{"initialPoints": 1.5}' : fsTextFetcher(p)
    )
  );
  assert.deepEqual(capturedError, {
    file: 'data/traits.json',
    field: 'initialPoints',
  });
});

test('point balance system, opposite blocking, and dynamic trait flags work accurately', async () => {
  const registry = await loadAndValidateContent(fsTextFetcher);

  // Skin tone interpolation sanity check
  const light = interpolateSkinTonePalette(registry.appearance, 0);
  const dark = interpolateSkinTonePalette(registry.appearance, 100);
  assert.notEqual(light.base, dark.base);

  // Start at 0 points
  let profile = createDefaultCharacterProfile(registry, 'pt-BR');
  assert.equal(computeTraitsPointBalance(profile.traits, registry.traits), 0);

  // Select Resistente (-4) -> balance becomes -4, flags updated dynamically
  profile = toggleProfileTraitWithFlags(
    profile,
    'resistente',
    registry.presets,
    registry.traits
  );
  assert.equal(computeTraitsPointBalance(profile.traits, registry.traits), -4);
  assert.equal(profile.flags.trait_resistente, true);
  assert.equal(profile.flags.odds_stamina_drain, 0.85);

  // Frágil (+4) is opposite of Resistente -> blocked!
  assert.equal(isTraitBlockedByOpposites('fragil', profile.traits, registry.traits), true);
  const blockedAttempt = toggleTraitSelection(profile.traits, 'fragil', registry.traits);
  assert.deepEqual(blockedAttempt, ['resistente']);

  // Select Impulsivo (+3) and Sono Leve (+2) -> balance becomes +1 (>= 0)
  profile = toggleProfileTraitWithFlags(
    profile,
    'impulsivo',
    registry.presets,
    registry.traits
  );
  profile = toggleProfileTraitWithFlags(
    profile,
    'sono_leve',
    registry.presets,
    registry.traits
  );
  assert.equal(computeTraitsPointBalance(profile.traits, registry.traits), 1);
  assert.equal(profile.flags.trait_impulsivo, true);
  assert.equal(profile.flags.trait_sono_leve, true);

  // Calmo & Prudente are both opposites of Impulsivo -> blocked!
  assert.equal(isTraitBlockedByOpposites('calmo', profile.traits, registry.traits), true);
  assert.equal(isTraitBlockedByOpposites('prudente', profile.traits, registry.traits), true);

  // Deselecting Resistente removes its flags and shifts balance to +5
  profile = toggleProfileTraitWithFlags(
    profile,
    'resistente',
    registry.presets,
    registry.traits
  );
  assert.equal(computeTraitsPointBalance(profile.traits, registry.traits), 5);
  assert.equal(profile.flags.trait_resistente, undefined);

  // Clothing cost deducts from total creation balance
  profile = {
    ...profile,
    appearance: {
      ...profile.appearance,
      clothingCategoryId: 'warm_coat',
      clothingVariationId: 'warm_coat_5',
    },
  };
  assert.equal(getClothingPointCost(profile.appearance, registry.appearance), -2);
  assert.equal(
    computeTotalPointBalance(profile, registry.traits, registry.appearance),
    3
  );
});

test('save/reload round-trip and flag-only preset switch preserve traits, flags, and save integrity', async () => {
  const registry = await loadAndValidateContent(fsTextFetcher);
  const zone = registry.zones.zones[0];
  let profile = createDefaultCharacterProfile(registry, 'pt-BR', {
    ...DEFAULT_CHARACTER_BODY,
    bodyType: 'female',
    shoulderSize: 68,
  });
  profile.survivorName = 'Helena';
  profile.appearance.hairCategoryId = 'wavy';
  profile.appearance.hairTypeNumber = 4;
  profile.appearance.hairColorId = 'muted_auburn';
  profile.appearance.skinTone = 74;
  profile.appearance.facialHairStyleId = 'stubble';
  profile.appearance.clothingCategoryId = 'warm_coat';
  profile.appearance.clothingVariationId = 'warm_coat_5';
  profile.appearance.clothingColorId = 'navy';
  profile = selectCreatorIdentity(
    profile,
    'pesquisador',
    'patologia_campo',
    registry.presets,
    registry.traits,
    'pt-BR',
    true
  );
  profile = toggleProfileTraitWithFlags(
    profile,
    'observador',
    registry.presets,
    registry.traits
  );
  profile = toggleProfileTraitWithFlags(
    profile,
    'impulsivo',
    registry.presets,
    registry.traits
  );

  const initialRun = createInitialRunSave(
    profile,
    'punitivo',
    getDefaultRulesForDifficulty('punitivo'),
    zone
  );
  initialRun.world = { zoneId: zone.id, x: 912.5, y: 645.25, facingAngle: -0.75 };

  const mem = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => {
      mem.set(k, v);
    },
  };

  saveRunToSlot([], 2, initialRun, mockStorage, '2026-12-03T05:00:00Z');
  const reloadedSlots = loadSaveSlots(mockStorage, registry, 'pt-BR');
  const loaded = reloadedSlots[1].runData;
  assert.ok(loaded);
  assert.equal(loaded.character.survivorName, 'Helena');
  assert.equal(loaded.character.body.bodyType, 'female');
  assert.equal(loaded.character.appearance.hairCategoryId, 'wavy');
  assert.equal(loaded.character.appearance.hairTypeNumber, 4);
  assert.equal(loaded.character.appearance.facialHairStyleId, 'stubble');
  assert.equal(loaded.character.appearance.clothingCategoryId, 'warm_coat');
  assert.equal(loaded.character.appearance.clothingVariationId, 'warm_coat_5');
  assert.equal(loaded.character.appearance.clothingColorId, 'navy');
  assert.equal(loaded.character.appearance.clothingSlot, null);
  assert.deepEqual(loaded.character.appearance.accessories, []);
  assert.deepEqual(loaded.character.traits, ['observador', 'impulsivo']);
  assert.equal(loaded.character.presetId, 'pesquisador');
  assert.equal(loaded.character.presetExtraOptionId, 'patologia_campo');
  assert.equal(loaded.character.flags.research_focus_biological, true);
  assert.equal(loaded.character.flags.trait_observador, true);

  // Switching preset alters ONLY presetId/presetExtraOptionId & preset flags while keeping trait flags + appearance + traits + objective + position
  const switched = switchSavePresetFlagsOnly(
    loaded,
    'militar',
    registry.presets,
    registry.traits
  );
  assert.equal(switched.character.presetId, 'militar');
  assert.equal(switched.character.flags.archetype_militar, true);
  assert.equal(switched.character.flags.archetype_pesquisador, undefined);
  assert.equal(switched.character.flags.trait_observador, true);
  assert.deepEqual(switched.character.appearance, loaded.character.appearance);
  assert.deepEqual(switched.character.body, loaded.character.body);
  assert.deepEqual(switched.character.traits, loaded.character.traits);
  assert.equal(switched.character.objective, loaded.character.objective);
  assert.deepEqual(switched.world, loaded.world);
  assert.equal(switched.difficulty, loaded.difficulty);
});

test('pure world simulation handles WASD, collisions, head aiming, and EventBus bridge', async () => {
  const registry = await loadAndValidateContent(fsTextFetcher);
  const zone = registry.zones.zones[0];

  const sim = new WorldSimulation(zone);
  const start = sim.getState();

  const stepped = sim.step({
    moveX: 1,
    moveY: 1,
    aimWorldX: start.x - 120,
    aimWorldY: start.y - 120,
    dt: 0.05,
  });
  assert.ok(stepped.x > start.x);
  assert.ok(stepped.y > start.y);
  assert.equal(stepped.moving, true);
  assert.ok(Math.abs(stepped.facingAngle - (-Math.PI * 3) / 4) < 0.05);

  const bus = new GameEventBus();
  const profile = createDefaultCharacterProfile(registry, 'pt-BR');
  const runSave = createInitialRunSave(
    profile,
    'normal',
    getDefaultRulesForDifficulty('normal'),
    zone
  );
  const bridge = createWorldSystemsBridge(bus, runSave, registry);

  let latestStateX = 0;
  bus.on('world:stateUpdated', (s) => {
    latestStateX = s.x;
  });
  bus.emit('world:input', {
    moveX: 1,
    moveY: 0,
    aimWorldX: zone.spawn.x + 200,
    aimWorldY: zone.spawn.y,
    dt: 0.05,
  });
  assert.ok(latestStateX > zone.spawn.x);

  let switchedPreset = '';
  bus.on('preset:switched', (ev) => {
    switchedPreset = ev.presetId;
  });
  bus.emit('preset:switchRequested', { presetId: 'cacador' });
  assert.equal(switchedPreset, 'cacador');
  assert.equal(bridge.getRunSave().character.flags.archetype_cacador, true);
  assert.equal(bridge.getRunSave().world.x, latestStateX);

  bridge.dispose();
});

test('large pine trees collide strictly with trunkRadius so player walks under wide canopies', async () => {
  const registry = await loadAndValidateContent(fsTextFetcher);
  const zone = registry.zones.zones[0];
  const largeTree = zone.trees.find((t) => t.id === 'pine_east_large');
  assert.ok(largeTree);
  assert.equal(largeTree.trunkRadius, 27);
  assert.equal(largeTree.canopyRadius, 94);

  // Start directly west of the large tree, just outside its canopy edge
  const sim = new WorldSimulation(zone, {
    x: largeTree.x - largeTree.canopyRadius - 25,
    y: largeTree.y,
    facingAngle: 0,
  });

  // Walk east right into the tree for 2 seconds
  let latest = sim.getState();
  for (let i = 0; i < 40; i++) {
    latest = sim.step({
      moveX: 1,
      moveY: 0,
      aimWorldX: largeTree.x,
      aimWorldY: largeTree.y,
      dt: 0.05,
    });
  }

  const distToTreeCenter = Math.hypot(largeTree.x - latest.x, largeTree.y - latest.y);
  const expectedTrunkClearance = zone.playerCollisionRadius + largeTree.trunkRadius;
  // Must have entered well under the 94px canopy and stopped cleanly on the 27px trunk
  assert.ok(distToTreeCenter < largeTree.canopyRadius - 25);
  assert.ok(Math.abs(distToTreeCenter - expectedTrunkClearance) < 0.01);
});
