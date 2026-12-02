import {
  DeathRuleId,
  DifficultyId,
  ItemsOnDeathRuleId,
  SavingRuleId,
} from '../data/difficulties';

export type LocaleId = 'pt-BR' | 'en';

export interface DifficultyTextBundle {
  name: string;
  description: string;
  tableValues: {
    supplies: string;
    threats: string;
    health: string;
    sanity: string;
    events: string;
  };
}

export interface LocaleTexts {
  metaTitle: string;
  subtitle: string;
  menu: {
    ariaNav: string;
    ariaItems: string;
    newGame: string;
    loadGame: string;
    settings: string;
    exit: string;
    controlHints: string;
  };
  difficulty: {
    kicker: string;
    heading: string;
    back: string;
    customBadge: string;
    footnote: string;
    continueToRules: string;
    continueDirect: string;
    emblemLabel: string;
    emblemStyles: {
      ring: string;
      skull: string;
      wild: string;
    };
    readyKicker: string;
    readyLabel: string;
    readyNextStage: string;
    readyRulesSummaryTitle: string;
    changeSettings: string;
    returnToMenu: string;
    rows: {
      supplies: string;
      threats: string;
      health: string;
      mental: string;
      events: string;
    };
    rowTooltips: {
      supplies: string;
      threats: string;
      health: string;
      mental: string;
      events: string;
    };
    presets: Record<DifficultyId, DifficultyTextBundle>;
  };
  rules: {
    kicker: string;
    heading: string;
    backToDifficulty: string;
    baseLabel: string;
    customLabel: string;
    resetToDefaults: string;
    irreversibleBadge: string;
    startAction: string;
    confirmModalTitle: string;
    confirmModalBody: string;
    confirmModalProceed: string;
    confirmModalCancel: string;
    categories: {
      death: {
        title: string;
        options: Record<DeathRuleId, { label: string; description: string }>;
      };
      itemsOnDeath: {
        title: string;
        options: Record<ItemsOnDeathRuleId, { label: string; description: string }>;
      };
      saving: {
        title: string;
        options: Record<SavingRuleId, { label: string; description: string }>;
      };
    };
  };
  loadGame: {
    kicker: string;
    heading: string;
    back: string;
    slotPrefix: string;
    emptySlot: string;
    difficultyLabel: string;
    daysSurvivedLabel: string;
    load: string;
    delete: string;
    deleteAriaPrefix: string;
    emptyHint: string;
  };
  settings: {
    kicker: string;
    heading: string;
    back: string;
    audioSection: string;
    masterVolume: string;
    ambientVolume: string;
    sfxVolume: string;
    atmosphereSection: string;
    language: string;
    languageOptions: Record<LocaleId, string>;
    filmGrain: string;
    atmosphericParticles: string;
    reducedMotion: string;
    mouseSensitivity: string;
    controlHints: string;
    enabled: string;
    disabled: string;
    resetDefaults: string;
    savedNotice: string;
    saveButton: string;
  };
  exit: {
    kicker: string;
    heading: string;
    body: string;
    confirm: string;
    cancel: string;
    endedMessage: string;
    returnToMenu: string;
  };
  character: {
    kicker: string;
    heading: string;
    back: string;
    bodyTypeLabel: string;
    bodyTypes: {
      male: string;
      female: string;
    };
    proportionsSection: string;
    sliders: {
      shoulderSize: string;
      torsoWidth: string;
      torsoLength: string;
      handSize: string;
      headSize: string;
      breastSize: string;
      chestSize: string;
    };
    portraitFrameTitle: string;
    followCursorOn: string;
    frontViewOnly: string;
    canvasHintRotate: string;
    canvasHintFront: string;
    anatomyNote: string;
    resetDefaults: string;
    confirmAction: string;
    savedNotice: string;
  };
}

