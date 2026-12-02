import { useCallback, useEffect, useState } from 'react';
import { AdditionalRulesPanel } from './components/AdditionalRulesPanel';
import { AtmosphereCanvas } from './components/AtmosphereCanvas';
import { CharacterCreatorPanel } from './components/CharacterCreatorPanel';
import { DifficultyPanel } from './components/DifficultyPanel';
import { ExitPanel } from './components/ExitPanel';
import { LoadGamePanel } from './components/LoadGamePanel';
import { MainMenuSidebar, MenuSectionId } from './components/MainMenuSidebar';
import { SettingsPanel } from './components/SettingsPanel';
import { AdditionalRulesState, DifficultyId } from './data/difficulties';
import { getDefaultRulesForDifficulty } from './data/rules';
import { playMenuTone } from './game/audio';
import {
  CharacterBodyConfig,
  loadCharacterBody,
  saveCharacterBody,
} from './game/characterBody';
import { clearSaveSlot, loadSaveSlots, SaveSlotRecord } from './game/saves';
import { GameSettings, loadSettings, saveSettings } from './game/settings';
import { LOCALE_TEXTS } from './i18n/texts';

type NewGameStep = 'difficulty' | 'rules' | 'character';

function getInitialSectionFromQuery(): MenuSectionId {
  if (typeof window === 'undefined') return 'none';
  const params = new URLSearchParams(window.location.search);
  const auto = params.get('autostart');
  return auto === '1' || auto === 'character' ? 'new_game' : 'none';
}

function getInitialNewGameStepFromQuery(): NewGameStep {
  if (typeof window === 'undefined') return 'difficulty';
  const params = new URLSearchParams(window.location.search);
  return params.get('autostart') === 'character' ? 'character' : 'difficulty';
}

