import {
  ContentRegistry,
  ContentValidationError,
  ContentValidationErrorPayload,
  parseJsonSafe,
  validateAppearanceCatalog,
  validatePresetsCatalog,
  validateTraitsCatalog,
  validateZonesCatalog,
} from './dataValidator';
import { GameEventBus } from './events';

export const DATA_FILE_PATHS = {
  appearance: 'data/appearance.json',
  traits: 'data/traits.json',
  presets: 'data/presets.json',
  zones: 'data/zones.json',
} as const;

export type TextFetcher = (path: string) => Promise<string>;

async function defaultBrowserFetcher(filePath: string): Promise<string> {
  const response = await fetch(`/${filePath}`, { cache: 'no-store' });
  if (!response.ok) {
    throw new ContentValidationError(
      filePath,
      '(file)',
      `Failed to load data file (HTTP ${response.status}).`
    );
  }
  return response.text();
}

export async function loadAndValidateContent(
  fetcher: TextFetcher = defaultBrowserFetcher
): Promise<ContentRegistry> {
  const loadSingle = async (file: string): Promise<unknown> => {
    const rawText = await fetcher(file);
    return parseJsonSafe(file, rawText);
  };

  const [appearanceRaw, traitsRaw, presetsRaw, zonesRaw] = await Promise.all([
    loadSingle(DATA_FILE_PATHS.appearance),
    loadSingle(DATA_FILE_PATHS.traits),
    loadSingle(DATA_FILE_PATHS.presets),
    loadSingle(DATA_FILE_PATHS.zones),
  ]);

  const appearance = validateAppearanceCatalog(appearanceRaw, DATA_FILE_PATHS.appearance);
  const traits = validateTraitsCatalog(traitsRaw, DATA_FILE_PATHS.traits);
  const presets = validatePresetsCatalog(presetsRaw, DATA_FILE_PATHS.presets);
  const zones = validateZonesCatalog(zonesRaw, DATA_FILE_PATHS.zones);

  return {
    appearance,
    traits,
    presets,
    zones,
  };
}

export async function bootstrapContentWithEvents(
  bus: GameEventBus,
  fetcher?: TextFetcher
): Promise<ContentRegistry> {
  try {
    const registry = await loadAndValidateContent(fetcher);
    bus.emit('content:loaded', { registry });
    return registry;
  } catch (err) {
    const payload: ContentValidationErrorPayload =
      err instanceof ContentValidationError
        ? err.toPayload()
        : {
            file: 'data/*',
            field: '(unknown)',
            message: err instanceof Error ? err.message : 'Unexpected content loading error.',
          };
    bus.emit('content:error', payload);
    throw err;
  }
}
