# Strandkin — Arquitetura do Projeto

Documento técnico vivo da arquitetura atual e da extensão de criação completa de sobrevivente, persistência e zona de testes em **Phaser 4 + TypeScript + Vite**.

---

## 1. Princípios Arquiteturais

1. **Separação estrita entre lógica pura e renderização**
   - A camada `src/game/` contém **zero dependências de Phaser ou DOM** (exceto acesso opcional via interface `Storage` injetável para testes em `node:test`).
   - A renderização 2D compartilhada (`src/game/characterRenderer.ts`) opera exclusivamente sobre `CanvasRenderingContext2D`, garantindo que preview do menu e sprite do jogador no Phaser 4 compartilhem exatamente a mesma geometria corporal e escala de tom de pele (cabelos e pelos faciais ainda não são renderizados esteticamente sobre a cabeça).
   - A cena Phaser 4 (`src/world/`) apenas lê snapshots de estado e publica eventos de entrada/ciclo.

2. **Comunicação orientada a eventos (`EventBus`)**
   - Os sistemas não chamam uns aos outros diretamente.
   - Um barramento tipado (`src/game/events.ts`) conecta:
     - Carregamento e validação de conteúdo (`/data/*.json`)
     - Criação e atualização de perfil do personagem
     - Simulação da zona de testes (movimento WASD, colisão e mira por mouse)
     - Sistema de salvamento/carregamento em slots (`localStorage`)
     - Cena Phaser 4 e HUD minimalista em React

3. **Conteúdo 100% em JSON validado na inicialização**
   - Nenhum dado de conteúdo (cabelos, tons de pele, pelos faciais, slots de acessórios, categorias de roupa, predisposições/traços, presets de identidade, flags, histórias ou parâmetros da zona de testes) é fixado no código TypeScript.
   - Na inicialização, os arquivos em `/data/*.json` são carregados e validados campo a campo. Qualquer erro de sintaxe ou esquema produz um erro estruturado contendo obrigatoriamente **arquivo (`file`)** e **campo (`field`)**, exibido em tela dedicada.

4. **Preservação do Menu Existente**
   - Fluxo existente de menu principal (`MainMenuSidebar`), escolha de dificuldade (`DifficultyPanel` + ícones de olho em losango) e regras adicionais (`AdditionalRulesPanel` + `IrreversibleConfirmCard`) permanece intacto em estética e comportamento.

---

## 2. Mapa de Módulos

### 2.1 Camada de Conteúdo e Dados (`/data` e `src/data`)
- `data/appearance.json`
  - Escala contínua de tom de pele (`skinTone`), 4 bases de cabelo (`none`, `straight`, `coily`, `wavy`) com 8 tipos cada, estágios previstos de crescimento (`growthStages`) e 6 cores (`hair`), 6 estilos de pelos faciais disponíveis para ambos os biotipos (`facialHair`), 4 slots de acessórios (`glasses`, `hat`, `scarf`, `gloves`) com 8 variações cada e lista ativa vazia por padrão, além de 4 categorias de vestimenta inicial (`casual`, `formal`, `warm_coat`, `none`) com 8 variações e `pointCost` (`0`, `-1`, `-2`) + 8 cores, mantendo `clothingSlot` vazio (`null`) por enquanto.
- `data/traits.json`
  - Sistema de balanço de pontos (`initialPoints: 0`) com 6 predisposições positivas (custo em pontos negativos: `resistente`, `calmo`, `observador`, `prudente`, `sono_pesado`, `austero`) e 6 negativas (bônus em pontos positivos: `fragil`, `impulsivo`, `distraido`, `ansioso`, `sono_leve`, `exigente`), bloqueio simétrico de opostos (`opposites[]`) e mapa dinâmico de `flags` por traço.
- `data/presets.json`
  - Os 6 presets de identidade (`entusiasta`, `jornalista`, `militar`, `engenheiro`, `pesquisador`, `cacador`), cada um com história detalhada (`story`), objetivo inicial (`objective`), `flags` base e `extraConfig` (configurações extras específicas de cada identidade com `originLabel`, `summary` e `options[]` com flags próprias).
