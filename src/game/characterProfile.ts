import { LocaleId } from '../i18n/texts';
import {
  CharacterBodyConfig,
  DEFAULT_CHARACTER_BODY,
  loadCharacterBody,
  sanitizeCharacterBodyConfig,
  saveCharacterBody,
} from './characterBody';
import {
  AccessorySlotId,
  AppearanceDataCatalog,
  ClothingVariationDef,
  ContentRegistry,
  HairCategoryId,
  IdentityPresetDef,
  PresetFlagValue,
  PresetsDataCatalog,
  SkinToneStop,
  TraitDef,
  TraitsDataCatalog,
  getLocalizedText,
} from './dataValidator';

export interface CharacterAppearanceConfig {
  hairCategoryId: HairCategoryId;
  hairTypeNumber: number;
  hairColorId: string;
  skinTone: number;
  facialHairStyleId: string;
  clothingCategoryId: string;
  clothingVariationId: string;
  clothingColorId: string;
  /** Empty by default; actual clothing rendering & slot stay unequipped initially. */
  clothingSlot: null;
  /** Active accessory variation IDs; empty by default. */
  accessories: string[];
  accessorySelections: Record<AccessorySlotId, string | null>;
}

export interface CharacterProfile {
  survivorName: string;
  body: CharacterBodyConfig;
  appearance: CharacterAppearanceConfig;
  traits: string[];
  presetId: string;
  presetExtraOptionId: string;
  flags: Record<string, PresetFlagValue>;
  objective: string;
}

export const CHARACTER_PROFILE_DRAFT_KEY = 'strandkin_character_profile_v2';

export function createEmptyAccessorySelections(): Record<AccessorySlotId, string | null> {
  return {
    glasses: null,
    hat: null,
    scarf: null,
    gloves: null,
  };
}

function parseHexRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  return [r, g, b];
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((n) => n.toString(16).padStart(2, '0'))
      .join('')
  );
}

function lerpHexColor(a: string, b: string, t: number): string {
  const [ar, ag, ab] = parseHexRgb(a);
  const [br, bg, bb] = parseHexRgb(b);
  return rgbToHex(ar + (br - ar) * t, ag + (bg - ag) * t, ab + (bb - ab) * t);
}

export function interpolateSkinTonePalette(
  appearanceCatalog: AppearanceDataCatalog,
  skinToneValue: number
): Pick<SkinToneStop, 'base' | 'light' | 'midShadow' | 'deepShadow'> {
  const { min, max, stops } = appearanceCatalog.skinTone;
  const clamped = Math.max(
    min,
    Math.min(
      max,
      Number.isFinite(skinToneValue) ? skinToneValue : appearanceCatalog.skinTone.default
    )
  );

  if (clamped <= stops[0].position) {
    return {
      base: stops[0].base,
      light: stops[0].light,
      midShadow: stops[0].midShadow,
      deepShadow: stops[0].deepShadow,
    };
  }
  const last = stops[stops.length - 1];
  if (clamped >= last.position) {
    return {
      base: last.base,
      light: last.light,
      midShadow: last.midShadow,
      deepShadow: last.deepShadow,
    };
  }

  for (let i = 0; i < stops.length - 1; i++) {
    const start = stops[i];
    const end = stops[i + 1];
    if (clamped >= start.position && clamped <= end.position) {
      const span = end.position - start.position;
      const t = span > 0 ? (clamped - start.position) / span : 0;
      return {
        base: lerpHexColor(start.base, end.base, t),
        light: lerpHexColor(start.light, end.light, t),
        midShadow: lerpHexColor(start.midShadow, end.midShadow, t),
        deepShadow: lerpHexColor(start.deepShadow, end.deepShadow, t),
      };
    }
  }

  return {
    base: last.base,
    light: last.light,
    midShadow: last.midShadow,
    deepShadow: last.deepShadow,
  };
}

