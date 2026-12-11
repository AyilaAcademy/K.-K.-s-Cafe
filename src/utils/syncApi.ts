import { BakerAccount, saveAccounts, loadAccounts } from './storage';
import { ScoreboardEntry, saveScoreboard, loadScoreboard, ensureRestoredScores } from './scoreboard';
import { CompletedBakeCard } from '../types/treat';

/**
 * Sync helper functions for multi-device collaboration:
 * Ensures C.J., Ashley, Chef K. K., and any other family baker profiles,
 * game scores, and completed treat cards sync across devices in real time.
 */

export const fetchSharedAccounts = async (): Promise<BakerAccount[] | null> => {
  try {
    const res = await fetch('/api/accounts');
    if (!res.ok) return null;
    const data = await res.json();
    if (Array.isArray(data.accounts) && data.accounts.length > 0) {
      const local = loadAccounts();
      // Server accounts take authority, but preserve any local accounts not yet synced
      const accountMap = new Map<string, BakerAccount>();
      
      // 1. Load server accounts
      data.accounts.forEach((serverAcc: BakerAccount) => {
        accountMap.set(serverAcc.id, serverAcc);
      });

      // 2. Add local accounts if they have new bake history or don't exist on server yet
      local.forEach((localAcc) => {
        const serverAcc = accountMap.get(localAcc.id);
        if (!serverAcc) {
          accountMap.set(localAcc.id, localAcc);
        } else {
          // Merge bake histories & favorites so nothing is lost
          const mergedBakes = [
            ...(serverAcc.bakeHistory || []),
            ...(localAcc.bakeHistory || []).filter(
              (lb) => !(serverAcc.bakeHistory || []).some((sb) => sb.id === lb.id)
            ),
          ];
          accountMap.set(localAcc.id, {
            ...localAcc,
            ...serverAcc,
            bakeHistory: mergedBakes,
            favoriteTreatIds: Array.from(
              new Set([...(serverAcc.favoriteTreatIds || []), ...(localAcc.favoriteTreatIds || [])])
            ),
          });
        }
      });

      const merged = Array.from(accountMap.values());
      saveAccounts(merged);
      return merged;
    }
  } catch (err) {
    console.warn('Network sync for accounts unavailable, using local cache:', err);
  }
  return null;
};

export const pushSharedAccount = async (account: BakerAccount): Promise<void> => {
  try {
    await fetch('/api/accounts/single', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ account }),
    });
  } catch (err) {
    console.warn('Could not push account to server:', err);
  }
};

export const pushAllSharedAccounts = async (accounts: BakerAccount[]): Promise<void> => {
  try {
    await fetch('/api/accounts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ accounts }),
    });
  } catch (err) {
    console.warn('Could not push accounts to server:', err);
  }
};

export const fetchSharedScoreboard = async (): Promise<ScoreboardEntry[] | null> => {
  try {
    const res = await fetch('/api/scoreboard');
    if (!res.ok) return null;
    const data = await res.json();
    if (Array.isArray(data.entries) && data.entries.length > 0) {
      const local = loadScoreboard();
      // Merge by ID or baker+score
      const map = new Map<string, ScoreboardEntry>();
      local.forEach((s) => map.set(s.id || `${s.bakerName}-${s.score}`, s));
      data.entries.forEach((s: ScoreboardEntry) =>
        map.set(s.id || `${s.bakerName}-${s.score}`, s)
      );
      const { entries: merged } = ensureRestoredScores(
        Array.from(map.values()).sort((a, b) => b.score - a.score)
      );
      saveScoreboard(merged);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('kk-scoreboard-updated', { detail: merged }));
      }
      return merged;
    }
  } catch (err) {
    console.warn('Network sync for scoreboard unavailable:', err);
  }
  return null;
};

