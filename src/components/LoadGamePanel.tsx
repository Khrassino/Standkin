import { SaveSlotRecord } from '../game/saves';
import { LocaleTexts } from '../i18n/texts';

interface LoadGamePanelProps {
  texts: LocaleTexts;
  slots: SaveSlotRecord[];
  selectedSlotIndex: number | null;
  onSelectSlot: (slotIndex: number) => void;
  onDeleteSlot: (slotIndex: number) => void;
  onClose: () => void;
}

export function LoadGamePanel({
  texts,
  slots,
  selectedSlotIndex,
  onSelectSlot,
  onDeleteSlot,
  onClose,
}: LoadGamePanelProps) {
  const t = texts.loadGame;
  const hasOccupied = slots.some((slot) => slot.occupied);

  return (
    <section
      aria-labelledby="load-game-heading"
      className="w-full max-w-2xl border border-white/12 bg-[#090A0C]/92 p-7 sm:p-10"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#9A9E9F]">
            {t.kicker}
          </p>
          <h2
            id="load-game-heading"
            className="mt-2 font-display text-2xl font-semibold uppercase tracking-[0.16em] text-[#F1EDE4]"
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

      <div className="mt-7 divide-y divide-white/10 border-y border-white/12">
        {slots.map((slot) => {
          const isSelected = selectedSlotIndex === slot.slotIndex;
          const difficultyName = slot.difficulty
            ? texts.difficulty.presets[slot.difficulty].name
            : null;

          return (
            <div
              key={slot.slotIndex}
              className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-5 px-3 transition-colors duration-150 ${
                isSelected ? 'bg-white/[0.04]' : ''
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-3">
                  <span className="font-mono-tabular text-xs uppercase tracking-[0.16em] text-[#8E9196]">
                    {t.slotPrefix} 0{slot.slotIndex}
                  </span>
                  {slot.occupied ? (
                    <span className="font-display text-sm font-medium uppercase tracking-[0.14em] text-[#ECE8DF]">
                      {slot.survivorName}
                    </span>
                  ) : (
                    <span className="text-sm text-[#7F8287]">{t.emptySlot}</span>
                  )}
                </div>

                {slot.occupied && (
                  <p className="mt-1.5 text-xs text-[#9A9C9F]">
                    <span>
                      {t.difficultyLabel}: {difficultyName}
                    </span>
                    <span className="mx-2" aria-hidden="true">
                      ·
                    </span>
                    <span className="font-mono-tabular">
                      {t.daysSurvivedLabel}: {slot.daysSurvived}
                    </span>
                    {slot.runData && (
                      <>
                        <span className="mx-2" aria-hidden="true">
                          ·
                        </span>
                        <span className="font-mono-tabular text-[#8E9196]">
                          ({Math.round(slot.runData.world.x)}, {Math.round(slot.runData.world.y)})
                        </span>
                      </>
                    )}
                  </p>
                )}
              </div>

              {slot.occupied && (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    data-testid={`load-slot-${slot.slotIndex}`}
                    onClick={() => onSelectSlot(slot.slotIndex)}
                    className="border border-white/20 bg-white/[0.05] px-4 py-2 text-xs uppercase tracking-[0.15em] text-[#F1EDE4] transition-colors duration-150 hover:bg-white/[0.12] cursor-pointer whitespace-nowrap"
                  >
                    {t.load}
                  </button>
                  <button
                    type="button"
                    aria-label={`${t.deleteAriaPrefix} 0${slot.slotIndex}`}
                    onClick={() => onDeleteSlot(slot.slotIndex)}
                    className="border border-white/10 px-3 py-2 text-xs uppercase tracking-[0.15em] text-[#9A9E9F] transition-colors duration-150 hover:border-[#C85A46]/60 hover:text-[#C85A46] cursor-pointer whitespace-nowrap"
                  >
                    {t.delete}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {!hasOccupied && (
        <p className="mt-6 text-xs leading-relaxed text-[#8E9196]">{t.emptyHint}</p>
      )}
    </section>
  );
}