export function createDefaultAppearance(
  catalog: AppearanceDataCatalog
): CharacterAppearanceConfig {
  return {
    hairCategoryId: catalog.hair.defaultCategoryId,
    hairTypeNumber: catalog.hair.defaultTypeNumber,
    hairColorId: catalog.hair.defaultColorId,
    skinTone: catalog.skinTone.default,
    facialHairStyleId: catalog.facialHair.defaultStyleId,
    clothingCategoryId: catalog.clothingTypes.defaultCategoryId,
    clothingVariationId: catalog.clothingTypes.defaultVariationId,
    clothingColorId: catalog.clothingTypes.defaultColorId,
    clothingSlot: null,
    accessories: [...catalog.accessories.defaultEquipped],
    accessorySelections: createEmptyAccessorySelections(),
  };
}

export function sanitizeAppearanceConfig(
  raw: Partial<CharacterAppearanceConfig> | null | undefined,
  catalog: AppearanceDataCatalog
): CharacterAppearanceConfig {
  const defaults = createDefaultAppearance(catalog);
  if (!raw || typeof raw !== 'object') return defaults;

  const validHairCat =
    catalog.hair.categories.find((c) => c.id === raw.hairCategoryId)?.id ??
    defaults.hairCategoryId;

  const validHairType =
    typeof raw.hairTypeNumber === 'number' &&
    Number.isInteger(raw.hairTypeNumber) &&
    raw.hairTypeNumber >= 1 &&
    raw.hairTypeNumber <= 8
      ? raw.hairTypeNumber
      : defaults.hairTypeNumber;

  const validHairColor = catalog.hair.colors.some((c) => c.id === raw.hairColorId)
    ? (raw.hairColorId as string)
    : defaults.hairColorId;

  const validFacialHair = catalog.facialHair.styles.some((f) => f.id === raw.facialHairStyleId)
    ? (raw.facialHairStyleId as string)
    : defaults.facialHairStyleId;

  const matchedClothingCat =
    catalog.clothingTypes.categories.find((c) => c.id === raw.clothingCategoryId) ??
    catalog.clothingTypes.categories.find((c) => c.id === defaults.clothingCategoryId) ??
    catalog.clothingTypes.categories[0];

  const matchedVariation =
    matchedClothingCat.variations.find((v) => v.id === raw.clothingVariationId) ??
    matchedClothingCat.variations[0];

  const validClothingColor = catalog.clothingTypes.colors.some(
    (c) => c.id === raw.clothingColorId
  )
    ? (raw.clothingColorId as string)
    : defaults.clothingColorId;

  const skinTone =
    typeof raw.skinTone === 'number' && Number.isFinite(raw.skinTone)
      ? Math.max(catalog.skinTone.min, Math.min(catalog.skinTone.max, Math.round(raw.skinTone)))
      : defaults.skinTone;

  const accessorySelections = createEmptyAccessorySelections();
  if (raw.accessorySelections && typeof raw.accessorySelections === 'object') {
    for (const slot of catalog.accessories.slots) {
      const candidateId = raw.accessorySelections[slot.id];
      if (
        typeof candidateId === 'string' &&
        slot.variations.some((v) => v.id === candidateId)
      ) {
        accessorySelections[slot.id] = candidateId;
      }
    }
  } else if (Array.isArray(raw.accessories)) {
    for (const slot of catalog.accessories.slots) {
      const match = slot.variations.find((v) => raw.accessories?.includes(v.id));
      if (match) {
        accessorySelections[slot.id] = match.id;
      }
    }
  }

  const accessories = catalog.accessories.slots
    .map((slot) => accessorySelections[slot.id])
    .filter((id): id is string => typeof id === 'string');

  return {
    hairCategoryId: validHairCat,
    hairTypeNumber: validHairType,
    hairColorId: validHairColor,
    skinTone,
    facialHairStyleId: validFacialHair,
    clothingCategoryId: matchedClothingCat.id,
    clothingVariationId: matchedVariation.id,
    clothingColorId: validClothingColor,
    clothingSlot: null,
    accessories,
    accessorySelections,
  };
}