- `data/zones.json`
  - Definição das zonas jogáveis (iniciando com `test_zone`): dimensões do mundo, ponto de nascimento (`spawn`), paleta visual de terreno, obstáculos/marcos de colisão, árvores (`trees[]` com variante de conífera, `trunkRadius`, `canopyRadius`, `seed` e `rotation`) e objetos decorativos de solo (`props[]` extraídos da folha de sprites em `/assets/aistudio/Sprites_cef24b53.png`).
- `src/data/difficulties.ts` & `src/data/rules.ts`
  - Definições existentes de presets de dificuldade (`normal`, `punitivo`, `severo`) e regras adicionais (`Morte`, `Itens ao morrer`, `Salvamento`).

### 2.2 Camada de Lógica Pura (`src/game/`) — Sem Phaser
- `src/game/events.ts`
  - `GameEventBus` tipado (`on`, `off`, `emit`, `clear`) e instância compartilhada `gameEventBus` com catálogo completo de eventos da aplicação.
- `src/game/dataValidator.ts`
  - Parser e validador de esquema puro para `data/appearance.json`, `data/traits.json`, `data/presets.json` e `data/zones.json`. Emite/lança `ContentValidationError` (`{ file, field, message }`).
- `src/game/contentLoader.ts`
  - Busca `/data/*.json` na inicialização (`loadAndValidateContent` e `bootstrapContentWithEvents`), executa validação e publica `content:loaded` ou `content:error`.
- `src/game/characterBody.ts`
  - Modelo anatômico e cálculo geométrico (`computeBodyDimensions`) para biotipos `male` e `female` e seus 6 sliders de proporção.
- `src/game/characterProfile.ts`
  - Estado completo do personagem (`CharacterProfile`), interpolação contínua de tom de pele (`interpolateSkinTonePalette`), cálculo de custo de vestimenta inicial (`getClothingPointCost`) + balanço total (`computeTotalPointBalance`) e bloqueio por opostos simétricos (`getConflictingSelectedTraits`, `toggleTraitSelection`, `toggleProfileTraitWithFlags`), composição dinâmica de flags (`buildCharacterFlags`) e troca segura de preset (`switchCharacterPresetFlagsOnly`).
- `src/game/characterRenderer.ts`
  - Renderizador Canvas 2D top-down compartilhado (`renderTopDownBody`, `renderTorsoAndHandsLayer`, `renderHeadLayer`) desenhando exclusivamente a anatomia limpa + tom de pele e rotação independente da cabeça (sem desenhar cabelos, pelos faciais, roupas ou acessórios esteticamente por enquanto).
- `src/game/treeRenderer.ts`
  - Renderizador Canvas 2D procedural para coníferas top-down (`renderTreeGroundShadow`, `renderWoodTrunk`, `renderPineCanopy`, `renderBareBranchCrown`) com 5 variações sazonais (`spring` com pontas claras, `summer`, `autumn`, `winter` e `winter_snow` com neve sobre copas e galhos sem folhas) em 5 paletas/texturas, galhos secos expostos no outono/inverno, copas sem folhas para `winterBare` e troncos redondos de madeira proporcionais com casca, raízes e anéis de crescimento.
- `src/game/propSprites.ts`
  - Catálogo de recortes verificados de `/assets/aistudio/Sprites_cef24b53.png` (troncos caídos, tocos, pedras com musgo, cogumelos, arbustos sazonais, samambaias, tufos de grama e folhas), remoção pura de fundo branco por flood-fill a partir das bordas (`stripWhiteBackgroundFromRgba`) e resolução sazonal (`resolveSeasonalPropSpriteId`).
- `src/game/worldSim.ts`
  - Simulação pura da zona de testes (`WorldSimulation` + ponte de eventos `createWorldSystemsBridge`): movimento WASD independente de framerate (`dt` limitado), colisão circular contra limites da zona, obstáculos e exclusivamente o `trunkRadius` das árvores em `zones.json` (permitindo andar sob copas largas), e cálculo do ângulo da cabeça em direção ao cursor.
