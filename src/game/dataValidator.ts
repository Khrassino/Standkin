import { BodyType, isValidBodyType } from './characterBody';
import {
  isValidPropSpriteId,
  PropLayerKind,
  PropSpriteId,
} from './propSprites';
import { LocaleId } from '../i18n/texts';

export interface LocalizedText {
  'pt-BR': string;
  en: string;
}

export interface SkinToneStop {
  position: number;
  base: string;
  light: string;
  midShadow: string;
  deepShadow: string;
}

export type HairCategoryId = 'none' | 'straight' | 'coily' | 'wavy';
export type HairGrowthStageId = 'shaved' | 'short' | 'medium' | 'long';
export type FacialHairRenderKind =
  | 'none'
  | 'stubble'
  | 'mustache'
  | 'goatee'
  | 'short_beard'
  | 'full_beard';

export interface HairGrowthStageDef {
  id: HairGrowthStageId;
  label: LocalizedText;
}

export interface HairTypeOptionDef {
  id: string;
  number: number;
  label: LocalizedText;
}

export interface HairCategoryDef {
  id: HairCategoryId;
  label: LocalizedText;
  types: HairTypeOptionDef[];
}

export interface HairColorDef {
  id: string;
  hex: string;
  shadowHex: string;
  highlightHex: string;
  label: LocalizedText;
}

export interface FacialHairStyleDef {
  id: string;
  renderKind: FacialHairRenderKind;
  label: LocalizedText;
}

export type AccessorySlotId = 'glasses' | 'hat' | 'scarf' | 'gloves';

export interface AccessoryVariationDef {
  id: string;
  number: number;
  label: LocalizedText;
}

export interface AccessorySlotDef {
  id: AccessorySlotId;
  label: LocalizedText;
  variations: AccessoryVariationDef[];
}

export interface ClothingColorDef {
  id: string;
  hex: string;
  label: LocalizedText;
}

export interface ClothingVariationDef {
  id: string;
  number: number;
  pointCost: number;
  label: LocalizedText;
}

export interface ClothingCategoryDef {
  id: string;
  label: LocalizedText;
  variations: ClothingVariationDef[];
}

export interface AppearanceDataCatalog {
  skinTone: {
    min: number;
    max: number;
    default: number;
    stops: SkinToneStop[];
  };
  hair: {
    defaultCategoryId: HairCategoryId;
    defaultTypeNumber: number;
    defaultColorId: string;
    growthStages: HairGrowthStageDef[];
    categories: HairCategoryDef[];
    colors: HairColorDef[];
  };
  facialHair: {
    availableForBodyTypes: BodyType[];
    defaultStyleId: string;
    styles: FacialHairStyleDef[];
  };
  accessories: {
    defaultEquipped: string[];
    slots: AccessorySlotDef[];
  };
  clothingTypes: {
    defaultCategoryId: string;
    defaultVariationId: string;
    defaultColorId: string;
    clothingSlotEmptyByDefault: true;
    colors: ClothingColorDef[];
    categories: ClothingCategoryDef[];
  };
}

export type TraitCategory = 'positive' | 'negative';

export interface TraitDef {
  id: string;
  category: TraitCategory;
  points: number;
  label: LocalizedText;
  description: LocalizedText;
  opposites: string[];
  flags: Record<string, PresetFlagValue>;
}

export interface TraitsDataCatalog {
  initialPoints: number;
  traits: TraitDef[];
}

export type PresetFlagValue = boolean | number | string;

export interface PresetExtraOptionDef {
  id: string;
  label: LocalizedText;
  flags: Record<string, PresetFlagValue>;
}

export interface PresetExtraConfigDef {
  originLabel: LocalizedText;
  summary: LocalizedText;
  options: PresetExtraOptionDef[];
}

export interface IdentityPresetDef {
  id: string;
  label: LocalizedText;
  story: LocalizedText;
  objective: LocalizedText;
  extraConfig: PresetExtraConfigDef;
  flags: Record<string, PresetFlagValue>;
}

export interface PresetsDataCatalog {
  defaultPresetId: string;
  presets: IdentityPresetDef[];
}

export interface RectObstacleDef {
  id: string;
  kind: 'rect';
  label: LocalizedText;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  stroke: string;
}

export interface CircleObstacleDef {
  id: string;
  kind: 'circle';
  label: LocalizedText;
  x: number;
  y: number;
  radius: number;
  color: string;
  stroke: string;
}

export type ZoneObstacleDef = RectObstacleDef | CircleObstacleDef;

export type TreeVariantId =
  | 'forest_pine'
  | 'olive_pine'
  | 'spruce_teal'
  | 'sage_conifer'
  | 'emerald_pine';

export type TreeSeasonId =
  | 'spring'
  | 'summer'
  | 'autumn'
  | 'winter'
  | 'winter_snow';

export interface ZoneTreeDef {
  id: string;
  variant: TreeVariantId;
  x: number;
  y: number;
  trunkRadius: number;
  canopyRadius: number;
  seed: number;
  rotation: number;
  winterBare: boolean;
}

export interface ZonePropDef {
  id: string;
  sprite: PropSpriteId;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  layer: PropLayerKind;
  seasonSprites?: Partial<Record<TreeSeasonId, PropSpriteId>>;
}

export interface ZoneSeasonGroundPaletteDef {
  base: string;
  accent: string;
  moss: string;
  soil: string;
  litter: string;
  snow: string;
}

/**
 * Optional procedural layer for a zone. Authored trees/props/obstacles remain
 * valid and are merged on top of the generated chunks; generated content only
 * appears outside `authoredRadius` around the spawn.
 */
export interface ZoneGeneratorDef {
  seed: number;
  chunkSize: number;
  tileSize: number;
  clearingRadius: number;
  authoredRadius: number;
  treesPerChunk: number;
  propsPerChunk: number;
  seasonPalettes: Record<TreeSeasonId, ZoneSeasonGroundPaletteDef>;
  snowCover: Partial<Record<TreeSeasonId, number>>;
}

export interface ZoneDef {
  id: string;
  name: LocalizedText;
  width: number;
  height: number;
  defaultSeason: TreeSeasonId;
  spawn: {
    x: number;
    y: number;
    facingAngle: number;
  };
  playerMoveSpeed: number;
  playerCollisionRadius: number;
  palette: {
    ground: string;
    groundAccent: string;
    grid: string;
    border: string;
  };
  obstacles: ZoneObstacleDef[];
  trees: ZoneTreeDef[];
  props: ZonePropDef[];
  generator?: ZoneGeneratorDef;
}

export interface ZonesDataCatalog {
  defaultZoneId: string;
  zones: ZoneDef[];
}

export interface ContentRegistry {
  appearance: AppearanceDataCatalog;
  traits: TraitsDataCatalog;
  presets: PresetsDataCatalog;
  zones: ZonesDataCatalog;
}

