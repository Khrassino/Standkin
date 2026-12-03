import { useState } from 'react';
import { DifficultyId } from '../data/difficulties';
import { BodyType, DEFAULT_CHARACTER_BODY } from '../game/characterBody';
import {
  CharacterProfile,
  createDefaultAppearance,
  interpolateSkinTonePalette,
} from '../game/characterProfile';
import {
  AccessorySlotId,
  ContentRegistry,
  getLocalizedText,
} from '../game/dataValidator';
import { LocaleId, LocaleTexts } from '../i18n/texts';
import { CharacterPreviewCanvas } from './CharacterPreviewCanvas';

interface CharacterCreatorPanelProps {
  texts: LocaleTexts;
  locale: LocaleId;
  registry: ContentRegistry;
  profile: CharacterProfile;
  selectedDifficulty: DifficultyId;
  reducedMotion: boolean;
  onChangeProfile: (next: CharacterProfile) => void;
  onContinueToIdentity: (profile: CharacterProfile) => void;
  onBack: () => void;
}

type BodyTabId = 'body' | 'appearance';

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
  locale,
  registry,
  profile,
  selectedDifficulty,
  reducedMotion,
  onChangeProfile,
  onContinueToIdentity,
  onBack,
}: CharacterCreatorPanelProps) {
  const [activeTab, setActiveTab] = useState<BodyTabId>('body');
  const [activeAccessorySlot, setActiveAccessorySlot] =
    useState<AccessorySlotId>('glasses');

  const t = texts.character;
  const diffName = texts.difficulty.presets[selectedDifficulty].name;
  const isSevero = selectedDifficulty === 'severo';

  const skinPalette = interpolateSkinTonePalette(
    registry.appearance,
    profile.appearance.skinTone
  );

  const handleSelectBodyType = (bodyType: BodyType) => {
    onChangeProfile({
      ...profile,
      body: { ...profile.body, bodyType },
    });
  };

  const handleSliderChange = (key: SliderFieldKey, value: number) => {
    onChangeProfile({
      ...profile,
      body: { ...profile.body, [key]: value },
    });
  };

  const handleReset = () => {
    if (activeTab === 'body') {
      onChangeProfile({
        ...profile,
        body: { ...DEFAULT_CHARACTER_BODY, bodyType: profile.body.bodyType },
      });
      return;
    }
    onChangeProfile({
      ...profile,
      appearance: createDefaultAppearance(registry.appearance),
    });
  };

  const sliderRows: Array<{
    key: SliderFieldKey;
    label: string;
    value: number;
  }> = [
    { key: 'shoulderSize', label: t.sliders.shoulderSize, value: profile.body.shoulderSize },
    { key: 'torsoWidth', label: t.sliders.torsoWidth, value: profile.body.torsoWidth },
    { key: 'torsoLength', label: t.sliders.torsoLength, value: profile.body.torsoLength },
    { key: 'handSize', label: t.sliders.handSize, value: profile.body.handSize },
    { key: 'headSize', label: t.sliders.headSize, value: profile.body.headSize },
    profile.body.bodyType === 'female'
      ? { key: 'breastSize', label: t.sliders.breastSize, value: profile.body.breastSize }
      : { key: 'chestSize', label: t.sliders.chestSize, value: profile.body.chestSize },
  ];

  const tabs: Array<{ id: BodyTabId; label: string }> = [
    { id: 'body', label: t.tabs.body },
    { id: 'appearance', label: t.tabs.appearance },
  ];

  return (
    <section
      aria-labelledby="character-creator-heading"
      className={`w-full max-w-5xl border bg-[#090A0C]/94 p-5 sm:p-6 ${
        isSevero ? 'border-[#C84232]/45' : 'border-white/12'
      }`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-xs uppercase tracking-[0.2em] text-[#9A9E9F]">{t.kicker}</p>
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
            className="mt-1 font-display text-xl sm:text-2xl font-semibold uppercase tracking-[0.16em] text-[#F1EDE4]"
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

      {/* Main Two-Column Body + Appearance Studio */}
      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left: Live Top-Down Preview + Portrait Frame */}
        <div className="lg:col-span-5">
          <CharacterPreviewCanvas
            profile={profile}
            appearanceCatalog={registry.appearance}
            texts={texts}
            reducedMotion={reducedMotion}
            isSevero={isSevero}
          />
        </div>

        {/* Right: Corpo & Aparência Tabs */}
        <div className="lg:col-span-7 flex flex-col">
          <div
            role="tablist"
            aria-label={t.heading}
            className="grid grid-cols-2 border border-white/12 divide-x divide-white/12"
          >
            {tabs.map((tab) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  data-testid={`creator-tab-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-2.5 font-display text-xs font-semibold uppercase tracking-[0.14em] transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                    selected
                      ? isSevero
                        ? 'bg-[#9E2A20]/25 text-[#FCEEEC]'
                        : 'bg-white/[0.1] text-[#F4F1EA]'
                      : 'bg-transparent text-[#8E9094] hover:bg-white/[0.03] hover:text-[#E6E2D8]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="mt-4 min-h-[340px]">
            {activeTab === 'body' && (
              <div>
                <label className="block">
                  <span className="block text-xs font-medium uppercase tracking-[0.18em] text-[#9A9E9F]">
                    {t.survivorNameLabel}
                  </span>
                  <input
                    type="text"
                    maxLength={32}
                    value={profile.survivorName}
                    placeholder={t.survivorNamePlaceholder}
                    data-testid="survivor-name-input"
                    onChange={(e) =>
                      onChangeProfile({ ...profile, survivorName: e.target.value })
                    }
                    className="mt-2 w-full border border-white/14 bg-[#0D0E10] px-3.5 py-2.5 text-sm text-[#F1EDE4] placeholder:text-[#686B70] focus:border-white/35 focus:outline-none"
                  />
                </label>

                <div className="mt-5">
                  <span className="block text-xs font-medium uppercase tracking-[0.18em] text-[#9A9E9F]">
                    {t.bodyTypeLabel}
                  </span>
                  <div
                    role="radiogroup"
                    aria-label={t.bodyTypeLabel}
                    className="mt-2 grid grid-cols-2 border border-white/12 divide-x divide-white/12"
                  >
                    {(['male', 'female'] as const).map((type) => {
                      const selected = profile.body.bodyType === type;
                      return (
                        <button
                          key={type}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => handleSelectBodyType(type)}
                          className={`px-4 py-2.5 font-display text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] transition-colors duration-150 cursor-pointer ${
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

                <div className="mt-5">
                  <span className="block text-xs font-medium uppercase tracking-[0.18em] text-[#9A9E9F]">
                    {t.proportionsSection}
                  </span>
                  <div className="mt-2 divide-y divide-white/8 border-y border-white/10">
                    {sliderRows.map((row) => (
                      <label
                        key={row.key}
                        className="flex items-center justify-between gap-4 py-2.5 text-xs sm:text-sm text-[#D6D2C9]"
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
              </div>
            )}

            {activeTab === 'appearance' &&
              (() => {
                const selectedHairCat =
                  registry.appearance.hair.categories.find(
                    (c) => c.id === profile.appearance.hairCategoryId
                  ) ?? registry.appearance.hair.categories[0];

                const selectedClothCat =
                  registry.appearance.clothingTypes.categories.find(
                    (c) => c.id === profile.appearance.clothingCategoryId
                  ) ?? registry.appearance.clothingTypes.categories[0];

                const selectedAccSlot =
                  registry.appearance.accessories.slots.find(
                    (s) => s.id === activeAccessorySlot
                  ) ?? registry.appearance.accessories.slots[0];

                const activeSlotSelection =
                  profile.appearance.accessorySelections[selectedAccSlot.id] ?? null;

                return (
                  <div className="space-y-3">
                    {/* 1. Skin tone */}
                    <div className="border-b border-white/10 pb-2.5">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#9A9E9F]">
                          {t.appearance.skinToneLabel}
                        </span>
                        <div className="flex items-center gap-2">
                          <span
                            className="inline-block h-3.5 w-5 border border-white/25"
                            style={{ backgroundColor: skinPalette.base }}
                            aria-hidden="true"
                          />
                          <span className="font-mono-tabular text-xs text-[#B6B2A8]">
                            {profile.appearance.skinTone}
                          </span>
                        </div>
                      </div>
                      <input
                        type="range"
                        min={registry.appearance.skinTone.min}
                        max={registry.appearance.skinTone.max}
                        step={1}
                        aria-label={t.appearance.skinToneLabel}
                        data-testid="skin-tone-slider"
                        value={profile.appearance.skinTone}
                        onChange={(e) =>
                          onChangeProfile({
                            ...profile,
                            appearance: {
                              ...profile.appearance,
                              skinTone: Number(e.target.value),
                            },
                          })
                        }
                        className="strandkin-slider mt-1.5 w-full"
                      />
                    </div>

                    {/* 2. Hair base + 8 types + color */}
                    <div className="border-b border-white/10 pb-2.5 space-y-2">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#9A9E9F]">
                          {t.appearance.hairCategoryLabel}
                        </span>
                        <span className="text-[10px] text-[#787B80]">
                          {t.appearance.hairGrowthNote}
                        </span>
                      </div>

                      <div className="grid grid-cols-4 gap-1.5">
                        {registry.appearance.hair.categories.map((cat) => {
                          const selected = profile.appearance.hairCategoryId === cat.id;
                          return (
                            <button
                              key={cat.id}
                              type="button"
                              data-testid={`hair-category-${cat.id}`}
                              onClick={() =>
                                onChangeProfile({
                                  ...profile,
                                  appearance: {
                                    ...profile.appearance,
                                    hairCategoryId: cat.id,
                                  },
                                })
                              }
                              className={`border px-2 py-1 text-center text-xs transition-colors duration-150 cursor-pointer ${
                                selected
                                  ? 'border-white/45 bg-white/[0.1] text-[#F4F1EA]'
                                  : 'border-white/10 bg-[#0D0E10] text-[#9A9E9F] hover:border-white/25 hover:text-[#E6E2D8]'
                              }`}
                            >
                              {getLocalizedText(cat.label, locale)}
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1">
                          <span className="mr-1.5 text-[10px] uppercase tracking-[0.14em] text-[#8E9196]">
                            {t.appearance.hairTypeLabel}
                          </span>
                          {selectedHairCat.types.map((ht) => {
                            const selected = profile.appearance.hairTypeNumber === ht.number;
                            return (
                              <button
                                key={ht.id}
                                type="button"
                                data-testid={`hair-type-${ht.number}`}
                                title={getLocalizedText(ht.label, locale)}
                                onClick={() =>
                                  onChangeProfile({
                                    ...profile,
                                    appearance: {
                                      ...profile.appearance,
                                      hairTypeNumber: ht.number,
                                    },
                                  })
                                }
                                className={`h-6 w-6 border font-mono-tabular text-[11px] transition-colors duration-150 cursor-pointer ${
                                  selected
                                    ? 'border-white/50 bg-white/[0.12] text-[#F4F1EA]'
                                    : 'border-white/12 bg-[#0D0E10] text-[#9A9E9F] hover:border-white/28 hover:text-[#E6E2D8]'
                                }`}
                              >
                                {ht.number}
                              </button>
                            );
                          })}
                        </div>

                        <div className="flex items-center gap-1">
                          {registry.appearance.hair.colors.map((color) => {
                            const selected = profile.appearance.hairColorId === color.id;
                            return (
                              <button
                                key={color.id}
                                type="button"
                                data-testid={`hair-color-${color.id}`}
                                title={getLocalizedText(color.label, locale)}
                                aria-label={getLocalizedText(color.label, locale)}
                                onClick={() =>
                                  onChangeProfile({
                                    ...profile,
                                    appearance: {
                                      ...profile.appearance,
                                      hairColorId: color.id,
                                    },
                                  })
                                }
                                className={`h-6 w-6 border transition-transform duration-150 cursor-pointer ${
                                  selected
                                    ? 'border-[#F4F1EA] ring-1 ring-white/40 scale-105'
                                    : 'border-white/20 opacity-80 hover:opacity-100'
                                }`}
                                style={{ backgroundColor: color.hex }}
                              />
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* 3. Facial hair options */}
                    <div className="border-b border-white/10 pb-2.5">
                      <span className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#9A9E9F]">
                        {t.appearance.facialHairLabel}
                      </span>
                      <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                        {registry.appearance.facialHair.styles.map((style) => {
                          const selected = profile.appearance.facialHairStyleId === style.id;
                          return (
                            <button
                              key={style.id}
                              type="button"
                              data-testid={`facial-hair-${style.id}`}
                              onClick={() =>
                                onChangeProfile({
                                  ...profile,
                                  appearance: {
                                    ...profile.appearance,
                                    facialHairStyleId: style.id,
                                  },
                                })
                              }
                              className={`border px-2 py-1 text-left text-xs transition-colors duration-150 cursor-pointer truncate ${
                                selected
                                  ? 'border-white/45 bg-white/[0.1] text-[#F4F1EA]'
                                  : 'border-white/10 bg-[#0D0E10] text-[#9A9E9F] hover:border-white/25 hover:text-[#E6E2D8]'
                              }`}
                            >
                              {getLocalizedText(style.label, locale)}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* 4. Initial clothing category, 8 variations (with point cost), and color */}
                    <div className="border-b border-white/10 pb-2.5 space-y-2">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#9A9E9F]">
                          {t.appearance.clothingCategoryLabel}
                        </span>
                        <span className="text-[10px] text-[#787B80]">
                          {t.appearance.clothingCostHint}
                        </span>
                      </div>

                      <div className="grid grid-cols-4 gap-1.5">
                        {registry.appearance.clothingTypes.categories.map((cat) => {
                          const selected = profile.appearance.clothingCategoryId === cat.id;
                          return (
                            <button
                              key={cat.id}
                              type="button"
                              data-testid={`clothing-type-${cat.id}`}
                              onClick={() =>
                                onChangeProfile({
                                  ...profile,
                                  appearance: {
                                    ...profile.appearance,
                                    clothingCategoryId: cat.id,
                                    clothingVariationId: cat.variations[0].id,
                                    clothingSlot: null,
                                  },
                                })
                              }
                              className={`border px-2 py-1 text-center text-xs transition-colors duration-150 cursor-pointer ${
                                selected
                                  ? 'border-white/45 bg-white/[0.1] text-[#F4F1EA]'
                                  : 'border-white/10 bg-[#0D0E10] text-[#9A9E9F] hover:border-white/25 hover:text-[#E6E2D8]'
                              }`}
                            >
                              {getLocalizedText(cat.label, locale)}
                            </button>
                          );
                        })}
                      </div>

                      <div className="grid grid-cols-4 sm:grid-cols-8 gap-1">
                        {selectedClothCat.variations.map((v) => {
                          const selected = profile.appearance.clothingVariationId === v.id;
                          return (
                            <button
                              key={v.id}
                              type="button"
                              data-testid={`clothing-variation-${v.id}`}
                              onClick={() =>
                                onChangeProfile({
                                  ...profile,
                                  appearance: {
                                    ...profile.appearance,
                                    clothingVariationId: v.id,
                                  },
                                })
                              }
                              className={`border px-1.5 py-1 text-center font-mono-tabular text-[11px] transition-colors duration-150 cursor-pointer ${
                                selected
                                  ? 'border-white/50 bg-white/[0.12] text-[#F4F1EA]'
                                  : 'border-white/10 bg-[#0D0E10] text-[#9A9E9F] hover:border-white/25 hover:text-[#E6E2D8]'
                              }`}
                            >
                              <span>{v.number}</span>
                              {v.pointCost < 0 && (
                                <span className="ml-0.5 text-[10px] text-[#E0AE72]">
                                  ({v.pointCost})
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[10px] uppercase tracking-[0.14em] text-[#8E9196]">
                          {t.appearance.clothingColorLabel}
                        </span>
                        <div className="flex items-center gap-1">
                          {registry.appearance.clothingTypes.colors.map((color) => {
                            const selected = profile.appearance.clothingColorId === color.id;
                            return (
                              <button
                                key={color.id}
                                type="button"
                                data-testid={`clothing-color-${color.id}`}
                                title={getLocalizedText(color.label, locale)}
                                aria-label={getLocalizedText(color.label, locale)}
                                onClick={() =>
                                  onChangeProfile({
                                    ...profile,
                                    appearance: {
                                      ...profile.appearance,
                                      clothingColorId: color.id,
                                    },
                                  })
                                }
                                className={`h-5 w-5 border transition-transform duration-150 cursor-pointer ${
                                  selected
                                    ? 'border-[#F4F1EA] ring-1 ring-white/40 scale-105'
                                    : 'border-white/20 opacity-80 hover:opacity-100'
                                }`}
                                style={{ backgroundColor: color.hex }}
                              />
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* 5. Accessories: 4 slots x 8 variations (default None) */}
                    <div className="space-y-2">
                      <span className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#9A9E9F]">
                        {t.appearance.accessorySlotsLabel}
                      </span>

                      <div className="grid grid-cols-4 gap-1.5">
                        {registry.appearance.accessories.slots.map((slot) => {
                          const isFocused = activeAccessorySlot === slot.id;
                          const equippedId = profile.appearance.accessorySelections[slot.id];
                          const equippedNum = slot.variations.find(
                            (v) => v.id === equippedId
                          )?.number;
                          return (
                            <button
                              key={slot.id}
                              type="button"
                              data-testid={`accessory-slot-${slot.id}`}
                              onClick={() => setActiveAccessorySlot(slot.id)}
                              className={`border px-2 py-1 text-center text-xs transition-colors duration-150 cursor-pointer ${
                                isFocused
                                  ? 'border-white/45 bg-white/[0.1] text-[#F4F1EA]'
                                  : 'border-white/10 bg-[#0D0E10] text-[#9A9E9F] hover:border-white/25 hover:text-[#E6E2D8]'
                              }`}
                            >
                              <span>{getLocalizedText(slot.label, locale)}</span>
                              {equippedNum !== undefined && (
                                <span className="ml-1 font-mono-tabular text-[10px] text-[#9CC0A7]">
                                  #{equippedNum}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>

                      <div className="grid grid-cols-5 sm:grid-cols-9 gap-1">
                        <button
                          type="button"
                          data-testid={`accessory-none-${selectedAccSlot.id}`}
                          onClick={() => {
                            const nextMap = {
                              ...profile.appearance.accessorySelections,
                              [selectedAccSlot.id]: null,
                            };
                            const nextList = registry.appearance.accessories.slots
                              .map((s) => nextMap[s.id])
                              .filter((id): id is string => typeof id === 'string');
                            onChangeProfile({
                              ...profile,
                              appearance: {
                                ...profile.appearance,
                                accessorySelections: nextMap,
                                accessories: nextList,
                              },
                            });
                          }}
                          className={`border px-1.5 py-1 text-center text-[11px] transition-colors duration-150 cursor-pointer ${
                            activeSlotSelection === null
                              ? 'border-white/50 bg-white/[0.12] text-[#F4F1EA]'
                              : 'border-white/10 bg-[#0D0E10] text-[#9A9E9F] hover:border-white/25'
                          }`}
                        >
                          {t.appearance.accessoryNoneLabel}
                        </button>

                        {selectedAccSlot.variations.map((v) => {
                          const selected = activeSlotSelection === v.id;
                          return (
                            <button
                              key={v.id}
                              type="button"
                              data-testid={`accessory-variation-${v.id}`}
                              onClick={() => {
                                const nextMap = {
                                  ...profile.appearance.accessorySelections,
                                  [selectedAccSlot.id]: v.id,
                                };
                                const nextList = registry.appearance.accessories.slots
                                  .map((s) => nextMap[s.id])
                                  .filter((id): id is string => typeof id === 'string');
                                onChangeProfile({
                                  ...profile,
                                  appearance: {
                                    ...profile.appearance,
                                    accessorySelections: nextMap,
                                    accessories: nextList,
                                  },
                                });
                              }}
                              className={`border px-1.5 py-1 text-center font-mono-tabular text-[11px] transition-colors duration-150 cursor-pointer ${
                                selected
                                  ? 'border-white/50 bg-white/[0.12] text-[#F4F1EA]'
                                  : 'border-white/10 bg-[#0D0E10] text-[#9A9E9F] hover:border-white/25 hover:text-[#E6E2D8]'
                              }`}
                            >
                              {v.number}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })()}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-white/10 pt-4">
            <button
              type="button"
              onClick={handleReset}
              className="border border-white/14 px-3.5 py-2.5 text-xs uppercase tracking-[0.14em] text-[#A2A5AA] transition-colors duration-150 hover:border-white/30 hover:text-[#ECE8DF] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C85A46] cursor-pointer whitespace-nowrap"
            >
              {t.resetDefaults}
            </button>

            <button
              type="button"
              data-testid="character-continue-identity"
              onClick={() => onContinueToIdentity(profile)}
              className={`border px-5 py-2.5 font-display text-xs font-semibold uppercase tracking-[0.16em] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F4F1EA] cursor-pointer whitespace-nowrap ${
                isSevero
                  ? 'border-[#D94B38] bg-[#A82B1E]/35 text-[#FCEEEC] hover:bg-[#A82B1E]/55'
                  : 'border-white/35 bg-white/[0.08] text-[#F4F1EA] hover:bg-white/[0.15]'
              }`}
            >
              {t.continueToIdentityAction}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
