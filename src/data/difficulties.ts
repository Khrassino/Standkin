export type DifficultyId = 'normal' | 'punitivo' | 'severo';

export type DeathRuleId = 'last_save' | 'respawn_shelter' | 'successor' | 'permanent';
export type ItemsOnDeathRuleId = 'keep' | 'lose_part' | 'drop_on_body';
export type SavingRuleId = 'free' | 'shelters' | 'on_sleep' | 'auto_single';

export interface AdditionalRulesState {
  death: DeathRuleId;
  itemsOnDeath: ItemsOnDeathRuleId;
  saving: SavingRuleId;
}

export interface DifficultyDataPreset {
  id: DifficultyId;
  progressionStage: 1 | 2 | 3;
  supplyScarcityPercent: number;
  lootMultiplier: number;
  threatAggressionMultiplier: number;
  woundsAndInfection: {
    progressionSpeedMultiplier: number;
    lethalityMultiplier: number;
    requiresSpecificTreatment: true;
  };
  sanity: {
    systemImplemented: false;
    decayRateMultiplier: number;
    recoveryRateMultiplier: number;
  };
  events: {
    preparationTimeSeconds: number;
  };
  defaultRules: AdditionalRulesState;
}

export const DIFFICULTY_DATA: readonly DifficultyDataPreset[] = [
  {
    id: 'normal',
    progressionStage: 1,
    supplyScarcityPercent: 80,
    lootMultiplier: 0.8,
    threatAggressionMultiplier: 1.0,
    woundsAndInfection: {
      progressionSpeedMultiplier: 1.0,
      lethalityMultiplier: 1.0,
      requiresSpecificTreatment: true,
    },
    sanity: {
      systemImplemented: false,
      decayRateMultiplier: 1.0,
      recoveryRateMultiplier: 1.2,
    },
    events: {
      preparationTimeSeconds: 180,
    },
    defaultRules: {
      death: 'last_save',
      itemsOnDeath: 'keep',
      saving: 'shelters',
    },
  },
  {
    id: 'punitivo',
    progressionStage: 2,
    supplyScarcityPercent: 50,
    lootMultiplier: 0.5,
    threatAggressionMultiplier: 1.4,
    woundsAndInfection: {
      progressionSpeedMultiplier: 1.5,
      lethalityMultiplier: 1.5,
      requiresSpecificTreatment: true,
    },
    sanity: {
      systemImplemented: false,
      decayRateMultiplier: 1.5,
      recoveryRateMultiplier: 0.85,
    },
    events: {
      preparationTimeSeconds: 75,
    },
    defaultRules: {
      death: 'successor',
      itemsOnDeath: 'drop_on_body',
      saving: 'on_sleep',
    },
  },
  {
    id: 'severo',
    progressionStage: 3,
    supplyScarcityPercent: 30,
    lootMultiplier: 0.3,
    threatAggressionMultiplier: 1.8,
    woundsAndInfection: {
      progressionSpeedMultiplier: 2.0,
      lethalityMultiplier: 2.0,
      requiresSpecificTreatment: true,
    },
    sanity: {
      systemImplemented: false,
      decayRateMultiplier: 2.0,
      recoveryRateMultiplier: 0.45,
    },
    events: {
      preparationTimeSeconds: 25,
    },
    defaultRules: {
      death: 'permanent',
      itemsOnDeath: 'drop_on_body',
      saving: 'auto_single',
    },
  },
] as const;

export function getDifficultyData(id: DifficultyId): DifficultyDataPreset {
  return DIFFICULTY_DATA.find((item) => item.id === id) ?? DIFFICULTY_DATA[0];
}

export function isValidDifficultyId(value: unknown): value is DifficultyId {
  return value === 'normal' || value === 'punitivo' || value === 'severo';
}