export interface ContentValidationErrorPayload {
  file: string;
  field: string;
  message: string;
}

export class ContentValidationError extends Error {
  readonly file: string;
  readonly field: string;

  constructor(file: string, field: string, message: string) {
    super(`[${file}] ${field}: ${message}`);
    this.name = 'ContentValidationError';
    this.file = file;
    this.field = field;
  }

  toPayload(): ContentValidationErrorPayload {
    return {
      file: this.file,
      field: this.field,
      message: this.message,
    };
  }
}

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;
const HAIR_CATEGORY_IDS: readonly HairCategoryId[] = [
  'none',
  'straight',
  'coily',
  'wavy',
];
const HAIR_GROWTH_STAGE_IDS: readonly HairGrowthStageId[] = [
  'shaved',
  'short',
  'medium',
  'long',
];
const FACIAL_HAIR_RENDER_KINDS: readonly FacialHairRenderKind[] = [
  'none',
  'stubble',
  'mustache',
  'goatee',
  'short_beard',
  'full_beard',
];
const ACCESSORY_SLOT_IDS: readonly AccessorySlotId[] = [
  'glasses',
  'hat',
  'scarf',
  'gloves',
];
const TREE_VARIANT_IDS: readonly TreeVariantId[] = [
  'forest_pine',
  'olive_pine',
  'spruce_teal',
  'sage_conifer',
  'emerald_pine',
];
const TREE_SEASON_IDS: readonly TreeSeasonId[] = [
  'spring',
  'summer',
  'autumn',
  'winter',
  'winter_snow',
];

export function isTreeSeasonId(value: unknown): value is TreeSeasonId {
  return typeof value === 'string' && (TREE_SEASON_IDS as readonly string[]).includes(value);
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function assertObject(file: string, field: string, value: unknown): Record<string, unknown> {
  if (!isPlainObject(value)) {
    throw new ContentValidationError(file, field, 'Expected a JSON object.');
  }
  return value;
}

function assertNonEmptyString(file: string, field: string, value: unknown): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new ContentValidationError(file, field, 'Expected a non-empty string.');
  }
  return value;
}

function assertHexColor(file: string, field: string, value: unknown): string {
  const str = assertNonEmptyString(file, field, value);
  if (!HEX_COLOR_RE.test(str)) {
    throw new ContentValidationError(file, field, 'Expected a 6-digit hex color (#RRGGBB).');
  }
  return str;
}

function assertFiniteNumber(file: string, field: string, value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new ContentValidationError(file, field, 'Expected a finite number.');
  }
  return value;
}

function assertNonEmptyArray(file: string, field: string, value: unknown): unknown[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new ContentValidationError(file, field, 'Expected a non-empty array.');
  }
  return value;
}

function assertLocalizedText(file: string, field: string, value: unknown): LocalizedText {
  const obj = assertObject(file, field, value);
  return {
    'pt-BR': assertNonEmptyString(file, `${field}.pt-BR`, obj['pt-BR']),
    en: assertNonEmptyString(file, `${field}.en`, obj.en),
  };
}

export function getLocalizedText(text: LocalizedText, locale: LocaleId): string {
  return text[locale] || text['pt-BR'];
}

export function parseJsonSafe(file: string, rawText: string): unknown {
  try {
    return JSON.parse(rawText);
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'Syntax error';
    throw new ContentValidationError(file, '(root)', `Invalid JSON syntax: ${detail}`);
  }
}

