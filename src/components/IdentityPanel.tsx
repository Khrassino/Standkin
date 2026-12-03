import { DifficultyId } from '../data/difficulties';
import {
  CharacterProfile,
  findPresetOrDefault,
  resolvePresetExtraOption,
  selectCreatorIdentity,
} from '../game/characterProfile';
import { ContentRegistry, getLocalizedText } from '../game/dataValidator';
import { LocaleId, LocaleTexts } from '../i18n/texts';

interface IdentityPanelProps {
  texts: LocaleTexts;
  locale: LocaleId;
  registry: ContentRegistry;
  profile: CharacterProfile;
  selectedDifficulty: DifficultyId;
  onChangeProfile: (next: CharacterProfile) => void;
  onContinueToTraits: (profile: CharacterProfile) => void;
  onBack: () => void;
}

export function IdentityPanel({
  texts,
  locale,
  registry,
  profile,
  selectedDifficulty,
  onChangeProfile,
  onContinueToTraits,
  onBack,
}: IdentityPanelProps) {
  const t = texts.character;
  const ti = t.identity;
  const diffName = texts.difficulty.presets[selectedDifficulty].name;
  const isSevero = selectedDifficulty === 'severo';

  const selectedPreset = findPresetOrDefault(registry.presets, profile.presetId);
  const selectedExtraOpt = resolvePresetExtraOption(
    selectedPreset,
    profile.presetExtraOptionId
  );

  return (
    <section
      aria-labelledby="identity-panel-heading"
      data-testid="identity-panel"
      className={`w-full max-w-5xl border bg-[#090A0C]/94 p-5 sm:p-6 ${
        isSevero ? 'border-[#C84232]/45' : 'border-white/12'
      }`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-xs uppercase tracking-[0.2em] text-[#9A9E9F]">{ti.kicker}</p>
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
            id="identity-panel-heading"
            className="mt-1 font-display text-xl sm:text-2xl font-semibold uppercase tracking-[0.16em] text-[#F1EDE4]"
          >
            {ti.heading}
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

      {/* Main Two-Column Identity View: Left Empty Artwork + Extra Config | Right 6 Presets + Story + Objective + Flags */}
      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left: Reserved Empty Identity Artwork Frame + Identity Extra Configurations */}
        <div className="lg:col-span-5 space-y-4">
          <div
            data-testid="identity-artwork-placeholder"
            className={`relative aspect-[4/3.2] w-full overflow-hidden border bg-[#0D0E10] flex flex-col items-center justify-center p-6 text-center ${
              isSevero ? 'border-[#C84232]/35' : 'border-white/14'
            }`}
          >
            <span className="absolute top-2.5 left-2.5 h-3 w-3 border-t border-l border-white/25" />
            <span className="absolute top-2.5 right-2.5 h-3 w-3 border-t border-r border-white/25" />
            <span className="absolute bottom-2.5 left-2.5 h-3 w-3 border-b border-l border-white/25" />
            <span className="absolute bottom-2.5 right-2.5 h-3 w-3 border-b border-r border-white/25" />

            <span className="text-[10px] uppercase tracking-[0.22em] text-[#7F8287]">
              {ti.artworkPlaceholderTitle}
            </span>
            <span className="mt-2 font-display text-lg font-semibold uppercase tracking-[0.2em] text-[#D6D2C9]">
              {getLocalizedText(selectedPreset.label, locale)}
            </span>
            <p className="mt-2 max-w-xs text-xs leading-relaxed text-[#7F8287]">
              {ti.artworkPlaceholderNote}
            </p>
          </div>

          {/* Extra Configuration per Identity */}
          <div
            data-testid="identity-extra-config-box"
            className="border border-white/12 bg-[#0D0E10]/90 p-4"
          >
            <span className="block text-[11px] uppercase tracking-[0.18em] text-[#9A9E9F]">
              {ti.extraConfigTitle}
            </span>
            <p className="mt-1.5 min-h-[2.5rem] text-xs leading-relaxed text-[#8E9196]">
              {getLocalizedText(selectedPreset.extraConfig.summary, locale)}
            </p>

            <div className="mt-3">
              <span className="block text-[11px] uppercase tracking-[0.14em] text-[#B8B4AA]">
                {getLocalizedText(selectedPreset.extraConfig.originLabel, locale)}
              </span>
              <div
                className={`mt-2 grid gap-2 ${
                  selectedPreset.extraConfig.options.length >= 3
                    ? 'grid-cols-3'
                    : 'grid-cols-2'
                }`}
              >
                {selectedPreset.extraConfig.options.map((opt) => {
                  const selected = selectedExtraOpt.id === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={selected}
                      data-selected={selected ? 'true' : 'false'}
                      data-testid={`identity-extra-${opt.id}`}
                      onClick={() =>
                        onChangeProfile(
                          selectCreatorIdentity(
                            profile,
                            selectedPreset.id,
                            opt.id,
                            registry.presets,
                            registry.traits,
                            locale,
                            false
                          )
                        )
                      }
                      className={`border px-2 py-1.5 text-center text-xs transition-colors duration-150 cursor-pointer whitespace-nowrap truncate ${
                        selected
                          ? 'border-white/55 bg-white/[0.12] text-[#F4F1EA]'
                          : 'border-white/12 bg-[#090A0C] text-[#9A9E9F] hover:border-white/28 hover:text-[#E6E2D8]'
                      }`}
                    >
                      {getLocalizedText(opt.label, locale)}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right: 6 Identity Presets + Story + Initial Objective + Flags */}
        <div className="lg:col-span-7 flex flex-col">
          <span className="block text-xs font-medium uppercase tracking-[0.18em] text-[#9A9E9F]">
            {ti.sectionTitle}
          </span>

          <div className="mt-2.5 grid grid-cols-2 sm:grid-cols-3 gap-2">
            {registry.presets.presets.map((preset) => {
              const selected = profile.presetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={selected}
                  data-selected={selected ? 'true' : 'false'}
                  data-testid={`preset-${preset.id}`}
                  onClick={() =>
                    onChangeProfile(
                      selectCreatorIdentity(
                        profile,
                        preset.id,
                        preset.extraConfig.options[0]?.id,
                        registry.presets,
                        registry.traits,
                        locale,
                        true
                      )
                    )
                  }
                  className={`border px-3 py-2.5 text-left font-display text-xs font-semibold uppercase tracking-[0.14em] transition-colors duration-150 cursor-pointer ${
                    selected
                      ? isSevero
                        ? 'border-[#D94B38] bg-[#9E2A20]/25 text-[#FCEEEC]'
                        : 'border-white/55 bg-white/[0.12] text-[#F4F1EA]'
                      : 'border-white/12 bg-[#0D0E10] text-[#9A9E9F] hover:border-white/28 hover:text-[#E6E2D8]'
                  }`}
                >
                  {getLocalizedText(preset.label, locale)}
                </button>
              );
            })}
          </div>

          <div className="mt-4 space-y-3.5 border border-white/12 bg-[#0D0E10]/90 p-4">
            <div>
              <span className="text-[11px] uppercase tracking-[0.16em] text-[#8E9196]">
                {ti.storyLabel}
              </span>
              <p
                data-testid="preset-story"
                className="mt-1.5 text-xs leading-relaxed text-justify text-[#D6D2C9]"
              >
                {getLocalizedText(selectedPreset.story, locale)}
              </p>
            </div>

            <div className="border-t border-white/8 pt-3">
              <span className="text-[11px] uppercase tracking-[0.16em] text-[#8E9196]">
                {ti.objectiveLabel}
              </span>
              <p
                data-testid="preset-objective"
                className="mt-1.5 text-xs leading-relaxed text-[#ECE8DF]"
              >
                {profile.objective}
              </p>
            </div>

            <div className="border-t border-white/8 pt-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-[11px] uppercase tracking-[0.16em] text-[#8E9196]">
                  {ti.flagsLabel}
                </span>
                <span className="text-[10px] text-[#7F8287]">{ti.flagsDormantHint}</span>
              </div>
              <div
                data-testid="preset-flags-preview"
                className="mt-2 flex flex-wrap gap-1.5"
              >
                {Object.entries(profile.flags).map(([key, val]) => (
                  <span
                    key={key}
                    className="border border-white/12 bg-[#090A0C] px-2 py-0.5 font-mono-tabular text-[10px] text-[#A2A5AA]"
                  >
                    {key}: {String(val)}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-white/10 pt-4">
            <button
              type="button"
              onClick={onBack}
              className="border border-white/14 px-4 py-2.5 text-xs uppercase tracking-[0.14em] text-[#A2A5AA] transition-colors duration-150 hover:border-white/30 hover:text-[#ECE8DF] cursor-pointer whitespace-nowrap"
            >
              {t.back}
            </button>

            <button
              type="button"
              data-testid="identity-continue-traits"
              onClick={() => onContinueToTraits(profile)}
              className={`border px-5 py-2.5 font-display text-xs font-semibold uppercase tracking-[0.16em] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F4F1EA] cursor-pointer whitespace-nowrap ${
                isSevero
                  ? 'border-[#D94B38] bg-[#A82B1E]/35 text-[#FCEEEC] hover:bg-[#A82B1E]/55'
                  : 'border-white/35 bg-white/[0.08] text-[#F4F1EA] hover:bg-white/[0.15]'
              }`}
            >
              {ti.continueToTraitsAction}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
