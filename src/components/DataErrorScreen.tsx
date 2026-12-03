import { ContentValidationErrorPayload } from '../game/dataValidator';
import { LocaleTexts } from '../i18n/texts';

interface DataErrorScreenProps {
  error: ContentValidationErrorPayload;
  texts: LocaleTexts;
  onRetry: () => void;
}

export function DataErrorScreen({ error, texts, onRetry }: DataErrorScreenProps) {
  const t = texts.dataError;

  return (
    <div
      data-testid="data-validation-error"
      className="relative flex min-h-screen w-full items-center justify-center bg-[#070809] px-6 text-[#E6E2D8]"
    >
      <div className="vignette-overlay fixed inset-0 pointer-events-none" aria-hidden="true" />
      <main
        role="alert"
        className="relative z-10 w-full max-w-xl border border-[#C84232]/60 bg-[#090A0C]/95 p-8"
      >
        <p className="text-xs uppercase tracking-[0.22em] text-[#E85D4A]">{t.kicker}</p>
        <h1 className="mt-2 font-display text-2xl font-semibold uppercase tracking-[0.16em] text-[#F1EDE4]">
          {t.heading}
        </h1>

        <dl className="mt-6 space-y-3 border-y border-white/12 py-5 text-sm">
          <div className="flex flex-col gap-1 sm:flex-row sm:gap-4">
            <dt className="w-28 shrink-0 text-xs uppercase tracking-[0.16em] text-[#9A9E9F]">
              {t.fileLabel}
            </dt>
            <dd
              data-testid="error-file"
              className="font-mono-tabular text-[#FCEEEC] break-all"
            >
              {error.file}
            </dd>
          </div>
          <div className="flex flex-col gap-1 sm:flex-row sm:gap-4">
            <dt className="w-28 shrink-0 text-xs uppercase tracking-[0.16em] text-[#9A9E9F]">
              {t.fieldLabel}
            </dt>
            <dd
              data-testid="error-field"
              className="font-mono-tabular text-[#E85D4A] break-all"
            >
              {error.field}
            </dd>
          </div>
          <div className="flex flex-col gap-1 sm:flex-row sm:gap-4">
            <dt className="w-28 shrink-0 text-xs uppercase tracking-[0.16em] text-[#9A9E9F]">
              {t.detailLabel}
            </dt>
            <dd data-testid="error-message" className="text-[#D6D2C9] leading-relaxed">
              {error.message}
            </dd>
          </div>
        </dl>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onRetry}
            className="border border-white/25 bg-white/[0.06] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#F1EDE4] transition-colors duration-150 hover:bg-white/[0.12] cursor-pointer"
          >
            {t.retryButton}
          </button>
        </div>
      </main>
    </div>
  );
}