export function validateAppearanceCatalog(
  raw: unknown,
  file = 'data/appearance.json'
): AppearanceDataCatalog {
  const root = assertObject(file, '(root)', raw);

  // 1. skinTone
  const skinToneRaw = assertObject(file, 'skinTone', root.skinTone);
  const skinMin = assertFiniteNumber(file, 'skinTone.min', skinToneRaw.min);
  const skinMax = assertFiniteNumber(file, 'skinTone.max', skinToneRaw.max);
  if (skinMax <= skinMin) {
    throw new ContentValidationError(file, 'skinTone.max', 'Must be greater than skinTone.min.');
  }
  const skinDefault = assertFiniteNumber(file, 'skinTone.default', skinToneRaw.default);
  if (skinDefault < skinMin || skinDefault > skinMax) {
    throw new ContentValidationError(
      file,
      'skinTone.default',
      `Must be between ${skinMin} and ${skinMax}.`
    );
  }
  const stopsRaw = assertNonEmptyArray(file, 'skinTone.stops', skinToneRaw.stops);
  if (stopsRaw.length < 2) {
    throw new ContentValidationError(
      file,
      'skinTone.stops',
      'Must contain at least 2 color stops for a continuous scale.'
    );
  }
  const stops: SkinToneStop[] = stopsRaw.map((entry, idx) => {
    const s = assertObject(file, `skinTone.stops[${idx}]`, entry);
    const position = assertFiniteNumber(file, `skinTone.stops[${idx}].position`, s.position);
    if (position < skinMin || position > skinMax) {
      throw new ContentValidationError(
        file,
        `skinTone.stops[${idx}].position`,
        `Position must be within [${skinMin}, ${skinMax}].`
      );
    }
    if (idx > 0) {
      const prevPos = (stopsRaw[idx - 1] as { position: number }).position;
      if (position <= prevPos) {
        throw new ContentValidationError(
          file,
          `skinTone.stops[${idx}].position`,
          'Color stops must be sorted in strictly ascending order.'
        );
      }
    }
    return {
      position,
      base: assertHexColor(file, `skinTone.stops[${idx}].base`, s.base),
      light: assertHexColor(file, `skinTone.stops[${idx}].light`, s.light),
      midShadow: assertHexColor(file, `skinTone.stops[${idx}].midShadow`, s.midShadow),
      deepShadow: assertHexColor(file, `skinTone.stops[${idx}].deepShadow`, s.deepShadow),
    };
  });

  // 2. hair
  const hairRaw = assertObject(file, 'hair', root.hair);
  const hairDefaultCategoryId = assertNonEmptyString(
    file,
    'hair.defaultCategoryId',
    hairRaw.defaultCategoryId
  ) as HairCategoryId;
  const hairDefaultTypeNumber = assertFiniteNumber(
    file,
    'hair.defaultTypeNumber',
    hairRaw.defaultTypeNumber
  );
  if (!Number.isInteger(hairDefaultTypeNumber) || hairDefaultTypeNumber < 1 || hairDefaultTypeNumber > 8) {
    throw new ContentValidationError(
      file,
      'hair.defaultTypeNumber',
      'Must be an integer between 1 and 8.'
    );
  }
  const hairDefaultColorId = assertNonEmptyString(
    file,
    'hair.defaultColorId',
    hairRaw.defaultColorId
  );

  const stagesRaw = assertNonEmptyArray(file, 'hair.growthStages', hairRaw.growthStages);
  const stageIds = new Set<HairGrowthStageId>();
  const growthStages: HairGrowthStageDef[] = stagesRaw.map((entry, idx) => {
    const obj = assertObject(file, `hair.growthStages[${idx}]`, entry);
    const id = assertNonEmptyString(
      file,
      `hair.growthStages[${idx}].id`,
      obj.id
    ) as HairGrowthStageId;
    if (!HAIR_GROWTH_STAGE_IDS.includes(id)) {
      throw new ContentValidationError(
        file,
        `hair.growthStages[${idx}].id`,
        `Invalid growth stage "${id}".`
      );
    }
    stageIds.add(id);
    return {
      id,
      label: assertLocalizedText(file, `hair.growthStages[${idx}].label`, obj.label),
    };
  });
  for (const requiredStage of HAIR_GROWTH_STAGE_IDS) {
    if (!stageIds.has(requiredStage)) {
      throw new ContentValidationError(
        file,
        'hair.growthStages',
        `Missing growth stage "${requiredStage}".`
      );
    }
  }

  const hairCatsRaw = assertNonEmptyArray(file, 'hair.categories', hairRaw.categories);
  const hairCatIds = new Set<HairCategoryId>();
  const hairCategories: HairCategoryDef[] = hairCatsRaw.map((entry, idx) => {
    const obj = assertObject(file, `hair.categories[${idx}]`, entry);
    const id = assertNonEmptyString(
      file,
      `hair.categories[${idx}].id`,
      obj.id
    ) as HairCategoryId;
    if (!HAIR_CATEGORY_IDS.includes(id)) {
      throw new ContentValidationError(
        file,
        `hair.categories[${idx}].id`,
        `Unsupported hair category "${id}".`
      );
    }
    if (hairCatIds.has(id)) {
      throw new ContentValidationError(
        file,
        `hair.categories[${idx}].id`,
        `Duplicate hair category "${id}".`
      );
    }
    hairCatIds.add(id);

    const typesRaw = assertNonEmptyArray(
      file,
      `hair.categories[${idx}].types`,
      obj.types
    );
    if (typesRaw.length !== 8) {
      throw new ContentValidationError(
        file,
        `hair.categories[${idx}].types`,
        'Each hair category must define exactly 8 hair types (1 to 8).'
      );
    }
    const typeNums = new Set<number>();
    const types: HairTypeOptionDef[] = typesRaw.map((tEntry, tIdx) => {
      const tField = `hair.categories[${idx}].types[${tIdx}]`;
      const tObj = assertObject(file, tField, tEntry);
      const tId = assertNonEmptyString(file, `${tField}.id`, tObj.id);
      const num = assertFiniteNumber(file, `${tField}.number`, tObj.number);
      if (!Number.isInteger(num) || num < 1 || num > 8 || typeNums.has(num)) {
        throw new ContentValidationError(
          file,
          `${tField}.number`,
          'Hair type number must be a unique integer from 1 to 8.'
        );
      }
      typeNums.add(num);
      return {
        id: tId,
        number: num,
        label: assertLocalizedText(file, `${tField}.label`, tObj.label),
      };
    });

    return {
      id,
      label: assertLocalizedText(file, `hair.categories[${idx}].label`, obj.label),
      types,
    };
  });
  for (const requiredCat of HAIR_CATEGORY_IDS) {
    if (!hairCatIds.has(requiredCat)) {
      throw new ContentValidationError(
        file,
        'hair.categories',
        `Missing required hair category "${requiredCat}".`
      );
    }
  }
  if (!hairCatIds.has(hairDefaultCategoryId)) {
    throw new ContentValidationError(
      file,
      'hair.defaultCategoryId',
      `References unknown hair category "${hairDefaultCategoryId}".`
    );
  }

  const hairColorsRaw = assertNonEmptyArray(file, 'hair.colors', hairRaw.colors);
  const hairColorIds = new Set<string>();
  const hairColors: HairColorDef[] = hairColorsRaw.map((entry, idx) => {
    const obj = assertObject(file, `hair.colors[${idx}]`, entry);
    const id = assertNonEmptyString(file, `hair.colors[${idx}].id`, obj.id);
    if (hairColorIds.has(id)) {
      throw new ContentValidationError(file, `hair.colors[${idx}].id`, `Duplicate id "${id}".`);
    }
    hairColorIds.add(id);
    return {
      id,
      hex: assertHexColor(file, `hair.colors[${idx}].hex`, obj.hex),
      shadowHex: assertHexColor(file, `hair.colors[${idx}].shadowHex`, obj.shadowHex),
      highlightHex: assertHexColor(file, `hair.colors[${idx}].highlightHex`, obj.highlightHex),
      label: assertLocalizedText(file, `hair.colors[${idx}].label`, obj.label),
    };
  });
  if (!hairColorIds.has(hairDefaultColorId)) {
    throw new ContentValidationError(
      file,
      'hair.defaultColorId',
      `References unknown hair color "${hairDefaultColorId}".`
    );
  }

  // 3. facialHair
  const facialRaw = assertObject(file, 'facialHair', root.facialHair);
  const availableRaw = assertNonEmptyArray(
    file,
    'facialHair.availableForBodyTypes',
    facialRaw.availableForBodyTypes
  );
  const availableForBodyTypes: BodyType[] = availableRaw.map((bt, idx) => {
    if (!isValidBodyType(bt)) {
      throw new ContentValidationError(
        file,
        `facialHair.availableForBodyTypes[${idx}]`,
        'Expected "male" or "female".'
      );
    }
    return bt;
  });
  if (!availableForBodyTypes.includes('male') || !availableForBodyTypes.includes('female')) {
    throw new ContentValidationError(
      file,
      'facialHair.availableForBodyTypes',
      'Facial hair must be available for both "male" and "female" body models.'
    );
  }
  const facialDefaultStyleId = assertNonEmptyString(
    file,
    'facialHair.defaultStyleId',
    facialRaw.defaultStyleId
  );
  const facialStylesRaw = assertNonEmptyArray(file, 'facialHair.styles', facialRaw.styles);
  const facialStyleIds = new Set<string>();
  const facialStyles: FacialHairStyleDef[] = facialStylesRaw.map((entry, idx) => {
    const obj = assertObject(file, `facialHair.styles[${idx}]`, entry);
    const id = assertNonEmptyString(file, `facialHair.styles[${idx}].id`, obj.id);
    if (facialStyleIds.has(id)) {
      throw new ContentValidationError(
        file,
        `facialHair.styles[${idx}].id`,
        `Duplicate id "${id}".`
      );
    }
    facialStyleIds.add(id);
    const renderKind = assertNonEmptyString(
      file,
      `facialHair.styles[${idx}].renderKind`,
      obj.renderKind
    ) as FacialHairRenderKind;
    if (!FACIAL_HAIR_RENDER_KINDS.includes(renderKind)) {
      throw new ContentValidationError(
        file,
        `facialHair.styles[${idx}].renderKind`,
        `Unsupported facial hair renderKind "${renderKind}".`
      );
    }
    return {
      id,
      renderKind,
      label: assertLocalizedText(file, `facialHair.styles[${idx}].label`, obj.label),
    };
  });
  if (!facialStyleIds.has(facialDefaultStyleId)) {
    throw new ContentValidationError(
      file,
      'facialHair.defaultStyleId',
      `References unknown facial hair style "${facialDefaultStyleId}".`
    );
  }

  // 4. accessories
  const accRaw = assertObject(file, 'accessories', root.accessories);
  if (!Array.isArray(accRaw.defaultEquipped) || accRaw.defaultEquipped.length !== 0) {
    throw new ContentValidationError(
      file,
      'accessories.defaultEquipped',
      'Accessories list must start empty ([]) by default.'
    );
  }
  const slotsRaw = assertNonEmptyArray(file, 'accessories.slots', accRaw.slots);
  const slotIds = new Set<AccessorySlotId>();
  const slots: AccessorySlotDef[] = slotsRaw.map((entry, idx) => {
    const obj = assertObject(file, `accessories.slots[${idx}]`, entry);
    const id = assertNonEmptyString(
      file,
      `accessories.slots[${idx}].id`,
      obj.id
    ) as AccessorySlotId;
    if (!ACCESSORY_SLOT_IDS.includes(id)) {
      throw new ContentValidationError(
        file,
        `accessories.slots[${idx}].id`,
        `Invalid accessory slot "${id}".`
      );
    }
    if (slotIds.has(id)) {
      throw new ContentValidationError(
        file,
        `accessories.slots[${idx}].id`,
        `Duplicate accessory slot "${id}".`
      );
    }
    slotIds.add(id);

    const varsRaw = assertNonEmptyArray(
      file,
      `accessories.slots[${idx}].variations`,
      obj.variations
    );
    if (varsRaw.length !== 8) {
      throw new ContentValidationError(
        file,
        `accessories.slots[${idx}].variations`,
        'Each accessory slot must define exactly 8 variations.'
      );
    }
    const varIds = new Set<string>();
    const variations: AccessoryVariationDef[] = varsRaw.map((vEntry, vIdx) => {
      const vField = `accessories.slots[${idx}].variations[${vIdx}]`;
      const vObj = assertObject(file, vField, vEntry);
      const vId = assertNonEmptyString(file, `${vField}.id`, vObj.id);
      if (varIds.has(vId)) {
        throw new ContentValidationError(file, `${vField}.id`, `Duplicate id "${vId}".`);
      }
      varIds.add(vId);
      const num = assertFiniteNumber(file, `${vField}.number`, vObj.number);
      if (!Number.isInteger(num) || num < 1 || num > 8) {
        throw new ContentValidationError(
          file,
          `${vField}.number`,
          'Variation number must be an integer between 1 and 8.'
        );
      }
      return {
        id: vId,
        number: num,
        label: assertLocalizedText(file, `${vField}.label`, vObj.label),
      };
    });

    return {
      id,
      label: assertLocalizedText(file, `accessories.slots[${idx}].label`, obj.label),
      variations,
    };
  });
  for (const requiredSlot of ACCESSORY_SLOT_IDS) {
    if (!slotIds.has(requiredSlot)) {
      throw new ContentValidationError(
        file,
        'accessories.slots',
        `Missing required accessory slot "${requiredSlot}".`
      );
    }
  }

  // 5. clothingTypes
  const clothRaw = assertObject(file, 'clothingTypes', root.clothingTypes);
  const defaultCategoryId = assertNonEmptyString(
    file,
    'clothingTypes.defaultCategoryId',
    clothRaw.defaultCategoryId
  );
  const defaultVariationId = assertNonEmptyString(
    file,
    'clothingTypes.defaultVariationId',
    clothRaw.defaultVariationId
  );
  const defaultColorId = assertNonEmptyString(
    file,
    'clothingTypes.defaultColorId',
    clothRaw.defaultColorId
  );
  if (clothRaw.clothingSlotEmptyByDefault !== true) {
    throw new ContentValidationError(
      file,
      'clothingTypes.clothingSlotEmptyByDefault',
      'Must be true so the clothing slot exists as empty initially.'
    );
  }

  const clothColorsRaw = assertNonEmptyArray(file, 'clothingTypes.colors', clothRaw.colors);
  const clothColorIds = new Set<string>();
  const clothingColors: ClothingColorDef[] = clothColorsRaw.map((entry, idx) => {
    const obj = assertObject(file, `clothingTypes.colors[${idx}]`, entry);
    const id = assertNonEmptyString(file, `clothingTypes.colors[${idx}].id`, obj.id);
    if (clothColorIds.has(id)) {
      throw new ContentValidationError(
        file,
        `clothingTypes.colors[${idx}].id`,
        `Duplicate clothing color "${id}".`
      );
    }
    clothColorIds.add(id);
    return {
      id,
      hex: assertHexColor(file, `clothingTypes.colors[${idx}].hex`, obj.hex),
      label: assertLocalizedText(file, `clothingTypes.colors[${idx}].label`, obj.label),
    };
  });
  if (!clothColorIds.has(defaultColorId)) {
    throw new ContentValidationError(
      file,
      'clothingTypes.defaultColorId',
      `References unknown clothing color "${defaultColorId}".`
    );
  }

  const catsRaw = assertNonEmptyArray(file, 'clothingTypes.categories', clothRaw.categories);
  const catIds = new Set<string>();
  const allVariationIds = new Set<string>();
  const categories: ClothingCategoryDef[] = catsRaw.map((entry, idx) => {
    const obj = assertObject(file, `clothingTypes.categories[${idx}]`, entry);
    const id = assertNonEmptyString(file, `clothingTypes.categories[${idx}].id`, obj.id);
    if (catIds.has(id)) {
      throw new ContentValidationError(
        file,
        `clothingTypes.categories[${idx}].id`,
        `Duplicate id "${id}".`
      );
    }
    catIds.add(id);

    const varsRaw = assertNonEmptyArray(
      file,
      `clothingTypes.categories[${idx}].variations`,
      obj.variations
    );
    if (varsRaw.length !== 8) {
      throw new ContentValidationError(
        file,
        `clothingTypes.categories[${idx}].variations`,
        'Each clothing category must define exactly 8 variations.'
      );
    }
    const variations: ClothingVariationDef[] = varsRaw.map((vEntry, vIdx) => {
      const vField = `clothingTypes.categories[${idx}].variations[${vIdx}]`;
      const vObj = assertObject(file, vField, vEntry);
      const vId = assertNonEmptyString(file, `${vField}.id`, vObj.id);
      if (allVariationIds.has(vId)) {
        throw new ContentValidationError(file, `${vField}.id`, `Duplicate id "${vId}".`);
      }
      allVariationIds.add(vId);
      const num = assertFiniteNumber(file, `${vField}.number`, vObj.number);
      if (!Number.isInteger(num) || num < 1 || num > 8) {
        throw new ContentValidationError(
          file,
          `${vField}.number`,
          'Variation number must be an integer between 1 and 8.'
        );
      }
      const pointCost = assertFiniteNumber(file, `${vField}.pointCost`, vObj.pointCost);
      if (!Number.isInteger(pointCost) || pointCost > 0) {
        throw new ContentValidationError(
          file,
          `${vField}.pointCost`,
          'Clothing pointCost must be an integer <= 0.'
        );
      }
      return {
        id: vId,
        number: num,
        pointCost,
        label: assertLocalizedText(file, `${vField}.label`, vObj.label),
      };
    });

    return {
      id,
      label: assertLocalizedText(file, `clothingTypes.categories[${idx}].label`, obj.label),
      variations,
    };
  });
  if (!catIds.has(defaultCategoryId)) {
    throw new ContentValidationError(
      file,
      'clothingTypes.defaultCategoryId',
      `References unknown clothing category "${defaultCategoryId}".`
    );
  }
  if (!allVariationIds.has(defaultVariationId)) {
    throw new ContentValidationError(
      file,
      'clothingTypes.defaultVariationId',
      `References unknown clothing variation "${defaultVariationId}".`
    );
  }

  return {
    skinTone: {
      min: skinMin,
      max: skinMax,
      default: skinDefault,
      stops,
    },
    hair: {
      defaultCategoryId: hairDefaultCategoryId,
      defaultTypeNumber: hairDefaultTypeNumber,
      defaultColorId: hairDefaultColorId,
      growthStages,
      categories: hairCategories,
      colors: hairColors,
    },
    facialHair: {
      availableForBodyTypes,
      defaultStyleId: facialDefaultStyleId,
      styles: facialStyles,
    },
    accessories: {
      defaultEquipped: [],
      slots,
    },
    clothingTypes: {
      defaultCategoryId,
      defaultVariationId,
      defaultColorId,
      clothingSlotEmptyByDefault: true,
      colors: clothingColors,
      categories,
    },
  };
}

