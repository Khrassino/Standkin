export type BodyType = 'male' | 'female';

export interface CharacterBodyConfig {
  bodyType: BodyType;
  shoulderSize: number;
  torsoWidth: number;
  torsoLength: number;
  handSize: number;
  headSize: number;
  breastSize: number;
  chestSize: number;
}

export interface ComputedBodyDimensions {
  bodyType: BodyType;
  neckHalf: number;
  shoulderHalf: number;
  shoulderY: number;
  shoulderSquareness: number;
  armpitY: number;
  waistHalf: number;
  torsoLen: number;
  chestSideY: number;
  torsoBottomY: number;
  chestProjection: number;
  breastLobeDepth: number;
  breastSpreadX: number;
  chestContourDepth: number;
  headCenterY: number;
  headHalfW: number;
  headBackLen: number;
  headFrontLen: number;
  jawWidthRatio: number;
  handScale: number;
  handOffsetX: number;
  handOffsetY: number;
  shadowRadiusX: number;
  shadowRadiusY: number;
}

export const CHARACTER_STORAGE_KEY = 'strandkin_character_draft_v1';

export const DEFAULT_CHARACTER_BODY: CharacterBodyConfig = {
  bodyType: 'male',
  shoulderSize: 50,
  torsoWidth: 50,
  torsoLength: 50,
  handSize: 50,
  headSize: 50,
  breastSize: 55,
  chestSize: 55,
};

export function isValidBodyType(value: unknown): value is BodyType {
  return value === 'male' || value === 'female';
}

export function clampBodyStat(value: number, fallback = 50): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function sanitizeCharacterBodyConfig(
  raw: Partial<CharacterBodyConfig> | null | undefined
): CharacterBodyConfig {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_CHARACTER_BODY };
  }

  return {
    bodyType: isValidBodyType(raw.bodyType) ? raw.bodyType : DEFAULT_CHARACTER_BODY.bodyType,
    shoulderSize:
      typeof raw.shoulderSize === 'number'
        ? clampBodyStat(raw.shoulderSize, DEFAULT_CHARACTER_BODY.shoulderSize)
        : DEFAULT_CHARACTER_BODY.shoulderSize,
    torsoWidth:
      typeof raw.torsoWidth === 'number'
        ? clampBodyStat(raw.torsoWidth, DEFAULT_CHARACTER_BODY.torsoWidth)
        : DEFAULT_CHARACTER_BODY.torsoWidth,
    torsoLength:
      typeof raw.torsoLength === 'number'
        ? clampBodyStat(raw.torsoLength, DEFAULT_CHARACTER_BODY.torsoLength)
        : DEFAULT_CHARACTER_BODY.torsoLength,
    handSize:
      typeof raw.handSize === 'number'
        ? clampBodyStat(raw.handSize, DEFAULT_CHARACTER_BODY.handSize)
        : DEFAULT_CHARACTER_BODY.handSize,
    headSize:
      typeof raw.headSize === 'number'
        ? clampBodyStat(raw.headSize, DEFAULT_CHARACTER_BODY.headSize)
        : DEFAULT_CHARACTER_BODY.headSize,
    breastSize:
      typeof raw.breastSize === 'number'
        ? clampBodyStat(raw.breastSize, DEFAULT_CHARACTER_BODY.breastSize)
        : DEFAULT_CHARACTER_BODY.breastSize,
    chestSize:
      typeof raw.chestSize === 'number'
        ? clampBodyStat(raw.chestSize, DEFAULT_CHARACTER_BODY.chestSize)
        : DEFAULT_CHARACTER_BODY.chestSize,
  };
}

export function loadCharacterBody(
  storage?: Pick<Storage, 'getItem'>
): CharacterBodyConfig {
  const target =
    storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (!target) return { ...DEFAULT_CHARACTER_BODY };

  try {
    const serialized = target.getItem(CHARACTER_STORAGE_KEY);
    if (!serialized) return { ...DEFAULT_CHARACTER_BODY };
    const parsed = JSON.parse(serialized) as Partial<CharacterBodyConfig>;
    return sanitizeCharacterBodyConfig(parsed);
  } catch {
    return { ...DEFAULT_CHARACTER_BODY };
  }
}

export function saveCharacterBody(
  config: CharacterBodyConfig,
  storage?: Pick<Storage, 'setItem'>
): CharacterBodyConfig {
  const clean = sanitizeCharacterBodyConfig(config);
  const target =
    storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (target) {
    try {
      target.setItem(CHARACTER_STORAGE_KEY, JSON.stringify(clean));
    } catch {
      // Ignore storage quota or private-mode errors cleanly
    }
  }
  return clean;
}

/**
 * Maps a 0..100 slider smoothly onto [minScale, maxScale] centered at 50 -> 1.0.
 */
