import { DifficultyId } from '../data/difficulties';

export type DifficultyEmblemStyle = 'ring' | 'skull' | 'wild';

interface DifficultyIconProps {
  difficulty: DifficultyId;
  selected: boolean;
  emblemStyle?: DifficultyEmblemStyle;
  className?: string;
}

export function DifficultyIcon({
  difficulty,
  selected,
  emblemStyle = 'skull',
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
          : 'opacity-25 text-[#9A9C9F]'
        : selected
          ? 'opacity-95 text-[#F1EDE4]'
          : 'opacity-25 text-[#9A9C9F]';

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 transition-all duration-150 ${stateClass} ${className}`}
    >
      {/* Ring style outer dotted circle on Severo */}
      {emblemStyle === 'ring' && difficulty === 'severo' && (
        <circle
          cx="24"
          cy="24"
          r="19"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeDasharray="1.8 2.4"
          strokeLinecap="round"
        />
      )}

      {/* Outer Diamond (Shared base across all difficulties & styles) */}
      <polygon
        points="24,5 43,24 24,43 5,24"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="miter"
      />

      {/* Stage 1 (Normal) */}
      {difficulty === 'normal' &&
        (emblemStyle === 'wild' ? (
          /* Larger, bolder organic branch / sprout rising across and above the diamond */
          <path
            fill="currentColor"
            d="M32.4 37.8 C33.1 39.0 31.5 40.2 30.4 39.0 C26.8 33.4 23.2 27.7 19.3 22.8 C17.1 20.1 14.9 17.8 13.1 16.0 C15.1 17.1 17.1 18.8 18.9 20.6 C18.1 17.1 17.0 12.6 14.9 9.2 C13.5 6.8 11.7 5.2 9.8 4.2 C12.4 4.8 14.9 6.6 16.8 9.6 C18.9 13.0 19.6 17.1 21.1 20.5 C25.2 26.2 29.0 32.1 32.4 37.8 Z"
          />
        ) : (
          <line
            x1="24"
            y1="13"
            x2="24"
            y2="35"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        ))}

      {/* Stage 2 (Punitivo) */}
      {difficulty === 'punitivo' && (
        <>
          <polygon
            points="24,9 39,24 24,39 9,24"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="miter"
          />

          {emblemStyle === 'skull' ? (
            <>
              {/* Double-headed vertical arrow */}
              <line
                x1="24"
                y1="12.5"
                x2="24"
                y2="35.5"
                stroke="currentColor"
                strokeWidth="1.75"
              />
              <polyline
                points="20.6,16 24,12.4 27.4,16"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="miter"
              />
              <polyline
                points="20.6,32 24,35.6 27.4,32"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="miter"
              />
            </>
          ) : emblemStyle === 'wild' ? (
            <>
              {/* Larger crossed hunting arrows extending clearly beyond diamond corners */}
              <line
                x1="37.4"
                y1="37.4"
                x2="9.4"
                y2="9.4"
                stroke="currentColor"
                strokeWidth="1.95"
              />
              <path
                fill="currentColor"
                d="M3.4 3.4 L13.0 7.6 L10.0 10.0 L7.6 13.0 Z"
              />
              <path
                fill="currentColor"
                fillRule="evenodd"
                clipRule="evenodd"
                d="M33.2 33.2 L41.5 36.2 L44.2 44.2 L39.2 40.9 L40.8 44.8 L34.4 41.6 Z M36.8 35.9 L39.8 37.1 L40.8 39.9 L37.7 37.9 Z"
              />

              <line
                x1="10.6"
                y1="37.4"
                x2="38.6"
                y2="9.4"
                stroke="currentColor"
                strokeWidth="1.95"
              />
              <path
                fill="currentColor"
                d="M44.6 3.4 L35.0 7.6 L38.0 10.0 L40.4 13.0 Z"
              />
              <path
                fill="currentColor"
                fillRule="evenodd"
                clipRule="evenodd"
                d="M14.8 33.2 L6.5 36.2 L3.8 44.2 L8.8 40.9 L7.2 44.8 L13.6 41.6 Z M11.2 35.9 L8.2 37.1 L7.2 39.9 L10.3 37.9 Z"
              />
            </>
          ) : (
            <>
              {/* Crossed lines variant */}
              <line
                x1="24"
                y1="12"
                x2="24"
                y2="36"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
              <line
                x1="16.5"
                y1="16.5"
                x2="31.5"
                y2="31.5"
                stroke="currentColor"
                strokeWidth="1.6"
              />
              <line
                x1="31.5"
                y1="16.5"
                x2="16.5"
                y2="31.5"
                stroke="currentColor"
                strokeWidth="1.6"
              />
            </>
          )}
        </>
      )}

      {/* Stage 3 (Severo) */}
      {difficulty === 'severo' && (
        <>
          <polygon
            points="24,9 39,24 24,39 9,24"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="miter"
          />

          {emblemStyle === 'skull' ? (
            <>
              {/* Top & bottom inward/outward arrows */}
              <line
                x1="24"
                y1="12.4"
                x2="24"
                y2="17"
                stroke="currentColor"
                strokeWidth="1.6"
              />
              <polyline
                points="21,15.4 24,12.2 27,15.4"
                stroke="currentColor"
                strokeWidth="1.6"
              />
              <line
                x1="24"
                y1="31"
                x2="24"
                y2="35.6"
                stroke="currentColor"
                strokeWidth="1.6"
              />
              <polyline
                points="21,32.6 24,35.8 27,32.6"
                stroke="currentColor"
                strokeWidth="1.6"
              />

              {/* Diagonal inward ticks from inner diamond edges */}
              <line x1="16.5" y1="16.5" x2="19" y2="19" stroke="currentColor" strokeWidth="1.5" />
              <line x1="31.5" y1="16.5" x2="29" y2="19" stroke="currentColor" strokeWidth="1.5" />
              <line x1="16.5" y1="31.5" x2="19" y2="29" stroke="currentColor" strokeWidth="1.5" />
              <line x1="31.5" y1="31.5" x2="29" y2="29" stroke="currentColor" strokeWidth="1.5" />

              {/* Center skull silhouette with even-odd cutouts for eyes & nose */}
              <path
                fill="currentColor"
                fillRule="evenodd"
                clipRule="evenodd"
                d="M19.2 23.2 C19.2 19.7 21.3 18.3 24 18.3 C26.7 18.3 28.8 19.7 28.8 23.2 C28.8 24.8 27.9 25.8 27.3 26.5 L27.3 28.9 L26.2 28.9 L26.2 27.5 L25.2 27.5 L25.2 29.1 L24 29.1 L24 27.5 L22.8 27.5 L22.8 29.1 L21.8 29.1 L21.8 27.5 L20.8 27.5 L20.8 28.9 L19.7 28.9 L19.7 26.5 C19.3 25.8 19.2 24.8 19.2 23.2 Z M20.9 23.5 a1.25 1.35 0 1 0 2.5 0 a1.25 1.35 0 1 0 -2.5 0 Z M24.6 23.5 a1.25 1.35 0 1 0 2.5 0 a1.25 1.35 0 1 0 -2.5 0 Z M24 24.7 L23.2 26.3 L24.8 26.3 Z"
              />
            </>
          ) : emblemStyle === 'wild' ? (
            <>
              {/* Larger, bolder diagonal claw slashes extending beyond the diamonds */}
              <path
                fill="currentColor"
                d="M22.2 8.2 C19.2 13.9 17.0 19.8 15.6 26.1 L13.4 35.4 C12.8 29.6 13.4 23.0 15.6 17.0 C17.3 12.6 19.5 9.8 22.2 8.2 Z"
              />
              <path
                fill="currentColor"
                d="M35.2 3.0 C31.8 10.2 28.6 18.4 25.6 27.2 L20.0 38.6 L13.8 45.4 C15.9 37.5 18.4 28.6 21.6 20.6 C24.8 12.7 29.6 6.6 35.2 3.0 Z"
              />
              <path
                fill="currentColor"
                d="M41.0 13.8 C37.8 19.2 34.4 25.9 30.6 33.1 L24.2 40.8 C26.0 34.6 28.6 28.0 32.3 22.1 C35.0 17.9 37.9 15.2 41.0 13.8 Z"
              />
            </>
          ) : (
            <>
              {/* Ring + spokes + center hollow ring */}
              <line x1="24" y1="12" x2="24" y2="20.6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
              <line x1="24" y1="27.4" x2="24" y2="36" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
              <line x1="16.5" y1="16.5" x2="21.6" y2="21.6" stroke="currentColor" strokeWidth="1.6" />
              <line x1="26.4" y1="26.4" x2="31.5" y2="31.5" stroke="currentColor" strokeWidth="1.6" />
              <line x1="31.5" y1="16.5" x2="26.4" y2="21.6" stroke="currentColor" strokeWidth="1.6" />
              <line x1="21.6" y1="26.4" x2="16.5" y2="31.5" stroke="currentColor" strokeWidth="1.6" />
              <circle cx="24" cy="24" r="3.4" stroke="currentColor" strokeWidth="1.7" />
            </>
          )}
        </>
      )}
    </svg>
  );
}
