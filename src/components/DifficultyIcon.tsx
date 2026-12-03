import { DifficultyId } from '../data/difficulties';

interface DifficultyIconProps {
  difficulty: DifficultyId;
  selected: boolean;
  className?: string;
}

export function DifficultyIcon({
  difficulty,
  selected,
  className = 'h-10 w-10',
}: DifficultyIconProps) {
  const stateClass =
    difficulty === 'severo'
      ? selected
        ? 'opacity-100 text-[#E53E30]'
        : 'opacity-35 text-[#B44332]'
      : difficulty === 'punitivo'
        ? selected
          ? 'opacity-95 text-[#E58E3C]'
          : 'opacity-28 text-[#9A9C9F]'
        : selected
          ? 'opacity-95 text-[#F1EDE4]'
          : 'opacity-28 text-[#9A9C9F]';

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 transition-all duration-150 ${stateClass} ${className}`}
    >
      {/* Outer Diamond (Shared across all difficulties) */}
      <polygon
        points="24,4.5 43.5,24 24,43.5 4.5,24"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="miter"
      />

      {/* Stage 1 (Normal): Single diamond + closed eye with downward lashes */}
      {difficulty === 'normal' && (
        <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          <path d="M13.5 22.4 Q24 28.8 34.5 22.4" strokeWidth="1.75" />
          <line x1="15.4" y1="23.5" x2="13.9" y2="25.8" strokeWidth="1.5" />
          <line x1="18.1" y1="24.8" x2="17.0" y2="27.4" strokeWidth="1.5" />
          <line x1="21.0" y1="25.5" x2="20.5" y2="28.3" strokeWidth="1.5" />
          <line x1="24.0" y1="25.8" x2="24.0" y2="28.6" strokeWidth="1.5" />
          <line x1="27.0" y1="25.5" x2="27.5" y2="28.3" strokeWidth="1.5" />
          <line x1="29.9" y1="24.8" x2="31.0" y2="27.4" strokeWidth="1.5" />
          <line x1="32.6" y1="23.5" x2="34.1" y2="25.8" strokeWidth="1.5" />
        </g>
      )}

      {/* Stage 2 (Punitivo): Double diamond + half-open heavy-lidded eye */}
      {difficulty === 'punitivo' && (
        <g stroke="currentColor" strokeLinejoin="round">
          <polygon
            points="24,8.5 39.5,24 24,39.5 8.5,24"
            strokeWidth="1.55"
            strokeLinejoin="miter"
          />
          {/* Almond eye outline */}
          <path
            d="M12.5 24 Q24 14.8 35.5 24 Q24 33.2 12.5 24 Z"
            strokeWidth="1.65"
          />
          {/* Flat half-closed upper eyelid */}
          <line x1="12.5" y1="24" x2="35.5" y2="24" strokeWidth="1.65" />
          {/* Lower-half iris & pupil arcs beneath the eyelid */}
          <path d="M18.6 24 A5.4 5.4 0 0 0 29.4 24" strokeWidth="1.55" />
          <path d="M21.4 24 A2.6 2.6 0 0 0 26.6 24" strokeWidth="1.55" />
        </g>
      )}

      {/* Stage 3 (Severo): Double diamond + wide-open watching eye */}
      {difficulty === 'severo' && (
        <g stroke="currentColor" strokeLinejoin="round">
          <polygon
            points="24,8.5 39.5,24 24,39.5 8.5,24"
            strokeWidth="1.55"
            strokeLinejoin="miter"
          />
          {/* Almond eye aperture */}
          <path
            d="M12.5 24 Q24 14.6 35.5 24 Q24 33.4 12.5 24 Z"
            strokeWidth="1.65"
          />
          {/* Concentric iris and pupil circles */}
          <circle cx="24" cy="24" r="5.3" strokeWidth="1.55" />
          <circle cx="24" cy="24" r="2.4" strokeWidth="1.55" />
        </g>
      )}
    </svg>
  );
}