- `src/game/saves.ts`
  - Persistência em 3 slots no `localStorage` (`strandkin_saves_v1`), armazenando metadados do slot + `GameRunSave` (`version: 2`, personagem completo, aparência, traços, antecedente/flags, objetivo, dificuldade, regras, zona e posição/ângulo), além de `switchSavePresetFlagsOnly`.
- `src/game/settings.ts` & `src/game/audio.ts`
  - Preferências locais (`pt-BR`/`en`, volumes, grão, partículas, movimento reduzido, sensibilidade) e síntese sonora discreta do menu.

### 2.3 Camada de Mundo Phaser 4 (`src/world/`)
- `src/world/TestZoneScene.ts`
  - Cena `Phaser.Scene` que carrega a folha de decoração, extrai texturas transparentes com sombra de contato suave (`depth 3` e `depth 6`), desenha terreno, obstáculos e árvores em camadas a partir de `zones.json` (sombra da copa em `depth 4`, tronco redondo de madeira em `depth 5`, jogador em `depth 9/10/20` e copa de pinheiro/galhos sem folhas em `depth 30` com cache sazonal sob demanda e fade suave de transparência ao caminhar sob a copa), lê WASD + ponteiro, publica `world:input` e atualiza sprites, props sazonais e câmera conforme `world:stateUpdated` e `world:seasonChangeRequested`.
- `src/world/PhaserWorldController.ts`
  - `mountPhaserWorld`: instancia `Phaser.Game` (`Phaser.CANVAS`), conecta `createWorldSystemsBridge` ao `GameEventBus` e realiza limpeza ao sair do mundo.

### 2.4 Camada de UI e Shell (`src/components/` e `src/App.tsx`)
- Menu preservado: `MainMenuSidebar`, `DifficultyPanel`, `DifficultyIcon`, `AdditionalRulesPanel`, `IrreversibleConfirmCard`, `SettingsPanel`, `ExitPanel`, `AtmosphereCanvas`.
- `CharacterCreatorPanel.tsx` & `CharacterPreviewCanvas.tsx`:
  - Etapa 1 da criação (**Base corporal**): mantém exclusivamente as abas *Corpo* (sliders com rótulo unificado `"Tamanho do busto"`) e *Aparência* (tom de pele, base/tipo/cor de cabelo, pelos faciais, vestimenta inicial com variações/cores e 4 slots de acessórios com 8 variações) ao lado do preview top-down com zoom em `0.8×`, `1.0×` e `1.2×`.
- `IdentityPanel.tsx`:
  - Etapa 2 da criação (**Identidade**): exibe à esquerda uma moldura de arte conceitual ainda vazia (sem boneco) + configurações extras da identidade (`extraConfig`) e, à direita, os 6 presets com história concisa (3 linhas), objetivo inicial e flags sugeridas.
- `TraitsPanel.tsx`:
  - Etapa 3 da criação (**Predisposições**): exibe o saldo de pontos em tempo real (iniciando em `0` e deduzindo eventual custo da vestimenta inicial selecionada), duas colunas (*Positivas* com custo negativo e *Negativas* com bônus positivo), bloqueio automático de opostos incompatíveis, preview dinâmico das flags geradas e trava impedindo avançar à Zona de Testes enquanto o saldo total estiver negativo (`balance < 0`).
- `LoadGamePanel.tsx`:
  - Lista os 3 slots e inicia a jornada salva diretamente no mundo Phaser na zona e posição gravadas.
- `WorldViewport.tsx` & `WorldHud.tsx`:
  - Hospeda o canvas Phaser 4 e exibe HUD minimalista (nome/antecedente, objetivo, zona, coordenadas, botão rápido de salvar e diálogo `Esc` com salvamento em slots, troca de antecedente alterando apenas flags e retorno ao menu).