export const submitSharedScore = async (scoreEntry: {
  bakerName: string;
  avatar: string;
  score: number;
  treatsAssembled: number;
  stars?: number;
}): Promise<{ entries: ScoreboardEntry[]; rank: number; isNewHighScore: boolean } | null> => {
  try {
    const res = await fetch('/api/scoreboard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ scoreEntry }),
    });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.entries)) {
        saveScoreboard(data.entries);
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('kk-scoreboard-updated', { detail: data.entries }));
        }
        return data;
      }
    }
  } catch (err) {
    console.warn('Could not post score to server:', err);
  }
  return null;
};

export const fetchSharedCompletedCards = async (): Promise<CompletedBakeCard[] | null> => {
  try {
    const res = await fetch('/api/completed-bake-cards');
    if (!res.ok) return null;
    const data = await res.json();
    if (Array.isArray(data.cards)) {
      return data.cards;
    }
  } catch (err) {
    console.warn('Network sync for completed cards unavailable:', err);
  }
  return null;
};

export const pushSharedCompletedCards = async (cards: CompletedBakeCard[]): Promise<void> => {
  try {
    await fetch('/api/completed-bake-cards', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cards }),
    });
  } catch (err) {
    console.warn('Could not sync completed cards to server:', err);
  }
};

export const pushSharedSingleCard = async (card: CompletedBakeCard): Promise<void> => {
  try {
    await fetch('/api/completed-bake-cards/single', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ card }),
    });
  } catch (err) {
    console.warn('Could not sync single completed card to server:', err);
  }
};

export const deleteSharedCompletedCard = async (id: string): Promise<void> => {
  try {
    await fetch(`/api/completed-bake-cards/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  } catch (err) {
    console.warn('Could not delete completed card on server:', err);
  }
};

export const fetchSharedRecipePhotos = async (): Promise<Record<string, { coverPhoto: string; uploadedPhotos?: string[] }> | null> => {
  try {
    const res = await fetch('/api/recipes/photos');
    if (!res.ok) return null;
    const data = await res.json();
    if (data && typeof data.photos === 'object') {
      return data.photos;
    }
  } catch (err) {
    console.warn('Network sync for recipe photos unavailable:', err);
  }
  return null;
};

export const pushSharedRecipePhoto = async (
  treatId: string,
  coverPhoto: string,
  uploadedPhotos?: string[]
): Promise<void> => {
  try {
    await fetch('/api/recipes/photos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ treatId, coverPhoto, uploadedPhotos }),
    });
  } catch (err) {
    console.warn('Could not push recipe photo to server:', err);
  }
};

export const pushBatchSharedRecipePhotos = async (
  photos: Record<string, { coverPhoto: string; uploadedPhotos?: string[] }>
): Promise<void> => {
  try {
    await fetch('/api/recipes/photos/batch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ photos }),
    });
  } catch (err) {
    console.warn('Could not batch push recipe photos to server:', err);
  }
};

export interface BakingSupplyItem {
  id: string;
  name: string;
  amount: string;
  inStock: boolean;
  category: string;
}

export const fetchSharedSupplies = async (): Promise<BakingSupplyItem[] | null> => {
  try {
    const res = await fetch('/api/supplies');
    if (!res.ok) return null;
    const data = await res.json();
    if (Array.isArray(data.supplies)) {
      return data.supplies;
    }
  } catch (err) {
    console.warn('Network sync for supplies unavailable:', err);
  }
  return null;
};

export const pushSharedSupplies = async (supplies: BakingSupplyItem[]): Promise<void> => {
  try {
    await fetch('/api/supplies', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ supplies }),
    });
  } catch (err) {
    console.warn('Could not sync supplies to server:', err);
  }
};

export const pushSharedSingleSupply = async (supply: BakingSupplyItem): Promise<void> => {
  try {
    await fetch('/api/supplies/single', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ supply }),
    });
  } catch (err) {
    console.warn('Could not sync single supply to server:', err);
  }
};

export const deleteSharedSupply = async (id: string): Promise<void> => {
  try {
    await fetch(`/api/supplies/${id}`, { method: 'DELETE' });
  } catch (err) {
    console.warn('Could not delete supply on server:', err);
  }
};

