import { DifficultyId, isValidDifficultyId } from '../data/difficulties';

export interface SaveSlotRecord {
  slotIndex: number;
  occupied: boolean;
  survivorName: string | null;
  difficulty: DifficultyId | null;
  daysSurvived: number;
  updatedAtIso: string | null;
}

export const SAVES_STORAGE_KEY = 'strandkin_saves_v1';
export const MAX_SAVE_SLOTS = 3;

export function createEmptySlots(): SaveSlotRecord[] {
  return Array.from({ length: MAX_SAVE_SLOTS }, (_, index) => ({
    slotIndex: index + 1,
    occupied: false,
    survivorName: null,
    difficulty: null,
    daysSurvived: 0,
    updatedAtIso: null,
  }));
}

export function sanitizeSaveSlots(raw: unknown): SaveSlotRecord[] {
  const defaults = createEmptySlots();
  if (!Array.isArray(raw)) return defaults;

  return defaults.map((emptySlot, idx) => {
    const item = raw[idx];
    if (!item || typeof item !== 'object') return emptySlot;
    const candidate = item as Partial<SaveSlotRecord>;
    if (!candidate.occupied) return emptySlot;

    return {
      slotIndex: idx + 1,
      occupied: true,
      survivorName:
        typeof candidate.survivorName === 'string' && candidate.survivorName.trim().length > 0
          ? candidate.survivorName.trim().slice(0, 32)
          : 'Sobrevivente',
      difficulty: isValidDifficultyId(candidate.difficulty) ? candidate.difficulty : 'normal',
      daysSurvived:
        typeof candidate.daysSurvived === 'number' && Number.isFinite(candidate.daysSurvived)
          ? Math.max(0, Math.floor(candidate.daysSurvived))
          : 0,
      updatedAtIso: typeof candidate.updatedAtIso === 'string' ? candidate.updatedAtIso : null,
    };
  });
}

export function loadSaveSlots(storage?: Pick<Storage, 'getItem'>): SaveSlotRecord[] {
  const target = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (!target) return createEmptySlots();

  try {
    const serialized = target.getItem(SAVES_STORAGE_KEY);
    if (!serialized) return createEmptySlots();
    return sanitizeSaveSlots(JSON.parse(serialized));
  } catch {
    return createEmptySlots();
  }
}

export function clearSaveSlot(
  slots: SaveSlotRecord[],
  slotIndex: number,
  storage?: Pick<Storage, 'setItem'>
): SaveSlotRecord[] {
  const updated = slots.map((slot) =>
    slot.slotIndex === slotIndex
      ? {
          slotIndex: slot.slotIndex,
          occupied: false,
          survivorName: null,
          difficulty: null,
          daysSurvived: 0,
          updatedAtIso: null,
        }
      : slot
  );

  const target = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (target) {
    try {
      target.setItem(SAVES_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage errors
    }
  }

  return updated;
}