- `DataErrorScreen.tsx`:
  - Tela de erro exibida quando qualquer JSON em `/data/` falha na validação de sintaxe ou esquema, mostrando arquivo e campo exatos.

---

## 3. Catálogo de Eventos (`GameEventBus`)

| Evento | Origem | Consumidores | Payload |
| --- | --- | --- | --- |
| `content:loaded` | `contentLoader` | `App` | `{ registry: ContentRegistry }` |
| `content:error` | `contentLoader` | `App` | `{ file: string; field: string; message: string }` |
| `character:updated` | `App` | Ouvintes futuros | `{ profile: CharacterProfile }` |
| `world:enterRequested` | `App` | Ouvintes futuros | `{ runSave: GameRunSave; activeSlotIndex: number \| null }` |
| `world:input` | `TestZoneScene` | `createWorldSystemsBridge` | `{ moveX: number; moveY: number; aimWorldX: number; aimWorldY: number; dt: number }` |
| `world:stateUpdated` | `createWorldSystemsBridge` | `TestZoneScene`, `WorldViewport` | `{ zoneId: string; x: number; y: number; facingAngle: number; moving: boolean }` |
| `world:seasonChangeRequested` | `WorldHud` | `TestZoneScene` | `{ season: 'spring' \| 'summer' \| 'autumn' \| 'winter' \| 'winter_snow' }` |
| `world:seasonChanged` | `TestZoneScene` | `WorldViewport` | `{ season: 'spring' \| 'summer' \| 'autumn' \| 'winter' \| 'winter_snow' }` |
| `save:requested` | `WorldHud` | `createWorldSystemsBridge` | `{ slotIndex: number }` |
| `save:completed` | `createWorldSystemsBridge` | `WorldViewport`, `App` | `{ slotIndex: number; slots: SaveSlotRecord[]; updatedAtIso: string; runSave: GameRunSave }` |
| `preset:switchRequested` | `WorldHud` | `createWorldSystemsBridge` | `{ presetId: string }` |
| `preset:switched` | `createWorldSystemsBridge` | `WorldViewport` | `{ presetId: string; flags: Record<string, PresetFlagValue>; runSave: GameRunSave }` |
| `world:exitToMenu` | `WorldHud` | `App` | `{}` |

---

## 4. Formatos de Dados

### 4.1 `/data/appearance.json`
```json
{
  "skinTone": {
    "min": 0,
    "max": 100,
    "default": 45,
    "stops": [
      { "position": 0, "base": "#E4C5AE", "light": "#F1D8C5", "midShadow": "#CFA88D", "deepShadow": "#B1866A" }
    ]
  },
  "hair": {
    "defaultCategoryId": "straight",
    "defaultTypeNumber": 1,
    "defaultColorId": "dark_brown",
    "growthStages": [
      { "id": "shaved", "label": { "pt-BR": "Raspado", "en": "Shaved" } },
      { "id": "short", "label": { "pt-BR": "Curto", "en": "Short" } },
      { "id": "medium", "label": { "pt-BR": "Médio", "en": "Medium" } },
      { "id": "long", "label": { "pt-BR": "Longo", "en": "Long" } }
    ],
    "categories": [
      {
        "id": "none|straight|coily|wavy",
        "label": { "pt-BR": "...", "en": "..." },
        "types": [{ "id": "...", "number": 1, "label": { "pt-BR": "Tipo 1", "en": "Type 1" } }]
      }
    ],
    "colors": [{ "id": "...", "label": { "pt-BR": "...", "en": "..." }, "hex": "#...", "shadowHex": "#...", "highlightHex": "#..." }]
  },
  "facialHair": {
    "availableForBodyTypes": ["male", "female"],
    "defaultStyleId": "none",
    "styles": [{ "id": "...", "label": { "pt-BR": "...", "en": "..." }, "renderKind": "none|stubble|mustache|goatee|short_beard|full_beard" }]
  },
  "accessories": {
    "defaultEquipped": [],
    "slots": [
      { "id": "glasses|hat|scarf|gloves", "label": { "pt-BR": "...", "en": "..." }, "variations": [{ "id": "...", "number": 1, "label": { "pt-BR": "...", "en": "..." } }] }
    ]
  },
  "clothingTypes": {
    "defaultCategoryId": "casual",
    "defaultVariationId": "casual_1",
    "defaultColorId": "charcoal",
    "clothingSlotEmptyByDefault": true,
    "colors": [{ "id": "...", "hex": "#...", "label": { "pt-BR": "...", "en": "..." } }],
    "categories": [
      {
        "id": "casual|formal|warm_coat|none",
        "label": { "pt-BR": "...", "en": "..." },
        "variations": [{ "id": "...", "number": 1, "pointCost": 0, "label": { "pt-BR": "...", "en": "..." } }]
      }
    ]
  }
}
```