function validateFlagMap(
  file: string,
  field: string,
  rawFlags: unknown
): Record<string, PresetFlagValue> {
  const flagsObj = assertObject(file, field, rawFlags);
  const flagKeys = Object.keys(flagsObj);
  if (flagKeys.length === 0) {
    throw new ContentValidationError(file, field, 'Must define at least one flag.');
  }
  const cleanFlags: Record<string, PresetFlagValue> = {};
  for (const key of flagKeys) {
    const val = flagsObj[key];
    if (
      typeof val !== 'boolean' &&
      typeof val !== 'string' &&
      (typeof val !== 'number' || !Number.isFinite(val))
    ) {
      throw new ContentValidationError(
        file,
        `${field}.${key}`,
        'Flag value must be a boolean, finite number, or string.'
      );
    }
    cleanFlags[key] = val;
  }
  return cleanFlags;
}

export function validateTraitsCatalog(
  raw: unknown,
  file = 'data/traits.json'
): TraitsDataCatalog {
  const root = assertObject(file, '(root)', raw);
  const initialPoints = assertFiniteNumber(file, 'initialPoints', root.initialPoints);
  if (!Number.isInteger(initialPoints)) {
    throw new ContentValidationError(file, 'initialPoints', 'Must be an integer.');
  }

  const traitsRaw = assertNonEmptyArray(file, 'traits', root.traits);
  const ids = new Set<string>();
  const traits: TraitDef[] = traitsRaw.map((entry, idx) => {
    const obj = assertObject(file, `traits[${idx}]`, entry);
    const id = assertNonEmptyString(file, `traits[${idx}].id`, obj.id);
    if (ids.has(id)) {
      throw new ContentValidationError(file, `traits[${idx}].id`, `Duplicate trait id "${id}".`);
    }
    ids.add(id);

    const category = assertNonEmptyString(file, `traits[${idx}].category`, obj.category);
    if (category !== 'positive' && category !== 'negative') {
      throw new ContentValidationError(
        file,
        `traits[${idx}].category`,
        'Must be "positive" or "negative".'
      );
    }

    const points = assertFiniteNumber(file, `traits[${idx}].points`, obj.points);
    if (!Number.isInteger(points) || points === 0) {
      throw new ContentValidationError(
        file,
        `traits[${idx}].points`,
        'Must be a non-zero integer.'
      );
    }
    if (category === 'positive' && points > 0) {
      throw new ContentValidationError(
        file,
        `traits[${idx}].points`,
        'Positive traits must cost points (negative point value).'
      );
    }
    if (category === 'negative' && points < 0) {
      throw new ContentValidationError(
        file,
        `traits[${idx}].points`,
        'Negative traits must grant points (positive point value).'
      );
    }

    if (!Array.isArray(obj.opposites)) {
      throw new ContentValidationError(
        file,
        `traits[${idx}].opposites`,
        'Expected an array of opposite trait IDs.'
      );
    }
    const opposites = obj.opposites.map((opp, oppIdx) =>
      assertNonEmptyString(file, `traits[${idx}].opposites[${oppIdx}]`, opp)
    );

    const flags = validateFlagMap(file, `traits[${idx}].flags`, obj.flags);

    return {
      id,
      category,
      points,
      label: assertLocalizedText(file, `traits[${idx}].label`, obj.label),
      description: assertLocalizedText(file, `traits[${idx}].description`, obj.description),
      opposites,
      flags,
    };
  });

  // Verify opposite references exist and are symmetric
  const byId = new Map(traits.map((t) => [t.id, t]));
  traits.forEach((trait, idx) => {
    for (const oppId of trait.opposites) {
      if (oppId === trait.id) {
        throw new ContentValidationError(
          file,
          `traits[${idx}].opposites`,
          `Trait "${trait.id}" cannot list itself as an opposite.`
        );
      }
      const target = byId.get(oppId);
      if (!target) {
        throw new ContentValidationError(
          file,
          `traits[${idx}].opposites`,
          `References unknown trait "${oppId}".`
        );
      }
      if (!target.opposites.includes(trait.id)) {
        throw new ContentValidationError(
          file,
          `traits[${idx}].opposites`,
          `Opposite link between "${trait.id}" and "${oppId}" must be symmetric.`
        );
      }
    }
  });

  return {
    initialPoints,
    traits,
  };
}

