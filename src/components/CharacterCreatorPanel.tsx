import { useState } from 'react';
import {
  BodyType,
  CharacterBodyConfig,
  DEFAULT_CHARACTER_BODY,
} from '../game/characterBody';
import { DifficultyId } from '../data/difficulties';
import { LocaleTexts } from '../i18n/texts';
import { CharacterPreviewCanvas } from './CharacterPreviewCanvas';

interface CharacterCreatorPanelProps {
  texts: LocaleTexts;
  config: CharacterBodyConfig;
  selectedDifficulty: DifficultyId;
  reducedMotion: boolean;
  onChangeConfig: (next: CharacterBodyConfig) => void;
  onBack: () => void;
}

type SliderFieldKey =
  | 'shoulderSize'
  | 'torsoWidth'
  | 'torsoLength'
  | 'handSize'
  | 'headSize'
  | 'breastSize'
  | 'chestSize';

export function CharacterCreatorPanel({
  texts,
  config,
  selectedDifficulty,
  reducedMotion,
  onChangeConfig,
  onBack,
}: CharacterCreatorPanelProps) {
  const [savedConfirmed, setSavedConfirmed] = useState(false);

  const t = texts.character;
  const diffName = texts.difficulty.presets[selectedDifficulty].name;
  const isSevero = selectedDifficulty === 'severo';

  const handleSelectBodyType = (bodyType: BodyType) => {
    setSavedConfirmed(false);
    onChangeConfig({ ...config, bodyType });
  };

  const handleSliderChange = (key: SliderFieldKey, value: number) => {
    setSavedConfirmed(false);
    onChangeConfig({ ...config, [key]: value });
  };

  const handleReset = () => {
    setSavedConfirmed(false);
    onChangeConfig({
      ...DEFAULT_CHARACTER_BODY,
      bodyType: config.bodyType,
    });
  };

  const handleConfirm = () => {
    onChangeConfig(config);
    setSavedConfirmed(true);
  };

  const sliderRows: Array<{
    key: SliderFieldKey;
    label: string;
    value: number;
  }> = [
    { key: 'shoulderSize', label: t.sliders.shoulderSize, value: config.shoulderSize },
    { key: 'torsoWidth', label: t.sliders.torsoWidth, value: config.torsoWidth },
    { key: 'torsoLength', label: t.sliders.torsoLength, value: config.torsoLength },
    { key: 'handSize', label: t.sliders.handSize, value: config.handSize },
    { key: 'headSize', label: t.sliders.headSize, value: config.headSize },
    config.bodyType === 'female'
      ? { key: 'breastSize', label: t.sliders.breastSize, value: config.breastSize }
      : { key: 'chestSize', label: t.sliders.chestSize, value: config.chestSize },
  ];

  return (
    <section
      aria-labelledby="character-creator-heading"
      className={`w-full max-w-5xl border bg-[#090A0C]/94 p-6 sm:p-8 ${
        isSevero ? 'border-[#C84232]/45' : 'border-white/12'
      }`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-xs uppercase tracking-[0.2em] text-[#9A9E9F]">
              {t.kicker}
            </p>
            <span className="text-white/20" aria-hidden="true">
              /
            </span>
            <span
              className={`text-xs uppercase tracking-[0.16em] ${
                isSevero ? 'text-[#E85D4A]' : 'text-[#B8B4AA]'
              }`}
            >
              {texts.difficulty.readyLabel}: {diffName}
            </span>
          </div>
          <h2
            id="character-creator-heading"
            className="mt-1.5 font-display text-2xl font-semibold uppercase tracking-[0.16em] text-[#F1EDE4]"
          >
            {t.heading}
          </h2>
        </div>

        <button
          type="button"
          onClick={onBack}
          className="border border-white/14 px-4 py-2 text-xs uppercase tracking-[0.16em] text-[#A2A5AA] transition-colors duration-150 hover:border-white/30 hover:text-[#ECE8DF] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C85A46] cursor-pointer whitespace-nowrap"
        >
          {t.back}
        </button>
      </div>

      {/* Main Two-Column Body Studio */}
      <div className="mt-6 grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-start">
        {/* Left: Interactive Top-Down Body Preview + Reserved Empty Portrait Frame */}
        <div className="lg:col-span-6">
          <CharacterPreviewCanvas
            config={config}
            texts={texts}
            reducedMotion={reducedMotion}
            isSevero={isSevero}
          />
          <p className="mt-2.5 text-xs leading-relaxed text-justify text-[#8E9196]">
            {t.anatomyNote}
          </p>
        </div>

        {/* Right: Body Type Selector & Proportion Sliders */}
        <div className="lg:col-span-6 flex flex-col">
          {/* Body Type Selector */}
          <div>
            <span className="block text-xs font-medium uppercase tracking-[0.18em] text-[#9A9E9F]">
              {t.bodyTypeLabel}
            </span>
            <div
              role="radiogroup"
              aria-label={t.bodyTypeLabel}
              className="mt-2.5 grid grid-cols-2 border border-white/12 divide-x divide-white/12"
            >
              {(['male', 'female'] as const).map((type) => {
                const selected = config.bodyType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => handleSelectBodyType(type)}
                    className={`px-4 py-3 font-display text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-[#C85A46] cursor-pointer ${
                      selected
                        ? isSevero
                          ? 'bg-[#9E2A20]/22 text-[#FCEEEC]'
                          : 'bg-white/[0.08] text-[#F4F1EA]'
                        : 'bg-transparent text-[#8E9094] hover:bg-white/[0.03] hover:text-[#E6E2D8]'
                    }`}
                  >
                    {t.bodyTypes[type]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 6 Proportion Sliders */}
          <div className="mt-6">
            <span className="block text-xs font-medium uppercase tracking-[0.18em] text-[#9A9E9F]">
              {t.proportionsSection}
            </span>

            <div className="mt-2.5 divide-y divide-white/8 border-y border-white/10">
              {sliderRows.map((row) => (
                <label
                  key={row.key}
                  className="flex items-center justify-between gap-4 py-3.5 text-xs sm:text-sm text-[#D6D2C9]"
                >
                  <span className="min-w-0 flex-1">{row.label}</span>
                  <div className="flex items-center gap-3.5 shrink-0">
                    <div className="relative flex items-center">
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute left-1/2 top-1/2 h-2.5 w-px -translate-x-1/2 -translate-y-1/2 bg-white/25"
                      />
                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={1}
                        aria-label={row.label}
                        value={row.value}
                        onChange={(e) =>
                          handleSliderChange(row.key, Number(e.target.value))
                        }
                        className="strandkin-slider relative z-10 w-36 sm:w-44"
                      />
                    </div>
                    <span className="font-mono-tabular w-11 text-right text-xs text-[#B6B2A8]">
                      {row.value}%
                    </span>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Saved Confirmation Notice */}
          {savedConfirmed && (
            <div
              role="status"
              className="mt-4 border border-white/15 bg-white/[0.03] px-4 py-3 text-xs leading-relaxed text-justify text-[#D6D2C9]"
            >
              {t.savedNotice}
            </div>
          )}

          {/* Footer Actions */}
          <div className="mt-6 flex flex-wrap items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={handleReset}
              className="border border-white/14 px-3.5 py-2.5 text-xs uppercase tracking-[0.14em] text-[#A2A5AA] transition-colors duration-150 hover:border-white/30 hover:text-[#ECE8DF] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C85A46] cursor-pointer whitespace-nowrap"
            >
              {t.resetDefaults}
            </button>

            <button
              type="button"
              data-start="true"
              onClick={handleConfirm}
              className={`border px-5 py-2.5 font-display text-xs font-semibold uppercase tracking-[0.16em] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F4F1EA] cursor-pointer whitespace-nowrap ${
                isSevero
                  ? 'border-[#D94B38] bg-[#A82B1E]/35 text-[#FCEEEC] hover:bg-[#A82B1E]/55'
                  : 'border-white/35 bg-white/[0.08] text-[#F4F1EA] hover:bg-white/[0.15]'
              }`}
            >
              {t.confirmAction}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
