import { useEffect, useRef } from 'react';
import { LocaleTexts } from '../i18n/texts';

export type MenuSectionId = 'none' | 'new_game' | 'load_game' | 'settings' | 'exit';

const MENU_SECTION_IDS: readonly Exclude<MenuSectionId, 'none'>[] = [
  'new_game',
  'load_game',
  'settings',
  'exit',
] as const;

interface MainMenuSidebarProps {
  texts: LocaleTexts;
  activeSection: MenuSectionId;
  onSelectSection: (section: Exclude<MenuSectionId, 'none'>) => void;
  onHoverItem?: () => void;
}

export function MainMenuSidebar({
  texts,
  activeSection,
  onSelectSection,
  onHoverItem,
}: MainMenuSidebarProps) {
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const menuItems = [
    { id: 'new_game' as const, label: texts.menu.newGame },
    { id: 'load_game' as const, label: texts.menu.loadGame },
    { id: 'settings' as const, label: texts.menu.settings },
    { id: 'exit' as const, label: texts.menu.exit },
  ];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      const activeIndex = MENU_SECTION_IDS.findIndex((id) => id === activeSection);
      const focusedIndex = buttonRefs.current.findIndex((el) => el === document.activeElement);
      const currentIndex = focusedIndex >= 0 ? focusedIndex : activeIndex;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        const nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % MENU_SECTION_IDS.length;
        buttonRefs.current[nextIndex]?.focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const prevIndex =
          currentIndex <= 0 ? MENU_SECTION_IDS.length - 1 : currentIndex - 1;
        buttonRefs.current[prevIndex]?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeSection]);

  return (
    <aside
      aria-label={texts.menu.ariaNav}
      className="relative z-10 flex w-full shrink-0 flex-col justify-between bg-[#070809]/92 lg:h-full lg:w-[360px] xl:w-[400px] lg:border-r lg:border-white/14"
    >
      <div className="flex flex-col pt-10 lg:pt-14">
        <div className="px-7 pb-8 lg:px-10 lg:pb-10">
          <h1 className="font-display title-phosphor text-[1.65rem] sm:text-[1.9rem] font-semibold uppercase tracking-[0.42em] text-[#F1EDE4] whitespace-nowrap">
            Strandkin
          </h1>
          <div className="mt-4 h-px w-44 bg-white/20" aria-hidden="true" />
          <p className="mt-3 text-xs tracking-[0.14em] uppercase text-[#A0A3A8]">
            {texts.subtitle}
          </p>
        </div>

        <nav aria-label={texts.menu.ariaItems} className="mt-2 flex flex-col border-b border-white/12">
          {menuItems.map((item, idx) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  buttonRefs.current[idx] = el;
                }}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onMouseEnter={() => onHoverItem?.()}
                onClick={() => onSelectSection(item.id)}
                className={`group relative flex w-full items-center justify-between border-t border-white/12 px-7 py-5 lg:px-10 lg:py-6 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-[#C85A46] cursor-pointer ${
                  isActive
                    ? 'bg-white/[0.045] text-[#F4F1EA]'
                    : 'text-[#A6A8AC] hover:bg-white/[0.025] hover:text-[#ECE8DF]'
                }`}
              >
                <span className="font-display text-sm sm:text-[0.95rem] font-medium uppercase tracking-[0.22em] whitespace-nowrap">
                  {item.label}
                </span>
                <span
                  aria-hidden="true"
                  className={`font-mono-tabular text-xs transition-opacity duration-150 ${
                    isActive
                      ? 'opacity-100 text-[#C85A46]'
                      : 'opacity-0 group-hover:opacity-60 text-[#B8B4AA]'
                  }`}
                >
                  —
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