export function getClothingVariation(
  catalog: AppearanceDataCatalog,
  categoryId: string,
  variationId: string
): ClothingVariationDef | undefined {
  const category = catalog.clothingTypes.categories.find((c) => c.id === categoryId);
  return category?.variations.find((v) => v.id === variationId);
}

export function getClothingPointCost(
  appearance: CharacterAppearanceConfig,
  catalog: AppearanceDataCatalog
): number {
  const variation = getClothingVariation(
    catalog,
    appearance.clothingCategoryId,
    appearance.clothingVariationId
  );
  return variation ? variation.pointCost : 0;
}

export function findPresetOrDefault(
  catalog: PresetsDataCatalog,
  presetId: string | undefined
): IdentityPresetDef {
  return (
    catalog.presets.find((p) => p.id === presetId) ??
    catalog.presets.find((p) => p.id === catalog.defaultPresetId) ??
    catalog.presets[0]
  );
}

export function resolvePresetExtraOption(
  preset: IdentityPresetDef,
  optionId: string | undefined
) {
  return (
    preset.extraConfig.options.find((opt) => opt.id === optionId) ??
    preset.extraConfig.options[0]
  );
}

export function getConflictingSelectedTraits(
  traitId: string,
  selectedTraits: string[],
  catalog: TraitsDataCatalog
): TraitDef[] {
  const candidate = catalog.traits.find((t) => t.id === traitId);
  if (!candidate) return [];
  const selectedSet = new Set(selectedTraits);
  return catalog.traits.filter(
    (t) =>
      selectedSet.has(t.id) &&
      t.id !== traitId &&
      (candidate.opposites.includes(t.id) || t.opposites.includes(traitId))
  );
}

export function isTraitBlockedByOpposites(
  traitId: string,
  selectedTraits: string[],
  catalog: TraitsDataCatalog
): boolean {
  if (selectedTraits.includes(traitId)) return false;
  return getConflictingSelectedTraits(traitId, selectedTraits, catalog).length > 0;
}

export function computeTraitsPointBalance(
  selectedTraits: string[],
  catalog: TraitsDataCatalog
): number {
  const byId = new Map(catalog.traits.map((t) => [t.id, t]));
  let total = catalog.initialPoints;
  for (const id of selectedTraits) {
    const def = byId.get(id);
    if (def) {
      total += def.points;
    }
  }
  return total;
}

export function computeTotalPointBalance(
  profile: Pick<CharacterProfile, 'traits' | 'appearance'>,
  traitsCatalog: TraitsDataCatalog,
  appearanceCatalog: AppearanceDataCatalog
): number {
  return (
    computeTraitsPointBalance(profile.traits, traitsCatalog) +
    getClothingPointCost(profile.appearance, appearanceCatalog)
  );
}

export function sanitizeTraitSelection(
  rawTraits: unknown,
  catalog: TraitsDataCatalog
): string[] {
  if (!Array.isArray(rawTraits)) return [];
  const validIds = new Set(catalog.traits.map((t) => t.id));
  const result: string[] = [];
  for (const id of rawTraits) {
    if (
      typeof id === 'string' &&
      validIds.has(id) &&
      !result.includes(id) &&
      !isTraitBlockedByOpposites(id, result, catalog)
    ) {
      result.push(id);
    }
  }
  return result;
}

export function toggleTraitSelection(
  currentTraits: string[],
  traitId: string,
  catalog: TraitsDataCatalog
): string[] {
  const isValid = catalog.traits.some((t) => t.id === traitId);
  if (!isValid) return currentTraits;

  if (currentTraits.includes(traitId)) {
    return currentTraits.filter((id) => id !== traitId);
  }
  if (isTraitBlockedByOpposites(traitId, currentTraits, catalog)) {
    return currentTraits;
  }
  return [...currentTraits, traitId];
}

