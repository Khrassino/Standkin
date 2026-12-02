import { useEffect, useRef, useState } from 'react';
import {
  AdditionalRulesState,
  DIFFICULTY_DATA,
  DifficultyId,
  getDifficultyData,
} from '../data/difficulties';
import { getIrreversibleSelectedRules, isCustomRules } from '../data/rules';
import { LocaleTexts } from '../i18n/texts';
import { DifficultyEmblemStyle, DifficultyIcon } from './DifficultyIcon';
import { IrreversibleConfirmCard } from './IrreversibleConfirmCard';

type TableRowKey = 'supplies' | 'threats' | 'health' | 'mental' | 'events';

interface DifficultyPanelProps {
  texts: LocaleTexts;
  selectedDifficulty: DifficultyId;
  emblemStyle: DifficultyEmblemStyle;
  rules: AdditionalRulesState;
  confirmedReady: boolean;
  onSelectDifficulty: (id: DifficultyId) => void;
  onSelectEmblemStyle: (style: DifficultyEmblemStyle) => void;
  onProceedToRules: () => void;
  onContinueDirect: () => void;
  onEditSetup: () => void;
  onClose: () => void;
}

const HOVER_DELAY_MS = 650;

export function DifficultyPanel({
  texts,
  selectedDifficulty,
  emblemStyle,
  rules,
  confirmedReady,
  onSelectDifficulty,
  onSelectEmblemStyle,
  onProceedToRules,
  onContinueDirect,
  onEditSetup,
  onClose,
}: DifficultyPanelProps) {
  const [tooltipRow, setTooltipRow] = useState<TableRowKey | null>(null);
  const [confirmingIrreversible, setConfirmingIrreversible] = useState(false);
  const hoverTimerRef = useRef<number | null>(null);

  const t = texts.difficulty;
  const r = texts.rules;
  const activePresetText = t.presets[selectedDifficulty];
  const activeData = getDifficultyData(selectedDifficulty);
  const isSevero = selectedDifficulty === 'severo';
  const isCustom = isCustomRules(selectedDifficulty, rules);
  const irreversibleActive = getIrreversibleSelectedRules(rules);

  const clearHoverTimer = () => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearHoverTimer();
  }, []);

  const handleRowEnter = (key: TableRowKey) => {
    clearHoverTimer();
    hoverTimerRef.current = window.setTimeout(() => {
      setTooltipRow(key);
    }, HOVER_DELAY_MS);
  };

  const handleRowLeave = () => {
    clearHoverTimer();
    setTooltipRow(null);
  };

  const handleContinueClick = () => {
    if (irreversibleActive.length > 0) {
      setConfirmingIrreversible(true);
      return;
    }
    onContinueDirect();
  };

  if (confirmingIrreversible) {
    return (
      <IrreversibleConfirmCard
        texts={texts}
        irreversibleActive={irreversibleActive}
        onCancel={() => setConfirmingIrreversible(false)}
        onConfirm={() => {
          setConfirmingIrreversible(false);
          onContinueDirect();
        }}
      />
    );
  }

  if (confirmedReady) {
    const deathLabel = r.categories.death.options[rules.death].label;
    const itemsLabel = r.categories.itemsOnDeath.options[rules.itemsOnDeath].label;
    const savingLabel = r.categories.saving.options[rules.saving].label;

    return (
      <section
        aria-labelledby="difficulty-ready-heading"
        className={`w-full max-w-2xl border bg-[#090A0C]/92 p-7 sm:p-9 ${
          isSevero ? 'border-[#C84232]/45' : 'border-white/12'
        }`}
      >
        <div className="flex items-center gap-5">
          <DifficultyIcon
            difficulty={selectedDifficulty}
            selected
            emblemStyle={emblemStyle}
            className="h-14 w-14"
          />
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#9A9E9F]">
              {t.readyKicker}
            </p>
            <h2
              id="difficulty-ready-heading"
              className={`mt-1.5 font-display text-2xl sm:text-3xl font-semibold uppercase tracking-[0.14em] ${
                isSevero ? 'text-[#E85D4A]' : 'text-[#F1EDE4]'
              }`}
            >
              {t.readyLabel}:{' '}
              {isCustom ? `${t.customBadge} (${activePresetText.name})` : activePresetText.name}
            </h2>
          </div>
        </div>

        <p className="mt-5 text-sm leading-relaxed text-justify text-[#B6B2A8]">
          {activePresetText.description}
        </p>

        <div className="mt-6 border-t border-white/10 pt-5">
          <p className="text-xs uppercase tracking-[0.16em] text-[#8E9297]">
            {t.readyRulesSummaryTitle}
          </p>
          <dl className="mt-3 divide-y divide-white/8 border-y border-white/10 text-xs sm:text-sm">
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-[#8E9094]">{r.categories.death.title}</dt>
              <dd className="font-medium text-[#E6E2D8]">{deathLabel}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-[#8E9094]">{r.categories.itemsOnDeath.title}</dt>
              <dd className="font-medium text-[#E6E2D8]">{itemsLabel}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-[#8E9094]">{r.categories.saving.title}</dt>
              <dd className="font-medium text-[#E6E2D8]">{savingLabel}</dd>
            </div>
          </dl>
        </div>

        <div className="mt-6 border-t border-white/10 pt-5">
          <p className="text-sm text-justify text-[#D6D2C9]">{t.readyNextStage}</p>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={onEditSetup}
            className="border border-white/20 bg-white/[0.04] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#ECE8DF] transition-colors duration-150 hover:bg-white/[0.09] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C85A46] cursor-pointer whitespace-nowrap"
          >
            {t.changeSettings}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="border border-transparent px-4 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#9A9E9F] transition-colors duration-150 hover:text-[#ECE8DF] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C85A46] cursor-pointer whitespace-nowrap"
          >
            {t.returnToMenu}
          </button>
        </div>
      </section>
    );
  }

  const tableRows: Array<{
    key: TableRowKey;
    label: string;
    value: string;
    tabular?: boolean;
  }> = [
    {
      key: 'supplies',
      label: t.rows.supplies,
      value: activePresetText.tableValues.supplies,
      tabular: true,
    },
    {
      key: 'threats',
      label: t.rows.threats,
      value: activePresetText.tableValues.threats,
      tabular: true,
    },
    {
      key: 'health',
      label: t.rows.health,
      value: activePresetText.tableValues.health,
    },
    {
      key: 'mental',
      label: t.rows.mental,
      value: activePresetText.tableValues.sanity,
    },
    {
      key: 'events',
      label: t.rows.events,
      value: activePresetText.tableValues.events,
    },
  ];

  return (
    <section
      aria-labelledby="difficulty-heading"
      className={`w-full max-w-2xl border bg-[#090A0C]/92 p-6 sm:p-9 transition-colors duration-150 ${
        isSevero ? 'border-[#C84232]/45' : 'border-white/12'
      }`}
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#9A9E9F]">
            {t.kicker}
          </p>
          <h2
            id="difficulty-heading"
            className="mt-1.5 font-display text-2xl font-semibold uppercase tracking-[0.16em] text-[#F1EDE4]"
          >
            {t.heading}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="border border-white/14 px-3.5 py-2 text-xs uppercase tracking-[0.16em] text-[#A2A5AA] transition-colors duration-150 hover:border-white/30 hover:text-[#ECE8DF] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C85A46] cursor-pointer whitespace-nowrap"
        >
          {t.back}
        </button>
      </div>

      {/* Difficulty Selector Tabs with Centered Large Progressive Icons */}
      <div
        role="radiogroup"
        aria-label={t.heading}
        className="mt-6 grid grid-cols-1 sm:grid-cols-3 border border-white/12 divide-y sm:divide-y-0 sm:divide-x divide-white/12"
      >
        {DIFFICULTY_DATA.map((preset) => {
          const isSelected = preset.id === selectedDifficulty;
          const presetTexts = t.presets[preset.id];
          const isSeveroItem = preset.id === 'severo';

          return (
            <button
              key={preset.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onSelectDifficulty(preset.id)}
              className={`group flex items-center justify-center gap-3.5 px-5 py-4 text-center transition-colors duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-[#C85A46] cursor-pointer ${
                isSelected
                  ? isSeveroItem
                    ? 'bg-[#9E2A20]/20 text-[#F4E6E4]'
                    : 'bg-white/[0.07] text-[#F4F1EA]'
                  : isSeveroItem
                    ? 'bg-transparent text-[#B97B73] hover:bg-[#9E2A20]/10 hover:text-[#E89B92]'
                    : 'bg-transparent text-[#8E9094] hover:bg-white/[0.03] hover:text-[#D9D5CC]'
              }`}
            >
              <span
                className={`font-display text-sm sm:text-[0.95rem] font-semibold uppercase tracking-[0.18em] whitespace-nowrap ${
                  isSelected && isSeveroItem ? 'text-[#E85D4A]' : ''
                }`}
              >
                {presetTexts.name}
              </span>
              <DifficultyIcon
                difficulty={preset.id}
                selected={isSelected}
                emblemStyle={emblemStyle}
                className="h-9 w-9 sm:h-10 sm:w-10 group-hover:opacity-65"
              />
            </button>
          );
        })}
      </div>

      {/* Compact Emblem Switcher between the two user sketches */}
      <div className="mt-2.5 flex items-center justify-end gap-2.5">
        <span className="text-[11px] uppercase tracking-[0.14em] text-[#8E9196]">
          {t.emblemLabel}
        </span>
        <div
          role="radiogroup"
          aria-label={t.emblemLabel}
          className="flex border border-white/12 divide-x divide-white/12"
        >
          {(['ring', 'skull', 'wild'] as const).map((style) => {
            const active = emblemStyle === style;
            return (
              <button
                key={style}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onSelectEmblemStyle(style)}
                className={`px-2.5 py-1 text-[11px] uppercase tracking-[0.12em] transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                  active
                    ? isSevero
                      ? 'bg-[#9E2A20]/25 text-[#F4E6E4]'
                      : 'bg-white/[0.08] text-[#F1EDE4]'
                    : 'text-[#8E9196] hover:text-[#D6D2C9]'
                }`}
              >
                {t.emblemStyles[style]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Standardized Fixed-Height Description Block + Centered Icon */}
      <div className="mt-3.5 border-t border-white/10 pt-5">
        <div
          data-testid="difficulty-description-box"
          className="flex items-center gap-5 min-h-[6.5rem] sm:min-h-[5.25rem]"
        >
          <div className="hidden sm:flex shrink-0 items-center justify-center w-14">
            <DifficultyIcon
              difficulty={selectedDifficulty}
              selected
              emblemStyle={emblemStyle}
              className="h-14 w-14"
            />
          </div>
          <p className="flex-1 text-sm leading-relaxed text-justify text-[#C9C5BC]">
            {activePresetText.description}
          </p>
        </div>

        {/* 5-Row Difficulty Table with Hover Tooltips */}
        <dl
          className="mt-5 divide-y divide-white/8 border-y border-white/10"
          data-event-prep-seconds={activeData.events.preparationTimeSeconds}
          data-wounds-speed={activeData.woundsAndInfection.progressionSpeedMultiplier}
          data-wounds-lethality={activeData.woundsAndInfection.lethalityMultiplier}
        >
          {tableRows.map((row) => {
            const isTooltipOpen = tooltipRow === row.key;
            const tooltipText = t.rowTooltips[row.key];

            return (
              <div
                key={row.key}
                tabIndex={0}
                aria-describedby={`tooltip-${row.key}`}
                onMouseEnter={() => handleRowEnter(row.key)}
                onMouseLeave={handleRowLeave}
                onFocus={() => setTooltipRow(row.key)}
                onBlur={handleRowLeave}
                className="relative flex items-center justify-between gap-4 py-3 px-1.5 text-xs sm:text-sm transition-colors duration-150 hover:bg-white/[0.025] focus-visible:outline-none focus-visible:bg-white/[0.035]"
              >
                <dt className="text-[#94979C]">{row.label}</dt>
                <dd
                  className={`${
                    row.tabular ? 'font-mono-tabular ' : ''
                  }font-medium text-right whitespace-nowrap ${
                    isSevero ? 'text-[#E06453]' : 'text-[#E6E2D8]'
                  }`}
                >
                  {row.value}
                </dd>

                {isTooltipOpen && (
                  <div
                    id={`tooltip-${row.key}`}
                    role="tooltip"
                    className="pointer-events-none absolute left-0 right-0 bottom-full mb-1.5 z-30 border border-white/20 bg-[#0D0F12] px-3.5 py-2.5 text-xs leading-relaxed text-justify text-[#E6E2D8] shadow-lg"
                  >
                    {tooltipText}
                  </div>
                )}
              </div>
            );
          })}
        </dl>

        {/* Footnote on specific treatment required at all levels */}
        <p className="mt-3 text-xs text-justify text-[#92959A]">{t.footnote}</p>
      </div>

      {/* Side-by-Side Actions: Regras Adicionais + Continuar */}
      <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
        <button
          type="button"
          onClick={onProceedToRules}
          className="border border-white/20 bg-white/[0.04] px-5 py-3 font-display text-xs font-semibold uppercase tracking-[0.18em] text-[#E6E2D8] transition-colors duration-150 hover:bg-white/[0.1] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F4F1EA] cursor-pointer whitespace-nowrap"
        >
          {t.continueToRules}
        </button>
        <button
          type="button"
          data-start="true"
          onClick={handleContinueClick}
          className={`border px-6 py-3 font-display text-xs font-semibold uppercase tracking-[0.2em] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F4F1EA] cursor-pointer whitespace-nowrap ${
            isSevero
              ? 'border-[#D94B38] bg-[#A82B1E]/35 text-[#FCEEEC] hover:bg-[#A82B1E]/55'
              : 'border-white/35 bg-white/[0.08] text-[#F4F1EA] hover:bg-white/[0.15]'
          }`}
        >
          {t.continueDirect}
        </button>
      </div>
    </section>
  );
}