export const LOCALE_TEXTS: Record<LocaleId, LocaleTexts> = {
  'pt-BR': {
    metaTitle: 'Strandkin — Sobrevivência Hardcore Top-Down',
    subtitle: 'Sobrevivência Hardcore Top-Down',
    menu: {
      ariaNav: 'Menu principal',
      ariaItems: 'Opções do jogo',
      newGame: 'Novo Jogo',
      loadGame: 'Carregar Jogo',
      settings: 'Configurações',
      exit: 'Sair',
      controlHints: 'Setas ou Mouse para navegar · Enter para selecionar · Esc para voltar',
    },
    difficulty: {
      kicker: 'Novo Jogo',
      heading: 'Escolha a Dificuldade',
      back: 'Voltar',
      customBadge: 'Personalizado',
      footnote: 'O tratamento específico é necessário em todos os níveis de dificuldade.',
      continueToRules: 'Regras Adicionais',
      continueDirect: 'Continuar',
      emblemLabel: 'Emblema',
      emblemStyles: {
        ring: 'I · Anel',
        skull: 'II · Crânio',
        wild: 'III · Garras',
      },
      readyKicker: 'Novo Jogo · Preparação',
      readyLabel: 'Dificuldade',
      readyNextStage:
        'A personalização de sobrevivente em visão top-down (Etapa 1) será habilitada a seguir para esta jornada.',
      readyRulesSummaryTitle: 'Regras definidas',
      changeSettings: 'Alterar Dificuldade e Regras',
      returnToMenu: 'Voltar ao Menu',
      rows: {
        supplies: 'Escassez de suprimentos',
        threats: 'Ameaças (animais e invasores)',
        health: 'Saúde (lesões, picadas e infecções)',
        mental: 'Mental',
        events: 'Eventos (clima e invasões)',
      },
      rowTooltips: {
        supplies:
          'Define a frequência de comida, água, ferramentas, munição e remédios encontrados na ilha.',
        threats:
          'Ajusta o alcance de detecção, a velocidade de reação e o dano de animais e invasores.',
        health:
          'Determina a velocidade com que lesões, picadas e infecções se agravam e se tornam fatais.',
        mental:
          'Indica o quanto medo, solidão, escuridão e cansaço desgastam sua estabilidade psicológica.',
        events:
          'Controla o tempo de aviso prévio antes da chegada de temporais extremos e invasões.',
      },
      presets: {
        normal: {
          name: 'Normal',
          description:
            'A ilha cobra, mas dá tempo para aprender. Você enfrenta fome, sede e cansaço, trata picadas e ferimentos e respeita os animais. A mente se recupera com descanso, e as ameaças dão tempo para agir.',
          tableValues: {
            supplies: 'Moderada (100%)',
            threats: 'Previsíveis (1,0×)',
            health: 'Progressão lenta',
            sanity: 'Resiliente',
            events: 'Preparação ampla',
          },
        },
        punitivo: {
          name: 'Punitivo',
          description:
            'Os animais caçam, qualquer picada vira risco e o medo e a solidão corroem a mente. O clima muda sem pedir licença, os invasores chegam antes do esperado e cada escolha passa a pesar.',
          tableValues: {
            supplies: 'Alta (60%)',
            threats: 'Agressivas (1,4×)',
            health: 'Progressão rápida',
            sanity: 'Desgasta fácil',
            events: 'Preparação curta',
          },
        },
        severo: {
          name: 'Severo',
          description:
            'O corpo falha depressa, e a mente falha junto. O frio, o calor e o escuro não esperam, e predadores e invasores chegam sem aviso. Quem não cuida de si e dos seus não vê a próxima estação.',
          tableValues: {
            supplies: 'Extrema (30%)',
            threats: 'Implacáveis (1,8×)',
            health: 'Progressão veloz',
            sanity: 'Frágil',
            events: 'Preparação mínima',
          },
        },
      },
    },
    rules: {
      kicker: 'Novo Jogo · Regras Adicionais',
      heading: 'Regras da Incursão',
      backToDifficulty: 'Voltar',
      baseLabel: 'Base',
      customLabel: 'Personalizado',
      resetToDefaults: 'Restaurar padrão da dificuldade',
      irreversibleBadge: 'Irreversível',
      startAction: 'Confirmar e Prosseguir',
      confirmModalTitle: 'Confirmar Regras Irreversíveis',
      confirmModalBody:
        'As seguintes regras marcadas como irreversíveis não poderão ser alteradas depois do início da partida:',
      confirmModalProceed: 'Confirmar e Iniciar',
      confirmModalCancel: 'Revisar Regras',
      categories: {
        death: {
          title: 'Morte',
          options: {
            last_save: {
              label: 'Último salvamento',
              description: 'Retorna ao ponto salvo mais recente ao morrer.',
            },
            respawn_shelter: {
              label: 'Renascer em abrigo',
              description: 'Desperta novamente em um abrigo seguro após a queda.',
            },
            successor: {
              label: 'Sucessor',
              description: 'O mundo persiste e você assume um novo sobrevivente.',
            },
            permanent: {
              label: 'Morte permanente',
              description: 'A morte encerra definitivamente esta jornada e o registro é perdido.',
            },
          },
        },
        itemsOnDeath: {
          title: 'Itens ao morrer',
          options: {
            keep: {
              label: 'Manter',
              description: 'Preserva seu inventário ao retornar.',
            },
            lose_part: {
              label: 'Perder parte',
              description: 'Parte dos suprimentos e equipamentos se perde na queda.',
            },
            drop_on_body: {
              label: 'Deixar no corpo',
              description: 'Todo o inventário permanece no corpo no local da morte.',
            },
          },
        },
        saving: {
          title: 'Salvamento',
          options: {
            free: {
              label: 'Livre',
              description: 'Permite salvar manualmente a qualquer momento seguro.',
            },
            shelters: {
              label: 'Em abrigos',
              description: 'Só é possível salvar dentro de abrigos estabelecidos.',
            },
            on_sleep: {
              label: 'Ao dormir',
              description: 'O progresso é salvo apenas durante o descanso.',
            },
            auto_single: {
              label: 'Automático e único',
              description:
                'Salva automaticamente em um único registro contínuo, impedindo retornar a pontos anteriores.',
            },
          },
        },
      },
    },
    loadGame: {
      kicker: 'Registros Locais',
      heading: 'Carregar Jogo',
      back: 'Voltar',
      slotPrefix: 'Slot',
      emptySlot: 'Vazio — Nenhum registro salvo',
      difficultyLabel: 'Dificuldade',
      daysSurvivedLabel: 'Dias sobrevividos',
      load: 'Carregar',
      delete: 'Excluir',
      deleteAriaPrefix: 'Excluir Slot',
      emptyHint:
        'Nenhuma jornada foi registrada neste dispositivo ainda. Inicie um novo jogo para criar seu primeiro registro de sobrevivência.',
    },
    settings: {
      kicker: 'Preferências',
      heading: 'Configurações',
      back: 'Voltar',
      audioSection: 'Áudio',
      masterVolume: 'Volume Geral',
      ambientVolume: 'Volume Ambiente',
      sfxVolume: 'Efeitos Sonoros',
      atmosphereSection: 'Idioma, Atmosfera e Controles',
      language: 'Idioma',
      languageOptions: {
        'pt-BR': 'Português (BR)',
        en: 'English',
      },
      filmGrain: 'Grão Cinematográfico',
      atmosphericParticles: 'Partículas de Cinza',
      reducedMotion: 'Reduzir Movimento',
      mouseSensitivity: 'Sensibilidade da Mira',
      controlHints: 'Dicas de Teclado',
      enabled: 'Ativado',
      disabled: 'Desativado',
      resetDefaults: 'Restaurar Padrões',
      savedNotice: 'Configurações salvas',
      saveButton: 'Salvar Configurações',
    },
    exit: {
      kicker: 'Encerrar',
      heading: 'Sair de Strandkin?',
      body: 'Suas preferências locais permanecem salvas neste dispositivo.',
      confirm: 'Confirmar Saída',
      cancel: 'Cancelar',
      endedMessage: 'Sessão encerrada.',
      returnToMenu: 'Retornar ao Menu',
    },
    character: {
      kicker: 'Etapa 1 · Base Corporal',
      heading: 'Criar Sobrevivente',
      back: 'Voltar',
      bodyTypeLabel: 'Biotipo',
      bodyTypes: {
        male: 'Masculino',
        female: 'Feminino',
      },
      proportionsSection: 'Proporções do Corpo',
      sliders: {
        shoulderSize: 'Tamanho dos ombros',
        torsoWidth: 'Largura do tronco',
        torsoLength: 'Comprimento do tronco',
        handSize: 'Tamanho das mãos',
        headSize: 'Tamanho da cabeça',
        breastSize: 'Tamanho dos seios',
        chestSize: 'Tamanho do peitoral',
      },
      portraitFrameTitle: 'Moldura Facial',
      followCursorOn: 'Seguir Cursor',
      frontViewOnly: 'Vista Frontal',
      canvasHintRotate: 'Mova o mouse sobre o corpo para girar a mira top-down',
      canvasHintFront: 'Vista frontal travada para ajuste fino de proporções',
      anatomyNote:
        'Visão top-down sem braços, pernas ou pés — apenas cabeça, tronco e mãos flutuantes. A moldura facial e os detalhes de rosto, pelos e roupas serão integrados nas próximas etapas.',
      resetDefaults: 'Restaurar Padrão',
      confirmAction: 'Confirmar Base Corporal',
      savedNotice:
        'Base corporal salva para esta jornada. Cabelo, barba, rosto, tom de pele e roupas iniciais serão adicionados a seguir.',
    },
  },
  en: {
    metaTitle: 'Strandkin — Hardcore Top-Down Survival',
    subtitle: 'Hardcore Top-Down Survival',
    menu: {
      ariaNav: 'Main menu',
      ariaItems: 'Game options',
      newGame: 'New Game',
      loadGame: 'Load Game',
      settings: 'Settings',
      exit: 'Quit',
      controlHints: 'Arrows or Mouse to navigate · Enter to select · Esc to go back',
    },
    difficulty: {
      kicker: 'New Game',
      heading: 'Choose Difficulty',
      back: 'Back',
      customBadge: 'Custom',
      footnote: 'Specific treatment is required at all difficulty levels.',
      continueToRules: 'Additional Rules',
      continueDirect: 'Continue',
      emblemLabel: 'Emblem',
      emblemStyles: {
        ring: 'I · Ring',
        skull: 'II · Skull',
        wild: 'III · Claws',
      },
      readyKicker: 'New Game · Preparation',
      readyLabel: 'Difficulty',
      readyNextStage:
        'Top-down survivor customization (Stage 1) will be enabled next for this run.',
      readyRulesSummaryTitle: 'Selected rules',
      changeSettings: 'Change Difficulty & Rules',
      returnToMenu: 'Back to Menu',
      rows: {
        supplies: 'Supply scarcity',
        threats: 'Threats (animals and raiders)',
        health: 'Health (injuries, bites, and infections)',
        mental: 'Mental',
        events: 'Events (weather and raids)',
      },
      rowTooltips: {
        supplies:
          'Controls how often food, water, tools, ammunition, and medicine appear across the island.',
        threats:
          'Adjusts detection range, reaction speed, and damage from wildlife and raiders.',
        health:
          'Determines how fast injuries, bites, and infections worsen and turn fatal.',
        mental:
          'Reflects how strongly fear, solitude, darkness, and fatigue wear down psychological stability.',
        events:
          'Controls the warning window before severe storms and raids arrive.',
      },
      presets: {
        normal: {
          name: 'Normal',
          description:
            'The island demands a toll, yet gives time to learn. You face hunger, thirst, and fatigue, treat bites and wounds, and respect wildlife. The mind recovers with rest, and threats allow time to prepare.',
          tableValues: {
            supplies: 'Moderate (100%)',
            threats: 'Predictable (1.0×)',
            health: 'Slow progression',
            sanity: 'Resilient',
            events: 'Ample preparation',
          },
        },
        punitivo: {
          name: 'Punitive',
          description:
            'Animals hunt, any bite turns risky, and fear, solitude, and fatigue erode the mind. Weather shifts without warning, raiders arrive before you are ready, and every choice carries real weight.',
          tableValues: {
            supplies: 'High (60%)',
            threats: 'Aggressive (1.4×)',
            health: 'Fast progression',
            sanity: 'Wears down easily',
            events: 'Short preparation',
          },
        },
        severo: {
          name: 'Severe',
          description:
            'The body fails fast, and the mind fails with it. Cold, heat, and darkness never wait, while predators and raiders strike without warning. Those who neglect themselves never see the next season.',
          tableValues: {
            supplies: 'Extreme (30%)',
            threats: 'Relentless (1.8×)',
            health: 'Rapid progression',
            sanity: 'Fragile',
            events: 'Minimal preparation',
          },
        },
      },
    },
    rules: {
      kicker: 'New Game · Additional Rules',
      heading: 'Expedition Rules',
      backToDifficulty: 'Back',
      baseLabel: 'Base',
      customLabel: 'Custom',
      resetToDefaults: 'Reset to difficulty defaults',
      irreversibleBadge: 'Irreversible',
      startAction: 'Confirm and Proceed',
      confirmModalTitle: 'Confirm Irreversible Rules',
      confirmModalBody:
        'The following rules marked as irreversible cannot be changed once the run begins:',
      confirmModalProceed: 'Confirm and Start',
      confirmModalCancel: 'Review Rules',
      categories: {
        death: {
          title: 'Death',
          options: {
            last_save: {
              label: 'Last save',
              description: 'Returns to your most recent save point upon death.',
            },
            respawn_shelter: {
              label: 'Respawn at shelter',
              description: 'Awakens again inside a safe shelter after falling.',
            },
            successor: {
              label: 'Successor',
              description: 'The world persists and you take over as a new survivor.',
            },
            permanent: {
              label: 'Permanent death',
              description: 'Death permanently ends this run and the save record is lost.',
            },
          },
        },
        itemsOnDeath: {
          title: 'Items on death',
          options: {
            keep: {
              label: 'Keep',
              description: 'Preserves your carried inventory upon returning.',
            },
            lose_part: {
              label: 'Lose part',
              description: 'Part of your supplies and gear is lost on death.',
            },
            drop_on_body: {
              label: 'Drop on body',
              description: 'All carried inventory stays on your body where you fell.',
            },
          },
        },
        saving: {
          title: 'Saving',
          options: {
            free: {
              label: 'Free',
              description: 'Allows manual saving at any safe moment.',
            },
            shelters: {
              label: 'At shelters',
              description: 'Saving is only allowed inside established shelters.',
            },
            on_sleep: {
              label: 'On sleep',
              description: 'Progress is saved only while resting.',
            },
            auto_single: {
              label: 'Automatic & single slot',
              description:
                'Saves automatically to a single continuous slot, preventing reloads to earlier points.',
            },
          },
        },
      },
    },
    loadGame: {
      kicker: 'Local Records',
      heading: 'Load Game',
      back: 'Back',
      slotPrefix: 'Slot',
      emptySlot: 'Empty — No saved record',
      difficultyLabel: 'Difficulty',
      daysSurvivedLabel: 'Days survived',
      load: 'Load',
      delete: 'Delete',
      deleteAriaPrefix: 'Delete Slot',
      emptyHint:
        'No run has been recorded on this device yet. Start a new game to create your first survival record.',
    },
    settings: {
      kicker: 'Preferences',
      heading: 'Settings',
      back: 'Back',
      audioSection: 'Audio',
      masterVolume: 'Master Volume',
      ambientVolume: 'Ambient Volume',
      sfxVolume: 'Sound Effects',
      atmosphereSection: 'Language, Atmosphere & Controls',
      language: 'Language',
      languageOptions: {
        'pt-BR': 'Português (BR)',
        en: 'English',
      },
      filmGrain: 'Film Grain',
      atmosphericParticles: 'Ash Particles',
      reducedMotion: 'Reduce Motion',
      mouseSensitivity: 'Aim Sensitivity',
      controlHints: 'Keyboard Hints',
      enabled: 'Enabled',
      disabled: 'Disabled',
      resetDefaults: 'Restore Defaults',
      savedNotice: 'Settings saved',
      saveButton: 'Save Settings',
    },
    exit: {
      kicker: 'Exit',
      heading: 'Quit Strandkin?',
      body: 'Your local preferences remain saved on this device.',
      confirm: 'Confirm Quit',
      cancel: 'Cancel',
      endedMessage: 'Session ended.',
      returnToMenu: 'Return to Menu',
    },
    character: {
      kicker: 'Stage 1 · Body Base',
      heading: 'Create Survivor',
      back: 'Back',
      bodyTypeLabel: 'Body Type',
      bodyTypes: {
        male: 'Male',
        female: 'Female',
      },
      proportionsSection: 'Body Proportions',
      sliders: {
        shoulderSize: 'Shoulder size',
        torsoWidth: 'Torso width',
        torsoLength: 'Torso length',
        handSize: 'Hand size',
        headSize: 'Head size',
        breastSize: 'Breast size',
        chestSize: 'Chest size',
      },
      portraitFrameTitle: 'Facial Frame',
      followCursorOn: 'Follow Cursor',
      frontViewOnly: 'Front View',
      canvasHintRotate: 'Move your mouse across the figure to rotate top-down aim',
      canvasHintFront: 'Front view locked for fine proportion adjustments',
      anatomyNote:
        'Top-down silhouette without arms, legs, or feet — head, torso, and floating hands only. The facial portrait frame and hair, beard, face, skin, and clothing options will follow in later stages.',
      resetDefaults: 'Reset Defaults',
      confirmAction: 'Confirm Body Base',
      savedNotice:
        'Body base saved for this run. Hair, beard, facial traits, skin tone, and initial clothing will be added next.',
    },
  },
};