export function buildCharacterFlags(
  preset: IdentityPresetDef,
  extraOptionId: string,
  selectedTraits: string[],
  traitsCatalog: TraitsDataCatalog
): Record<string, PresetFlagValue> {
  const extraOpt = resolvePresetExtraOption(preset, extraOptionId);
  const combined: Record<string, PresetFlagValue> = {
    ...preset.flags,
    ...extraOpt.flags,
  };
  const traitById = new Map(traitsCatalog.traits.map((t) => [t.id, t]));
  for (const traitId of selectedTraits) {
    const trait = traitById.get(traitId);
    if (trait) {
      Object.assign(combined, trait.flags);
    }
  }
  return combined;
}

export function createDefaultCharacterProfile(
  registry: ContentRegistry,
  locale: LocaleId = 'pt-BR',
  initialBody?: CharacterBodyConfig
): CharacterProfile {
  const preset = findPresetOrDefault(registry.presets, registry.presets.defaultPresetId);
  const defaultExtra = preset.extraConfig.options[0];
  return {
    survivorName: locale === 'en' ? 'Survivor' : 'Sobrevivente',
    body: initialBody ? sanitizeCharacterBodyConfig(initialBody) : { ...DEFAULT_CHARACTER_BODY },
    appearance: createDefaultAppearance(registry.appearance),
    traits: [],
    presetId: preset.id,
    presetExtraOptionId: defaultExtra.id,
    flags: buildCharacterFlags(preset, defaultExtra.id, [], registry.traits),
    objective: getLocalizedText(preset.objective, locale),
  };
}

export function sanitizeCharacterProfile(
  raw: Partial<CharacterProfile> | null | undefined,
  registry: ContentRegistry,
  locale: LocaleId = 'pt-BR'
): CharacterProfile {
  const defaults = createDefaultCharacterProfile(registry, locale);
  if (!raw || typeof raw !== 'object') return defaults;

  const preset = findPresetOrDefault(registry.presets, raw.presetId);
  const extraOpt = resolvePresetExtraOption(preset, raw.presetExtraOptionId);
  const cleanName =
    typeof raw.survivorName === 'string' && raw.survivorName.trim().length > 0
      ? raw.survivorName.trim().slice(0, 32)
      : defaults.survivorName;

  const cleanTraits = sanitizeTraitSelection(raw.traits, registry.traits);
  const cleanFlags: Record<string, PresetFlagValue> = buildCharacterFlags(
    preset,
    extraOpt.id,
    cleanTraits,
    registry.traits
  );

  if (raw.flags && typeof raw.flags === 'object' && !Array.isArray(raw.flags)) {
    for (const [key, val] of Object.entries(raw.flags)) {
      if (
        typeof val === 'boolean' ||
        typeof val === 'string' ||
        (typeof val === 'number' && Number.isFinite(val))
      ) {
        cleanFlags[key] = val;
      }
    }
  }

  const cleanObjective =
    typeof raw.objective === 'string' && raw.objective.trim().length > 0
      ? raw.objective.trim().slice(0, 260)
      : getLocalizedText(preset.objective, locale);

  return {
    survivorName: cleanName,
    body: sanitizeCharacterBodyConfig(raw.body),
    appearance: sanitizeAppearanceConfig(raw.appearance, registry.appearance),
    traits: cleanTraits,
    presetId: preset.id,
    presetExtraOptionId: extraOpt.id,
    flags: cleanFlags,
    objective: cleanObjective,
  };
}

/**
 * Switches identity preset on an existing character/save by changing ONLY
 * presetId, presetExtraOptionId, and preset-scoped flags, preserving
 * appearance, body, traits (and their trait flags), name, and objective.
 */