export function validatePresetsCatalog(
  raw: unknown,
  file = 'data/presets.json'
): PresetsDataCatalog {
  const root = assertObject(file, '(root)', raw);
  const defaultPresetId = assertNonEmptyString(file, 'defaultPresetId', root.defaultPresetId);
  const presetsRaw = assertNonEmptyArray(file, 'presets', root.presets);

  const ids = new Set<string>();
  const presets: IdentityPresetDef[] = presetsRaw.map((entry, idx) => {
    const obj = assertObject(file, `presets[${idx}]`, entry);
    const id = assertNonEmptyString(file, `presets[${idx}].id`, obj.id);
    if (ids.has(id)) {
      throw new ContentValidationError(file, `presets[${idx}].id`, `Duplicate preset id "${id}".`);
    }
    ids.add(id);

    const extraObj = assertObject(file, `presets[${idx}].extraConfig`, obj.extraConfig);
    const originLabel = assertLocalizedText(
      file,
      `presets[${idx}].extraConfig.originLabel`,
      extraObj.originLabel
    );
    const summary = assertLocalizedText(
      file,
      `presets[${idx}].extraConfig.summary`,
      extraObj.summary
    );
    const optionsRaw = assertNonEmptyArray(
      file,
      `presets[${idx}].extraConfig.options`,
      extraObj.options
    );
    const optIds = new Set<string>();
    const options: PresetExtraOptionDef[] = optionsRaw.map((optEntry, optIdx) => {
      const optField = `presets[${idx}].extraConfig.options[${optIdx}]`;
      const optObj = assertObject(file, optField, optEntry);
      const optId = assertNonEmptyString(file, `${optField}.id`, optObj.id);
      if (optIds.has(optId)) {
        throw new ContentValidationError(
          file,
          `${optField}.id`,
          `Duplicate option id "${optId}".`
        );
      }
      optIds.add(optId);
      return {
        id: optId,
        label: assertLocalizedText(file, `${optField}.label`, optObj.label),
        flags: validateFlagMap(file, `${optField}.flags`, optObj.flags),
      };
    });

    const cleanFlags = validateFlagMap(file, `presets[${idx}].flags`, obj.flags);

    return {
      id,
      label: assertLocalizedText(file, `presets[${idx}].label`, obj.label),
      story: assertLocalizedText(file, `presets[${idx}].story`, obj.story),
      objective: assertLocalizedText(file, `presets[${idx}].objective`, obj.objective),
      extraConfig: {
        originLabel,
        summary,
        options,
      },
      flags: cleanFlags,
    };
  });

  if (!ids.has(defaultPresetId)) {
    throw new ContentValidationError(
      file,
      'defaultPresetId',
      `References unknown preset "${defaultPresetId}".`
    );
  }

  return {
    defaultPresetId,
    presets,
  };
}