### 4.2 `/data/traits.json`
```json
{
  "initialPoints": 0,
  "traits": [
    {
      "id": "resistente",
      "category": "positive",
      "points": -4,
      "opposites": ["fragil"],
      "label": { "pt-BR": "Resistente", "en": "Resilient" },
      "description": { "pt-BR": "...", "en": "..." },
      "flags": { "trait_resistente": true, "odds_stamina_drain": 0.85 }
    }
  ]
}
```

### 4.3 `/data/presets.json`
```json
{
  "defaultPresetId": "entusiasta",
  "presets": [
    {
      "id": "entusiasta",
      "label": { "pt-BR": "Entusiasta", "en": "Enthusiast" },
      "story": { "pt-BR": "...", "en": "..." },
      "objective": { "pt-BR": "...", "en": "..." },
      "flags": {
        "archetype_entusiasta": true,
        "affinity_scavenge": 2,
        "affinity_military": 0,
        "story_branch_outsider": true,
        "potential_field_improvisation": 2,
        "odds_hazard_awareness": 1.15
      },
      "extraConfig": {
        "originLabel": { "pt-BR": "Rota de chegada", "en": "Arrival route" },
        "summary": { "pt-BR": "...", "en": "..." },
        "options": [
          { "id": "coastal_trail", "label": { "pt-BR": "...", "en": "..." }, "flags": { "origin_route": "coastal_trail" } }
        ]
      }
    }
  ]
}
```

### 4.4 `/data/zones.json`
```json
{
  "defaultZoneId": "test_zone",
  "zones": [
    {
      "id": "test_zone",
      "name": { "pt-BR": "Zona de Testes · Clareira Norte", "en": "Test Zone · Northern Clearing" },
      "width": 1600,
      "height": 1200,
      "defaultSeason": "summer",
      "spawn": { "x": 800, "y": 600, "facingAngle": 1.57079632679 },
      "playerMoveSpeed": 210,
      "playerCollisionRadius": 22,
      "palette": { "ground": "#151719", "grid": "#202427", "border": "#3A3F45" },
      "obstacles": [
        { "id": "crate_01", "kind": "rect", "x": 620, "y": 460, "width": 72, "height": 54, "color": "#26282B", "stroke": "#101113" }
      ],
      "trees": [
        { "id": "pine_east_large", "variant": "forest_pine", "x": 965, "y": 650, "trunkRadius": 27, "canopyRadius": 94, "seed": 1041, "rotation": 0.25, "winterBare": false }
      ]
    }
  ]
}
```

### 4.5 Formato do Save (`GameRunSave` dentro de `SaveSlotRecord`)
Cada slot em `strandkin_saves_v1` mantém compatibilidade retroativa no cabeçalho (`slotIndex`, `occupied`, `survivorName`, `difficulty`, `daysSurvived`, `updatedAtIso`) e inclui `runData: GameRunSave | null`:
- `version`: `2`
- `difficulty`: `'normal' | 'punitivo' | 'severo'`
- `rules`: `AdditionalRulesState`
- `character`: `{ survivorName, body, appearance, traits, presetId, presetExtraOptionId, flags, objective }`
- `world`: `{ zoneId, x, y, facingAngle }`
- `daysSurvived`: `number`