export function switchCharacterPresetFlagsOnly(
  profile: CharacterProfile,
  nextPresetId: string,
  presetsCatalog: PresetsDataCatalog,
  traitsCatalog?: TraitsDataCatalog
): CharacterProfile {
  const nextPreset = presetsCatalog.presets.find((p) => p.id === nextPresetId);
  if (!nextPreset) return profile;

  const nextExtra = nextPreset.extraConfig.options[0];
  if (traitsCatalog) {
    return {
      ...profile,
      presetId: nextPreset.id,
      presetExtraOptionId: nextExtra.id,
      flags: buildCharacterFlags(
        nextPreset,
        nextExtra.id,
        profile.traits,
        traitsCatalog
      ),
    };
  }

  return {
    ...profile,
    presetId: nextPreset.id,
    presetExtraOptionId: nextExtra.id,
    flags: { ...nextPreset.flags, ...nextExtra.flags },
  };
}

/**
 * Updates preset & extra option in the Identidade screen, updating flags and objective.
 */
export function selectCreatorIdentity(
  profile: CharacterProfile,
  nextPresetId: string,
  extraOptionId: string | undefined,
  presetsCatalog: PresetsDataCatalog,
  traitsCatalog: TraitsDataCatalog,
  locale: LocaleId,
  updateObjective = true
): CharacterProfile {
  const preset = presetsCatalog.presets.find((p) => p.id === nextPresetId);
  if (!preset) return profile;

  const extraOpt = resolvePresetExtraOption(preset, extraOptionId);
  return {
    ...profile,
    presetId: preset.id,
    presetExtraOptionId: extraOpt.id,
    flags: buildCharacterFlags(preset, extraOpt.id, profile.traits, traitsCatalog),
    objective: updateObjective ? getLocalizedText(preset.objective, locale) : profile.objective,
  };
}

/**
 * Toggles a predisposition trait and updates active flags dynamically.
 */
export function toggleProfileTraitWithFlags(
  profile: CharacterProfile,
  traitId: string,
  presetsCatalog: PresetsDataCatalog,
  traitsCatalog: TraitsDataCatalog
): CharacterProfile {
  const nextTraits = toggleTraitSelection(profile.traits, traitId, traitsCatalog);
  if (nextTraits === profile.traits) return profile;

  const preset = findPresetOrDefault(presetsCatalog, profile.presetId);
  return {
    ...profile,
    traits: nextTraits,
    flags: buildCharacterFlags(
      preset,
      profile.presetExtraOptionId,
      nextTraits,
      traitsCatalog
    ),
  };
}

export function loadCharacterProfileDraft(
  registry: ContentRegistry,
  locale: LocaleId,
  storage?: Pick<Storage, 'getItem'>
): CharacterProfile {
  const target = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  const legacyBody = loadCharacterBody(target);
  if (!target) {
    return createDefaultCharacterProfile(registry, locale, legacyBody);
  }

  try {
    const serialized = target.getItem(CHARACTER_PROFILE_DRAFT_KEY);
    if (!serialized) {
      return createDefaultCharacterProfile(registry, locale, legacyBody);
    }
    const parsed = JSON.parse(serialized) as Partial<CharacterProfile>;
    return sanitizeCharacterProfile(parsed, registry, locale);
  } catch {
    return createDefaultCharacterProfile(registry, locale, legacyBody);
  }
}

export function saveCharacterProfileDraft(
  profile: CharacterProfile,
  registry: ContentRegistry,
  locale: LocaleId,
  storage?: Pick<Storage, 'setItem'>
): CharacterProfile {
  const clean = sanitizeCharacterProfile(profile, registry, locale);
  saveCharacterBody(clean.body, storage);
  const target = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (target) {
    try {
      target.setItem(CHARACTER_PROFILE_DRAFT_KEY, JSON.stringify(clean));
    } catch {
      // Ignore storage quota errors
    }
  }
  return clean;
}