function parseZoneGenerator(
  file: string,
  baseField: string,
  raw: unknown
): ZoneGeneratorDef {
  const obj = assertObject(file, baseField, raw);
  const seed = assertFiniteNumber(file, `${baseField}.seed`, obj.seed);
  const chunkSize = assertFiniteNumber(file, `${baseField}.chunkSize`, obj.chunkSize);
  const tileSize = assertFiniteNumber(file, `${baseField}.tileSize`, obj.tileSize);

  if (!Number.isInteger(seed)) {
    throw new ContentValidationError(
      file,
      `${baseField}.seed`,
      'seed must be a 32-bit integer.'
    );
  }
  if (!Number.isInteger(chunkSize)) {
    throw new ContentValidationError(
      file,
      `${baseField}.chunkSize`,
      'chunkSize must be an integer number of pixels.'
    );
  }
  if (!Number.isInteger(tileSize)) {
    throw new ContentValidationError(
      file,
      `${baseField}.tileSize`,
      'tileSize must be an integer number of pixels.'
    );
  }

  if (chunkSize < 128 || chunkSize > 4096) {
    throw new ContentValidationError(
      file,
      `${baseField}.chunkSize`,
      'chunkSize must be between 128 and 4096 px.'
    );
  }
  if (tileSize < 8 || tileSize > 256) {
    throw new ContentValidationError(
      file,
      `${baseField}.tileSize`,
      'tileSize must be between 8 and 256 px.'
    );
  }
  if (chunkSize % tileSize !== 0) {
    throw new ContentValidationError(
      file,
      `${baseField}.tileSize`,
      'chunkSize must be an exact multiple of tileSize.'
    );
  }

  const clearingRadius = assertFiniteNumber(
    file,
    `${baseField}.clearingRadius`,
    obj.clearingRadius
  );
  const authoredRadius = assertFiniteNumber(
    file,
    `${baseField}.authoredRadius`,
    obj.authoredRadius
  );
  if (clearingRadius < 0) {
    throw new ContentValidationError(
      file,
      `${baseField}.clearingRadius`,
      'clearingRadius must be >= 0.'
    );
  }
  if (authoredRadius < clearingRadius) {
    throw new ContentValidationError(
      file,
      `${baseField}.authoredRadius`,
      'authoredRadius must be >= clearingRadius.'
    );
  }

  const treesPerChunk = assertFiniteNumber(
    file,
    `${baseField}.treesPerChunk`,
    obj.treesPerChunk
  );
  const propsPerChunk = assertFiniteNumber(
    file,
    `${baseField}.propsPerChunk`,
    obj.propsPerChunk
  );
  if (!Number.isInteger(treesPerChunk) || treesPerChunk < 0 || treesPerChunk > 200) {
    throw new ContentValidationError(
      file,
      `${baseField}.treesPerChunk`,
      'treesPerChunk must be an integer between 0 and 200.'
    );
  }
  if (!Number.isInteger(propsPerChunk) || propsPerChunk < 0 || propsPerChunk > 500) {
    throw new ContentValidationError(
      file,
      `${baseField}.propsPerChunk`,
      'propsPerChunk must be an integer between 0 and 500.'
    );
  }

  const palettesRaw = assertObject(
    file,
    `${baseField}.seasonPalettes`,
    obj.seasonPalettes
  );
  const seasonPalettes = {} as Record<TreeSeasonId, ZoneSeasonGroundPaletteDef>;
  for (const season of TREE_SEASON_IDS) {
    const paletteField = `${baseField}.seasonPalettes.${season}`;
    const paletteRaw = assertObject(file, paletteField, palettesRaw[season]);
    seasonPalettes[season] = {
      base: assertHexColor(file, `${paletteField}.base`, paletteRaw.base),
      accent: assertHexColor(file, `${paletteField}.accent`, paletteRaw.accent),
      moss: assertHexColor(file, `${paletteField}.moss`, paletteRaw.moss),
      soil: assertHexColor(file, `${paletteField}.soil`, paletteRaw.soil),
      litter: assertHexColor(file, `${paletteField}.litter`, paletteRaw.litter),
      snow: assertHexColor(file, `${paletteField}.snow`, paletteRaw.snow),
    };
  }

  const snowCover: Partial<Record<TreeSeasonId, number>> = {};
  if (obj.snowCover !== undefined) {
    const snowRaw = assertObject(file, `${baseField}.snowCover`, obj.snowCover);
    for (const [seasonKey, snowValue] of Object.entries(snowRaw)) {
      if (!TREE_SEASON_IDS.includes(seasonKey as TreeSeasonId)) {
        throw new ContentValidationError(
          file,
          `${baseField}.snowCover.${seasonKey}`,
          `Unsupported season key "${seasonKey}".`
        );
      }
      const cover = assertFiniteNumber(
        file,
        `${baseField}.snowCover.${seasonKey}`,
        snowValue
      );
      if (cover < 0 || cover > 1) {
        throw new ContentValidationError(
          file,
          `${baseField}.snowCover.${seasonKey}`,
          'Snow cover must be between 0 and 1.'
        );
      }
      snowCover[seasonKey as TreeSeasonId] = cover;
    }
  }

  return {
    seed,
    chunkSize,
    tileSize,
    clearingRadius,
    authoredRadius,
    treesPerChunk,
    propsPerChunk,
    seasonPalettes,
    snowCover,
  };
}