function mapStatScale(stat: number, minScale: number, maxScale: number): number {
  const normalized = clampBodyStat(stat) / 100;
  if (normalized <= 0.5) {
    const t = normalized / 0.5;
    return minScale + (1 - minScale) * t;
  }
  const t = (normalized - 0.5) / 0.5;
  return 1 + (maxScale - 1) * t;
}

/**
 * Computes anatomical top-down dimensions for both male and female body bases
 * in local character space (facing +Y downward).
 */
export function computeBodyDimensions(
  config: CharacterBodyConfig
): ComputedBodyDimensions {
  const isFemale = config.bodyType === 'female';

  const shoulderScale = mapStatScale(config.shoulderSize, 0.78, 1.24);
  const torsoWidthScale = mapStatScale(config.torsoWidth, 0.78, 1.24);
  const torsoLenScale = mapStatScale(config.torsoLength, 0.78, 1.26);
  const handScaleMult = mapStatScale(config.handSize, 0.72, 1.34);
  const headScaleMult = mapStatScale(config.headSize, 0.78, 1.24);

  const breastRatio = clampBodyStat(config.breastSize, 55) / 100;
  const chestRatio = clampBodyStat(config.chestSize, 55) / 100;

  const baseNeckHalf = isFemale ? 17 : 21;
  const baseShoulderHalf = isFemale ? 56 : 64;
  const baseWaistHalf = isFemale ? 34 : 40;
  const baseTorsoLen = isFemale ? 42 : 44;

  const waistHalf = baseWaistHalf * torsoWidthScale;
  // Ensure shoulders always stay clearly wider than ribcage waist
  const rawShoulderHalf = baseShoulderHalf * shoulderScale;
  const shoulderHalf = Math.max(rawShoulderHalf, waistHalf + (isFemale ? 14 : 16));

  const torsoLen = baseTorsoLen * torsoLenScale;
  const shoulderY = isFemale ? -torsoLen * 0.04 : -torsoLen * 0.08;
  const armpitY = torsoLen * (isFemale ? 0.32 : 0.30);
  const chestSideY = torsoLen * 0.58;
  const torsoBottomY = torsoLen * 0.88;

  // Breast / Chest projection
  const breastLobeDepth = isFemale ? 2.5 + breastRatio * 10.5 : 0;
  const breastSpreadX = isFemale ? waistHalf * (0.48 + breastRatio * 0.06) : 0;

  const chestContourDepth = isFemale ? 0 : 2.0 + chestRatio * 8.0;
  const chestProjection = isFemale
    ? breastLobeDepth * 0.65
    : 2.5 + chestRatio * 8.5;

  // Elongated top-down cranium (narrower chin/jaw for female, fuller jaw for male)
  const headHalfW = (isFemale ? 25.5 : 28.0) * headScaleMult;
  const headBackLen = (isFemale ? 33.5 : 34.5) * headScaleMult;
  const headFrontLen = (isFemale ? 32.5 : 33.5) * headScaleMult;
  const jawWidthRatio = isFemale ? 0.72 : 0.86;
  const headCenterY = -torsoLen * 0.36;

  // Floating hands positioned cleanly outside lower chest / slightly inside outer shoulder line
  const handScale = (isFemale ? 0.86 : 1.0) * handScaleMult;
  const minSafeHandX = waistHalf + 15 * handScale + 6;
  const desiredHandX = shoulderHalf * 0.88 + (isFemale ? 2 : 3);
  const handOffsetX = Math.max(desiredHandX, minSafeHandX);
  const handOffsetY =
    torsoBottomY * 0.76 + (isFemale ? breastLobeDepth * 0.35 : chestProjection * 0.32);

  const shadowRadiusX = Math.max(shoulderHalf, handOffsetX + 12 * handScale) * 0.96;
  const shadowRadiusY = (torsoLen + headBackLen + chestProjection) * 0.64;

  return {
    bodyType: config.bodyType,
    neckHalf: baseNeckHalf * (0.75 + 0.25 * torsoWidthScale),
    shoulderHalf,
    shoulderY,
    shoulderSquareness: isFemale ? 0.34 : 0.76,
    armpitY,
    waistHalf,
    torsoLen,
    chestSideY,
    torsoBottomY,
    chestProjection,
    breastLobeDepth,
    breastSpreadX,
    chestContourDepth,
    headCenterY,
    headHalfW,
    headBackLen,
    headFrontLen,
    jawWidthRatio,
    handScale,
    handOffsetX,
    handOffsetY,
    shadowRadiusX,
    shadowRadiusY,
  };
}

export function normalizeAngle(angle: number): number {
  let a = angle;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export function lerpAngle(current: number, target: number, t: number): number {
  const diff = normalizeAngle(target - current);
  return normalizeAngle(current + diff * Math.max(0, Math.min(1, t)));
}
