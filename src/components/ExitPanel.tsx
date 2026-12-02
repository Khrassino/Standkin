import { LocaleTexts } from '../i18n/texts';

interface ExitPanelProps {
  texts: LocaleTexts;
  onConfirmExit: () => void;
  onCancel: () => void;
}

export function ExitPanel({ texts, onConfirmExit, onCancel }: ExitPanelProps) {
  const t = texts.exit;

  return (
    <section
      aria-labelledby="exit-heading"
      className="w-full max-w-md border border-white/12 bg-[#090A0C]/92 p-7 sm:p-9"
    >
      <p className="text-xs uppercase tracking-[0.2em] text-[#9A9E9F]">
        {t.kicker}
      </p>
      <h2
        id="exit-heading"
        className="mt-2 font-display text-xl font-semibold uppercase tracking-[0.16em] text-[#F1EDE4]"
      >
        {t.heading}
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-[#A2A5AA]">{t.body}</p>

      <div className="mt-7 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onConfirmExit}
          className="border border-[#C85A46] bg-[#9E3B2B]/25 px-5 py-2.5 font-display text-xs font-semibold uppercase tracking-[0.16em] text-[#F4F1EA] transition-colors duration-150 hover:bg-[#9E3B2B]/45 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F4F1EA] cursor-pointer whitespace-nowrap"
        >
          {t.confirm}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="border border-white/18 px-5 py-2.5 text-xs uppercase tracking-[0.16em] text-[#D6D2C9] transition-colors duration-150 hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C85A46] cursor-pointer whitespace-nowrap"
        >
          {t.cancel}
        </button>
      </div>
    </section>
  );
}