export default function App() {
  const [activeSection, setActiveSection] = useState<MenuSectionId>(getInitialSectionFromQuery);
  const [newGameStep, setNewGameStep] = useState<NewGameStep>(getInitialNewGameStepFromQuery);
  const [preCharacterStep, setPreCharacterStep] = useState<'difficulty' | 'rules'>('difficulty');
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyId>('normal');
  const [rules, setRules] = useState<AdditionalRulesState>(() =>
    getDefaultRulesForDifficulty('normal')
  );
  const [characterBody, setCharacterBody] = useState<CharacterBodyConfig>(() =>
    loadCharacterBody()
  );
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());
  const [saveSlots, setSaveSlots] = useState<SaveSlotRecord[]>(() => loadSaveSlots());
  const [selectedSaveSlot, setSelectedSaveSlot] = useState<number | null>(null);
  const [exited, setExited] = useState(false);

  const texts = LOCALE_TEXTS[settings.language];
  const isCharacterStage = activeSection === 'new_game' && newGameStep === 'character';

  // Keep <html lang> and document.title aligned with active language
  useEffect(() => {
    document.documentElement.lang = settings.language;
    document.title = texts.metaTitle;
  }, [settings.language, texts.metaTitle]);

  // Sync document.body.dataset.state for deterministic game shell state inspection
  useEffect(() => {
    if (exited) {
      document.body.dataset.state = 'exited';
      return;
    }
    if (activeSection === 'new_game') {
      if (newGameStep === 'character') {
        document.body.dataset.state = 'stage_1_character';
      } else if (newGameStep === 'rules') {
        document.body.dataset.state = 'menu_additional_rules';
      } else {
        document.body.dataset.state = 'menu_new_game';
      }
      return;
    }
    document.body.dataset.state = activeSection === 'none' ? 'title' : `menu_${activeSection}`;
  }, [activeSection, newGameStep, exited]);

  const handleCloseSection = useCallback(() => {
    playMenuTone('back', settings);
    if (activeSection === 'new_game') {
      if (newGameStep === 'character') {
        setNewGameStep(preCharacterStep);
        return;
      }
      if (newGameStep === 'rules') {
        setNewGameStep('difficulty');
        return;
      }
    }
    setActiveSection('none');
  }, [activeSection, newGameStep, preCharacterStep, settings]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (exited) {
        if (e.key === 'Enter' || e.key === 'Escape' || e.key === ' ') {
          e.preventDefault();
          setExited(false);
          setActiveSection('none');
        }
        return;
      }

      if (e.key === 'Escape' && activeSection !== 'none') {
        e.preventDefault();
        handleCloseSection();
        return;
      }

      if (
        (e.key === 'Enter' || e.key === ' ') &&
        activeSection === 'none' &&
        document.activeElement === document.body
      ) {
        e.preventDefault();
        playMenuTone('select', settings);
        setActiveSection('new_game');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeSection, exited, handleCloseSection, settings]);

  const handleSelectMenuSection = (section: Exclude<MenuSectionId, 'none'>) => {
    playMenuTone('select', settings);
    if (section === activeSection) {
      setActiveSection('none');
      return;
    }
    setActiveSection(section);
  };

  const handleSelectDifficulty = (id: DifficultyId) => {
    playMenuTone('select', settings);
    setSelectedDifficulty(id);
    setRules(getDefaultRulesForDifficulty(id));
  };

  const handleUpdateSettings = (next: GameSettings) => {
    const saved = saveSettings(next);
    setSettings(saved);
  };

  const handleUpdateCharacterBody = (next: CharacterBodyConfig) => {
    const saved = saveCharacterBody(next);
    setCharacterBody(saved);
  };

  const handleDeleteSaveSlot = (slotIndex: number) => {
    playMenuTone('back', settings);
    const updated = clearSaveSlot(saveSlots, slotIndex);
    setSaveSlots(updated);
    if (selectedSaveSlot === slotIndex) {
      setSelectedSaveSlot(null);
    }
  };

  if (exited) {
    return (
      <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#050607] px-6 text-center">
        <AtmosphereCanvas
          particlesEnabled={settings.atmosphericParticles}
          filmGrain={settings.filmGrain}
          reducedMotion={settings.reducedMotion}
        />
        <div className="vignette-overlay fixed inset-0 pointer-events-none" aria-hidden="true" />
        <main className="relative z-10 max-w-md border border-white/10 bg-[#08090B]/90 px-8 py-10">
          <h1 className="font-display text-xl font-semibold uppercase tracking-[0.35em] text-[#E6E2D8]">
            Strandkin
          </h1>
          <p className="mt-4 text-sm text-[#9A9E9F]">{texts.exit.endedMessage}</p>
          <button
            type="button"
            onClick={() => {
              playMenuTone('select', settings);
              setExited(false);
              setActiveSection('none');
            }}
            className="mt-7 border border-white/20 bg-white/[0.04] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-[#ECE8DF] transition-colors duration-150 hover:bg-white/[0.09] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C85A46] cursor-pointer whitespace-nowrap"
          >
            {texts.exit.returnToMenu}
          </button>
        </main>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen w-full flex-col lg:h-screen lg:flex-row lg:overflow-hidden bg-[#070809] text-[#E6E2D8]">
      <AtmosphereCanvas
        particlesEnabled={settings.atmosphericParticles}
        filmGrain={settings.filmGrain}
        reducedMotion={settings.reducedMotion}
      />

      <div className="vignette-overlay fixed inset-0 pointer-events-none" aria-hidden="true" />

      {!isCharacterStage && (
        <MainMenuSidebar
          texts={texts}
          activeSection={activeSection}
          onSelectSection={handleSelectMenuSection}
          onHoverItem={() => playMenuTone('hover', settings)}
        />
      )}

      <main className="relative z-10 flex flex-1 flex-col justify-between px-6 py-6 sm:px-10 lg:px-14 lg:py-8 overflow-y-auto">
        <div
          className={`flex flex-1 items-center ${
            isCharacterStage ? 'justify-center' : 'justify-center lg:justify-start'
          }`}
        >
          {activeSection === 'new_game' && newGameStep === 'difficulty' && (
            <DifficultyPanel
              texts={texts}
              selectedDifficulty={selectedDifficulty}
              emblemStyle={settings.emblemStyle}
              rules={rules}
              confirmedReady={false}
              onSelectDifficulty={handleSelectDifficulty}
              onSelectEmblemStyle={(style) => {
                playMenuTone('select', settings);
                handleUpdateSettings({ ...settings, emblemStyle: style });
              }}
              onProceedToRules={() => {
                playMenuTone('confirm', settings);
                setNewGameStep('rules');
              }}
              onContinueDirect={() => {
                playMenuTone('confirm', settings);
                setPreCharacterStep('difficulty');
                setNewGameStep('character');
              }}
              onEditSetup={() => {
                playMenuTone('back', settings);
                setNewGameStep('difficulty');
              }}
              onClose={() => {
                playMenuTone('back', settings);
                setActiveSection('none');
              }}
            />
          )}

          {activeSection === 'new_game' && newGameStep === 'rules' && (
            <AdditionalRulesPanel
              texts={texts}
              selectedDifficulty={selectedDifficulty}
              rules={rules}
              onChangeRules={(next) => {
                playMenuTone('select', settings);
                setRules(next);
              }}
              onResetDefaults={() => {
                playMenuTone('back', settings);
                setRules(getDefaultRulesForDifficulty(selectedDifficulty));
              }}
              onBackToDifficulty={() => {
                playMenuTone('back', settings);
                setNewGameStep('difficulty');
              }}
              onConfirmStart={() => {
                playMenuTone('confirm', settings);
                setPreCharacterStep('rules');
                setNewGameStep('character');
              }}
            />
          )}

          {isCharacterStage && (
            <CharacterCreatorPanel
              texts={texts}
              config={characterBody}
              selectedDifficulty={selectedDifficulty}
              reducedMotion={settings.reducedMotion}
              onChangeConfig={handleUpdateCharacterBody}
              onBack={() => {
                playMenuTone('back', settings);
                setNewGameStep(preCharacterStep);
              }}
            />
          )}

          {activeSection === 'load_game' && (
            <LoadGamePanel
              texts={texts}
              slots={saveSlots}
              selectedSlotIndex={selectedSaveSlot}
              onSelectSlot={(idx) => {
                playMenuTone('confirm', settings);
                setSelectedSaveSlot(idx);
              }}
              onDeleteSlot={handleDeleteSaveSlot}
              onClose={() => {
                playMenuTone('back', settings);
                setActiveSection('none');
              }}
            />
          )}

          {activeSection === 'settings' && (
            <SettingsPanel
              texts={texts}
              settings={settings}
              onUpdateSettings={handleUpdateSettings}
              onClose={() => {
                playMenuTone('back', settings);
                setActiveSection('none');
              }}
            />
          )}

          {activeSection === 'exit' && (
            <ExitPanel
              texts={texts}
              onConfirmExit={() => {
                playMenuTone('back', settings);
                setExited(true);
              }}
              onCancel={() => {
                playMenuTone('back', settings);
                setActiveSection('none');
              }}
            />
          )}
        </div>

        {settings.showControlHints && (
          <div className="mt-6 flex items-center justify-end text-xs tracking-[0.1em] text-[#8E9196]">
            <span>{texts.menu.controlHints}</span>
          </div>
        )}
      </main>
    </div>
  );
}
