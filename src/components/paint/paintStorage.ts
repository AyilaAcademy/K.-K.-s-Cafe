import { PastryTemplateId } from './pastryTemplates';

export interface PaintedTreatEntry {
  id: string;
  title: string;
  pastryId: PastryTemplateId;
  pastryEmoji: string;
  imageDataUrl: string;
  createdAt: number;
}

export interface PaintingStudioState {
  stars: number;
  unlockedIds: string[];
  gallery: PaintedTreatEntry[];
}

const STORAGE_PREFIX = 'kk_painting_pastries_v1_';

export const INITIAL_PAINTING_STATE: PaintingStudioState = {
  stars: 0,
  unlockedIds: [],
  gallery: [],
};

export function loadPaintingStudioState(accountId: string): PaintingStudioState {
  if (typeof window === 'undefined') return { ...INITIAL_PAINTING_STATE };
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${accountId || 'default'}`);
    if (!raw) return { ...INITIAL_PAINTING_STATE };
    const parsed = JSON.parse(raw);
    return {
      stars: typeof parsed.stars === 'number' ? parsed.stars : 0,
      unlockedIds: Array.isArray(parsed.unlockedIds) ? parsed.unlockedIds : [],
      gallery: Array.isArray(parsed.gallery) ? parsed.gallery : [],
    };
  } catch {
    return { ...INITIAL_PAINTING_STATE };
  }
}

export function savePaintingStudioState(accountId: string, state: PaintingStudioState): void {
  if (typeof window === 'undefined') return;
  const key = `${STORAGE_PREFIX}${accountId || 'default'}`;
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    // If quota is tight due to saved images, trim oldest gallery entries gracefully
    for (const limit of [6, 3, 1]) {
      try {
        const trimmed: PaintingStudioState = {
          ...state,
          gallery: state.gallery.slice(0, limit),
        };
        localStorage.setItem(key, JSON.stringify(trimmed));
        return;
      } catch {
        // Try smaller gallery slice
      }
    }
  }
}
