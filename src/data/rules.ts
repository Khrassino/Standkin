import {
  AdditionalRulesState,
  DeathRuleId,
  DifficultyId,
  ItemsOnDeathRuleId,
  SavingRuleId,
  getDifficultyData,
} from './difficulties';

export interface RuleOptionMeta<T extends string> {
  id: T;
  irreversible: boolean;
}

export const DEATH_RULE_OPTIONS: readonly RuleOptionMeta<DeathRuleId>[] = [
  { id: 'last_save', irreversible: false },
  { id: 'respawn_shelter', irreversible: false },
  { id: 'successor', irreversible: false },
  { id: 'permanent', irreversible: true },
] as const;

export const ITEMS_ON_DEATH_RULE_OPTIONS: readonly RuleOptionMeta<ItemsOnDeathRuleId>[] = [
  { id: 'keep', irreversible: false },
  { id: 'lose_part', irreversible: false },
  { id: 'drop_on_body', irreversible: false },
] as const;

export const SAVING_RULE_OPTIONS: readonly RuleOptionMeta<SavingRuleId>[] = [
  { id: 'free', irreversible: false },
  { id: 'shelters', irreversible: false },
  { id: 'on_sleep', irreversible: false },
  { id: 'auto_single', irreversible: true },
] as const;

export function getDefaultRulesForDifficulty(difficultyId: DifficultyId): AdditionalRulesState {
  return { ...getDifficultyData(difficultyId).defaultRules };
}

export function isCustomRules(
  difficultyId: DifficultyId,
  rules: AdditionalRulesState
): boolean {
  const defaults = getDifficultyData(difficultyId).defaultRules;
  return (
    rules.death !== defaults.death ||
    rules.itemsOnDeath !== defaults.itemsOnDeath ||
    rules.saving !== defaults.saving
  );
}

export interface IrreversibleRuleRef {
  category: 'death' | 'saving';
  id: DeathRuleId | SavingRuleId;
}

export function getIrreversibleSelectedRules(
  rules: AdditionalRulesState
): IrreversibleRuleRef[] {
  const result: IrreversibleRuleRef[] = [];
  const deathMeta = DEATH_RULE_OPTIONS.find((opt) => opt.id === rules.death);
  if (deathMeta?.irreversible) {
    result.push({ category: 'death', id: rules.death });
  }
  const savingMeta = SAVING_RULE_OPTIONS.find((opt) => opt.id === rules.saving);
  if (savingMeta?.irreversible) {
    result.push({ category: 'saving', id: rules.saving });
  }
  return result;
}
