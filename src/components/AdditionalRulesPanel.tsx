import { useState } from 'react';
import {
  AdditionalRulesState,
  DifficultyId,
} from '../data/difficulties';
import {
  DEATH_RULE_OPTIONS,
  ITEMS_ON_DEATH_RULE_OPTIONS,
  SAVING_RULE_OPTIONS,
  getIrreversibleSelectedRules,
  isCustomRules,
} from '../data/rules';
import { LocaleTexts } from '../i18n/texts';
import { IrreversibleConfirmCard } from './IrreversibleConfirmCard';

interface AdditionalRulesPanelProps {
  texts: LocaleTexts;
  selectedDifficulty: DifficultyId;
  rules: AdditionalRulesState;
  onChangeRules: (next: AdditionalRulesState) => void;
  onResetDefaults: () => void;
  onBackToDifficulty: () => void;
  onConfirmStart: () => void;
}

export function AdditionalRulesPanel({
  texts,
  selectedDifficulty,
  rules,
  onChangeRules,
  onResetDefaults,
  onBackToDifficulty,
  onConfirmStart,
}: AdditionalRulesPanelProps) {
  const [confirmingIrreversible, setConfirmingIrreversible] = useState(false);

  const t = texts.rules;
  const diffName = texts.difficulty.presets[selectedDifficulty].name;
  const customized = isCustomRules(selectedDifficulty, rules);
  const irreversibleActive = getIrreversibleSelectedRules(rules);
  const isSeveroBase = selectedDifficulty === 'severo';

  const handleStartClick = () => {
    if (irreversibleActive.length > 0) {
      setConfirmingIrreversible(true);
      return;
    }
    onConfirmStart();
  };

  if (confirmingIrreversible) {
    return (
      <IrreversibleConfirmCard
        texts={texts}
        irreversibleActive={irreversibleActive}
        onCancel={() => setConfirmingIrreversible(false)}
        onConfirm={() => {
          setConfirmingIrreversible(false);
          onConfirmStart();
        }}
      />
    );
  }

  return (
    <section
      aria-labelledby="additional-rules-heading"
      className="w-full max-w-3xl border border-white/12 bg-[#090A0C]/92 p-5 sm:px-8 sm:py-6 max-h-[88vh] overflow-y-auto"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#9A9E9F]">
            {t.kicker}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-4">
            <h2
              id="additional-rules-heading"
              className="font-display text-2xl font-semibold uppercase tracking-[0.16em] text-[#F1EDE4]"
            >
              {t.heading}
            </h2>
            <span
              data-testid="rules-mode-label"
              className={`text-xs font-medium uppercase tracking-[0.16em] ${
                customized
                  ? 'text-[#DDA558]'
                  : isSeveroBase
                    ? 'text-[#E85D4A]'
                    : 'text-[#B8B4AA]'
              }`}
            >
              {customized ? t.customLabel : `${t.baseLabel}: ${diffName}`}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onBackToDifficulty}
          className="border border-white/14 px-3.5 py-2 text-xs uppercase tracking-[0.16em] text-[#A2A5AA] transition-colors duration-150 hover:border-white/30 hover:text-[#ECE8DF] cursor-pointer whitespace-nowrap"
        >
          {t.backToDifficulty}
        </button>
      </div>

      <div className="mt-4 space-y-4">
        {/* Category 1: Death */}
        <div>
          <h3 className="text-xs font-medium uppercase tracking-[0.18em] text-[#9A9E9F]">
            {t.categories.death.title}
          </h3>
          <div
            role="radiogroup"
            aria-label={t.categories.death.title}
            className="mt-2 grid grid-cols-1 sm:grid-cols-2 border border-white/12 divide-y sm:divide-y-0 sm:gap-px bg-white/12"
          >
            {DEATH_RULE_OPTIONS.map((opt) => {
              const selected = rules.death === opt.id;
              const copy = t.categories.death.options[opt.id];
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => onChangeRules({ ...rules, death: opt.id })}
                  className={`flex flex-col items-start justify-between px-4 py-3 text-left transition-colors duration-150 cursor-pointer ${
                    selected
                      ? opt.irreversible
                        ? 'bg-[#281211] text-[#FCEEEC]'
                        : 'bg-[#17191C] text-[#F4F1EA]'
                      : 'bg-[#090A0C] text-[#9A9C9F] hover:bg-[#111316] hover:text-[#E6E2D8]'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="font-display text-xs sm:text-sm font-semibold uppercase tracking-[0.14em]">
                      {copy.label}
                    </span>
                    {opt.irreversible && (
                      <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#E85D4A] whitespace-nowrap">
                        {t.irreversibleBadge}
                      </span>
                    )}
                  </div>
                  <span className="mt-1.5 text-xs leading-relaxed text-justify text-[#9A9E9F]">
                    {copy.description}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Category 2: Items on Death */}
        <div>
          <h3 className="text-xs font-medium uppercase tracking-[0.18em] text-[#9A9E9F]">
            {t.categories.itemsOnDeath.title}
          </h3>
          <div
            role="radiogroup"
            aria-label={t.categories.itemsOnDeath.title}
            className="mt-2 grid grid-cols-1 sm:grid-cols-3 border border-white/12 sm:gap-px bg-white/12"
          >
            {ITEMS_ON_DEATH_RULE_OPTIONS.map((opt) => {
              const selected = rules.itemsOnDeath === opt.id;
              const copy = t.categories.itemsOnDeath.options[opt.id];
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => onChangeRules({ ...rules, itemsOnDeath: opt.id })}
                  className={`flex flex-col items-start px-4 py-3 text-left transition-colors duration-150 cursor-pointer ${
                    selected
                      ? 'bg-[#17191C] text-[#F4F1EA]'
                      : 'bg-[#090A0C] text-[#9A9C9F] hover:bg-[#111316] hover:text-[#E6E2D8]'
                  }`}
                >
                  <span className="font-display text-xs sm:text-sm font-semibold uppercase tracking-[0.14em]">
                    {copy.label}
                  </span>
                  <span className="mt-1.5 text-xs leading-relaxed text-justify text-[#9A9E9F]">
                    {copy.description}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Category 3: Saving */}
        <div>
          <h3 className="text-xs font-medium uppercase tracking-[0.18em] text-[#9A9E9F]">
            {t.categories.saving.title}
          </h3>
          <div
            role="radiogroup"
            aria-label={t.categories.saving.title}
            className="mt-2 grid grid-cols-1 sm:grid-cols-2 border border-white/12 sm:gap-px bg-white/12"
          >
            {SAVING_RULE_OPTIONS.map((opt) => {
              const selected = rules.saving === opt.id;
              const copy = t.categories.saving.options[opt.id];
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => onChangeRules({ ...rules, saving: opt.id })}
                  className={`flex flex-col items-start justify-between px-4 py-3 text-left transition-colors duration-150 cursor-pointer ${
                    selected
                      ? opt.irreversible
                        ? 'bg-[#281211] text-[#FCEEEC]'
                        : 'bg-[#17191C] text-[#F4F1EA]'
                      : 'bg-[#090A0C] text-[#9A9C9F] hover:bg-[#111316] hover:text-[#E6E2D8]'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="font-display text-xs sm:text-sm font-semibold uppercase tracking-[0.14em]">
                      {copy.label}
                    </span>
                    {opt.irreversible && (
                      <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#E85D4A] whitespace-nowrap">
                        {t.irreversibleBadge}
                      </span>
                    )}
                  </div>
                  <span className="mt-1.5 text-xs leading-relaxed text-justify text-[#9A9E9F]">
                    {copy.description}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4">
        <div>
          {customized && (
            <button
              type="button"
              onClick={onResetDefaults}
              className="border border-white/14 px-4 py-2 text-xs uppercase tracking-[0.14em] text-[#A2A5AA] transition-colors duration-150 hover:border-white/30 hover:text-[#ECE8DF] cursor-pointer whitespace-nowrap"
            >
              {t.resetToDefaults}
            </button>
          )}
        </div>

        <button
          type="button"
          data-start="true"
          onClick={handleStartClick}
          className={`border px-6 py-3 font-display text-xs font-semibold uppercase tracking-[0.2em] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F4F1EA] cursor-pointer whitespace-nowrap ${
            irreversibleActive.length > 0 || isSeveroBase
              ? 'border-[#D94B38] bg-[#A82B1E]/35 text-[#FCEEEC] hover:bg-[#A82B1E]/55'
              : 'border-white/30 bg-white/[0.06] text-[#F4F1EA] hover:bg-white/[0.12]'
          }`}
        >
          {t.startAction}
        </button>
      </div>
    </section>
  );
}
