import { IrreversibleRuleRef } from '../data/rules';
import { LocaleTexts } from '../i18n/texts';

interface IrreversibleConfirmCardProps {
  texts: LocaleTexts;
  irreversibleActive: IrreversibleRuleRef[];
  onCancel: () => void;
  onConfirm: () => void;
}

export function IrreversibleConfirmCard({
  texts,
  irreversibleActive,
  onCancel,
  onConfirm,
}: IrreversibleConfirmCardProps) {
  const t = texts.rules;

  return (
    <section
      aria-labelledby="irreversible-confirm-heading"
      className="w-full max-w-xl border border-[#C84232]/55 bg-[#090A0C]/95 p-7 sm:p-10"
    >
      <p className="text-xs uppercase tracking-[0.2em] text-[#E06453]">
        {t.irreversibleBadge}
      </p>
      <h2
        id="irreversible-confirm-heading"
        className="mt-2 font-display text-xl sm:text-2xl font-semibold uppercase tracking-[0.14em] text-[#F4E6E4]"
      >
        {t.confirmModalTitle}
      </h2>
      <p className="mt-4 text-sm leading-relaxed text-justify text-[#C9C5BC]">
        {t.confirmModalBody}
      </p>

      <ul className="mt-5 divide-y divide-white/10 border-y border-[#C84232]/30">
        {irreversibleActive.map((item) => {
          const optText =
            item.category === 'death'
              ? t.categories.death.options[item.id as keyof typeof t.categories.death.options]
              : t.categories.saving.options[item.id as keyof typeof t.categories.saving.options];
          const catTitle = t.categories[item.category].title;

          return (
            <li
              key={`${item.category}-${item.id}`}
              className="flex items-start justify-between gap-4 py-3.5 text-sm"
            >
              <div>
                <p className="font-medium text-[#F4E6E4]">{optText.label}</p>
                <p className="mt-0.5 text-xs text-[#A8A49B]">{catTitle}</p>
              </div>
              <span className="text-xs font-medium uppercase tracking-[0.14em] text-[#E85D4A] shrink-0">
                {t.irreversibleBadge}
              </span>
            </li>
          );
        })}
      </ul>

      <div className="mt-7 flex flex-wrap items-center justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="border border-white/18 px-5 py-2.5 text-xs uppercase tracking-[0.16em] text-[#D6D2C9] transition-colors duration-150 hover:bg-white/[0.06] cursor-pointer whitespace-nowrap"
        >
          {t.confirmModalCancel}
        </button>
        <button
          type="button"
          data-start="true"
          onClick={onConfirm}
          className="border border-[#D94B38] bg-[#A82B1E]/40 px-6 py-2.5 font-display text-xs font-semibold uppercase tracking-[0.18em] text-[#FCEEEC] transition-colors duration-150 hover:bg-[#A82B1E]/60 cursor-pointer whitespace-nowrap"
        >
          {t.confirmModalProceed}
        </button>
      </div>
    </section>
  );
}