export function validateZonesCatalog(
  raw: unknown,
  file = 'data/zones.json'
): ZonesDataCatalog {
  const root = assertObject(file, '(root)', raw);
  const defaultZoneId = assertNonEmptyString(file, 'defaultZoneId', root.defaultZoneId);
  const zonesRaw = assertNonEmptyArray(file, 'zones', root.zones);

  const zoneIds = new Set<string>();
  const zones: ZoneDef[] = zonesRaw.map((entry, idx) => {
    const obj = assertObject(file, `zones[${idx}]`, entry);
    const id = assertNonEmptyString(file, `zones[${idx}].id`, obj.id);
    if (zoneIds.has(id)) {
      throw new ContentValidationError(file, `zones[${idx}].id`, `Duplicate zone id "${id}".`);
    }
    zoneIds.add(id);

    const width = assertFiniteNumber(file, `zones[${idx}].width`, obj.width);
    const height = assertFiniteNumber(file, `zones[${idx}].height`, obj.height);
    if (width < 400 || height < 400) {
      throw new ContentValidationError(
        file,
        `zones[${idx}].width`,
        'Zone dimensions must be at least 400x400.'
      );
    }

    const defaultSeason = (
      obj.defaultSeason === undefined ? 'summer' : obj.defaultSeason
    ) as TreeSeasonId;
    if (typeof defaultSeason !== 'string' || !TREE_SEASON_IDS.includes(defaultSeason)) {
      throw new ContentValidationError(
        file,
        `zones[${idx}].defaultSeason`,
        `Unsupported season "${String(obj.defaultSeason)}".`
      );
    }

    const spawnRaw = assertObject(file, `zones[${idx}].spawn`, obj.spawn);
    const spawnX = assertFiniteNumber(file, `zones[${idx}].spawn.x`, spawnRaw.x);
    const spawnY = assertFiniteNumber(file, `zones[${idx}].spawn.y`, spawnRaw.y);
    const facingAngle = assertFiniteNumber(
      file,
      `zones[${idx}].spawn.facingAngle`,
      spawnRaw.facingAngle
    );
    if (spawnX < 0 || spawnX > width) {
      throw new ContentValidationError(
        file,
        `zones[${idx}].spawn.x`,
        `Spawn x (${spawnX}) must be within [0, ${width}].`
      );
    }
    if (spawnY < 0 || spawnY > height) {
      throw new ContentValidationError(
        file,
        `zones[${idx}].spawn.y`,
        `Spawn y (${spawnY}) must be within [0, ${height}].`
      );
    }

    const playerMoveSpeed = assertFiniteNumber(
      file,
      `zones[${idx}].playerMoveSpeed`,
      obj.playerMoveSpeed
    );
    if (playerMoveSpeed <= 0) {
      throw new ContentValidationError(
        file,
        `zones[${idx}].playerMoveSpeed`,
        'Must be greater than 0.'
      );
    }
    const playerCollisionRadius = assertFiniteNumber(
      file,
      `zones[${idx}].playerCollisionRadius`,
      obj.playerCollisionRadius
    );
    if (playerCollisionRadius <= 4) {
      throw new ContentValidationError(
        file,
        `zones[${idx}].playerCollisionRadius`,
        'Must be greater than 4.'
      );
    }

    const paletteRaw = assertObject(file, `zones[${idx}].palette`, obj.palette);
    const palette = {
      ground: assertHexColor(file, `zones[${idx}].palette.ground`, paletteRaw.ground),
      groundAccent: assertHexColor(
        file,
        `zones[${idx}].palette.groundAccent`,
        paletteRaw.groundAccent
      ),
      grid: assertHexColor(file, `zones[${idx}].palette.grid`, paletteRaw.grid),
      border: assertHexColor(file, `zones[${idx}].palette.border`, paletteRaw.border),
    };

    if (!Array.isArray(obj.obstacles)) {
      throw new ContentValidationError(
        file,
        `zones[${idx}].obstacles`,
        'Expected an array of obstacles.'
      );
    }

    const obstacleIds = new Set<string>();
    const obstacles: ZoneObstacleDef[] = obj.obstacles.map((obsEntry, obsIdx) => {
      const obsField = `zones[${idx}].obstacles[${obsIdx}]`;
      const obs = assertObject(file, obsField, obsEntry);
      const obsId = assertNonEmptyString(file, `${obsField}.id`, obs.id);
      if (obstacleIds.has(obsId)) {
        throw new ContentValidationError(file, `${obsField}.id`, `Duplicate obstacle id "${obsId}".`);
      }
      obstacleIds.add(obsId);

      const kind = assertNonEmptyString(file, `${obsField}.kind`, obs.kind);
      const label = assertLocalizedText(file, `${obsField}.label`, obs.label);
      const x = assertFiniteNumber(file, `${obsField}.x`, obs.x);
      const y = assertFiniteNumber(file, `${obsField}.y`, obs.y);
      const color = assertHexColor(file, `${obsField}.color`, obs.color);
      const stroke = assertHexColor(file, `${obsField}.stroke`, obs.stroke);

      if (kind === 'rect') {
        const oWidth = assertFiniteNumber(file, `${obsField}.width`, obs.width);
        const oHeight = assertFiniteNumber(file, `${obsField}.height`, obs.height);
        if (oWidth <= 0 || oHeight <= 0) {
          throw new ContentValidationError(
            file,
            `${obsField}.width`,
            'Obstacle width and height must be positive.'
          );
        }
        return {
          id: obsId,
          kind: 'rect',
          label,
          x,
          y,
          width: oWidth,
          height: oHeight,
          color,
          stroke,
        };
      }

      if (kind === 'circle') {
        const radius = assertFiniteNumber(file, `${obsField}.radius`, obs.radius);
        if (radius <= 0) {
          throw new ContentValidationError(
            file,
            `${obsField}.radius`,
            'Obstacle radius must be positive.'
          );
        }
        return {
          id: obsId,
          kind: 'circle',
          label,
          x,
          y,
          radius,
          color,
          stroke,
        };
      }

      throw new ContentValidationError(
        file,
        `${obsField}.kind`,
        `Unsupported obstacle kind "${kind}". Expected "rect" or "circle".`
      );
    });

    const treesRaw = Array.isArray(obj.trees) ? obj.trees : [];
    const treeIds = new Set<string>();
    const trees: ZoneTreeDef[] = treesRaw.map((tEntry, tIdx) => {
      const tField = `zones[${idx}].trees[${tIdx}]`;
      const tObj = assertObject(file, tField, tEntry);
      const tId = assertNonEmptyString(file, `${tField}.id`, tObj.id);
      if (treeIds.has(tId)) {
        throw new ContentValidationError(file, `${tField}.id`, `Duplicate tree id "${tId}".`);
      }
      treeIds.add(tId);

      const variant = assertNonEmptyString(
        file,
        `${tField}.variant`,
        tObj.variant
      ) as TreeVariantId;
      if (!TREE_VARIANT_IDS.includes(variant)) {
        throw new ContentValidationError(
          file,
          `${tField}.variant`,
          `Unsupported tree variant "${variant}".`
        );
      }

      const x = assertFiniteNumber(file, `${tField}.x`, tObj.x);
      const y = assertFiniteNumber(file, `${tField}.y`, tObj.y);
      const trunkRadius = assertFiniteNumber(file, `${tField}.trunkRadius`, tObj.trunkRadius);
      const canopyRadius = assertFiniteNumber(file, `${tField}.canopyRadius`, tObj.canopyRadius);
      if (trunkRadius <= 4) {
        throw new ContentValidationError(
          file,
          `${tField}.trunkRadius`,
          'Tree trunkRadius must be greater than 4.'
        );
      }
      if (canopyRadius < trunkRadius) {
        throw new ContentValidationError(
          file,
          `${tField}.canopyRadius`,
          'Tree canopyRadius must be >= trunkRadius.'
        );
      }
      const seed = assertFiniteNumber(file, `${tField}.seed`, tObj.seed);
      const rotation = assertFiniteNumber(file, `${tField}.rotation`, tObj.rotation);
      if (tObj.winterBare !== undefined && typeof tObj.winterBare !== 'boolean') {
        throw new ContentValidationError(
          file,
          `${tField}.winterBare`,
          'Tree winterBare must be a boolean.'
        );
      }
      const winterBare = tObj.winterBare === true;

      return {
        id: tId,
        variant,
        x,
        y,
        trunkRadius,
        canopyRadius,
        seed,
        rotation,
        winterBare,
      };
    });

    if (obj.props !== undefined && !Array.isArray(obj.props)) {
      throw new ContentValidationError(
        file,
        `zones[${idx}].props`,
        'Expected an array of decorative props.'
      );
    }
    const propsRaw = Array.isArray(obj.props) ? obj.props : [];
    const propIds = new Set<string>();
    const props: ZonePropDef[] = propsRaw.map((pEntry, pIdx) => {
      const pField = `zones[${idx}].props[${pIdx}]`;
      const pObj = assertObject(file, pField, pEntry);
      const pId = assertNonEmptyString(file, `${pField}.id`, pObj.id);
      if (propIds.has(pId)) {
        throw new ContentValidationError(file, `${pField}.id`, `Duplicate prop id "${pId}".`);
      }
      propIds.add(pId);

      const sprite = assertNonEmptyString(file, `${pField}.sprite`, pObj.sprite);
      if (!isValidPropSpriteId(sprite)) {
        throw new ContentValidationError(
          file,
          `${pField}.sprite`,
          `Unsupported prop sprite "${sprite}".`
        );
      }

      const x = assertFiniteNumber(file, `${pField}.x`, pObj.x);
      const y = assertFiniteNumber(file, `${pField}.y`, pObj.y);
      const scale = assertFiniteNumber(file, `${pField}.scale`, pObj.scale);
      if (scale <= 0) {
        throw new ContentValidationError(
          file,
          `${pField}.scale`,
          'Prop scale must be greater than 0.'
        );
      }
      const rotation = assertFiniteNumber(file, `${pField}.rotation`, pObj.rotation);
      const layer = assertNonEmptyString(file, `${pField}.layer`, pObj.layer);
      if (layer !== 'ground' && layer !== 'mid') {
        throw new ContentValidationError(
          file,
          `${pField}.layer`,
          `Unsupported prop layer "${layer}". Expected "ground" or "mid".`
        );
      }

      let seasonSprites: Partial<Record<TreeSeasonId, PropSpriteId>> | undefined;
      if (pObj.seasonSprites !== undefined) {
        const sObj = assertObject(file, `${pField}.seasonSprites`, pObj.seasonSprites);
        const mapped: Partial<Record<TreeSeasonId, PropSpriteId>> = {};
        for (const [sKey, sVal] of Object.entries(sObj)) {
          if (!TREE_SEASON_IDS.includes(sKey as TreeSeasonId)) {
            throw new ContentValidationError(
              file,
              `${pField}.seasonSprites.${sKey}`,
              `Unsupported season key "${sKey}".`
            );
          }
          const sSprite = assertNonEmptyString(
            file,
            `${pField}.seasonSprites.${sKey}`,
            sVal
          );
          if (!isValidPropSpriteId(sSprite)) {
            throw new ContentValidationError(
              file,
              `${pField}.seasonSprites.${sKey}`,
              `Unsupported prop sprite "${sSprite}".`
            );
          }
          mapped[sKey as TreeSeasonId] = sSprite;
        }
        seasonSprites = mapped;
      }

      return {
        id: pId,
        sprite,
        x,
        y,
        scale,
        rotation,
        layer,
        ...(seasonSprites ? { seasonSprites } : {}),
      };
    });

    const generator =
      obj.generator === undefined
        ? undefined
        : parseZoneGenerator(file, `zones[${idx}].generator`, obj.generator);

    return {
      id,
      name: assertLocalizedText(file, `zones[${idx}].name`, obj.name),
      width,
      height,
      defaultSeason,
      spawn: { x: spawnX, y: spawnY, facingAngle },
      playerMoveSpeed,
      playerCollisionRadius,
      palette,
      obstacles,
      trees,
      props,
      ...(generator ? { generator } : {}),
    };
  });

  if (!zoneIds.has(defaultZoneId)) {
    throw new ContentValidationError(
      file,
      'defaultZoneId',
      `References unknown zone "${defaultZoneId}".`
    );
  }

  return {
    defaultZoneId,
    zones,
  };
}
