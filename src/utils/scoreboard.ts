import { auth } from '../firebase';
import { submitCloudScore } from './firestoreSync';

export interface ScoreboardEntry {
  id: string;
  bakerName: string;
  avatar: string;
  score: number;
  treatsAssembled: number;
  stars: number;
  date: string;
  badge?: string;
  mode?: 'easy' | 'hard';
  isRecent?: boolean;
}

export const SCOREBOARD_STORAGE_KEY = 'sugarcraft_treat_crafter_scoreboard_v1';

export const DEFAULT_SCOREBOARD: ScoreboardEntry[] = [
  {
    id: 'score-kk-1',
    bakerName: 'Chef K. K.',
    avatar: '👑',
    score: 4000,
    treatsAssembled: 10,
    stars: 3,
    date: 'Oct 18, 2026',
    badge: '👑 Master Pastry Chef',
  },
  {
    id: 'score-cj-top',
    bakerName: 'C.J.',
    avatar: '🍪',
    score: 3200,
    treatsAssembled: 7,
    stars: 3,
    date: 'Oct 22, 2026',
    badge: '🧁 Cupcake Champion',
  },
  {
    id: 'score-ashley-2',
    bakerName: 'Ashley',
    avatar: '👩‍🍳',
    score: 2800,
    treatsAssembled: 6,
    stars: 3,
    date: 'Oct 19, 2026',
    badge: '🧁 Cupcake Champion',
  },
  {
    id: 'score-fam-3',
    bakerName: 'Family Baker',
    avatar: '🍓',
    score: 1950,
    treatsAssembled: 4,
    stars: 2,
    date: 'Oct 17, 2026',
    badge: '⭐ Star Artisan',
  },
  {
    id: 'score-guest-4',
    bakerName: 'Visiting Baker',
    avatar: '🧁',
    score: 1200,
    treatsAssembled: 3,
    stars: 1,
    date: 'Oct 16, 2026',
    badge: '🍪 Cookie Crafter',
  },
];

const isChefKkName = (name?: string): boolean => {
  const norm = (name || '').toLowerCase().replace(/[\.\s]/g, '');
  return norm === 'chefkk' || norm === 'kk';
};

export const ensureRestoredScores = (list: ScoreboardEntry[]): { entries: ScoreboardEntry[]; changed: boolean } => {
  let changed = false;
  let updated = [...list];

  // Upgrade Chef K. K.'s restored 4,000-point record if missing or still at old 3,450 seed
  const hasKk4000 = updated.some((s) => isChefKkName(s.bakerName) && s.score >= 4000);
  if (!hasKk4000) {
    const oldSeedIdx = updated.findIndex((s) => s.id === 'score-kk-1');
    if (oldSeedIdx >= 0) {
      updated[oldSeedIdx] = { ...updated[oldSeedIdx], score: 4000, treatsAssembled: Math.max(10, updated[oldSeedIdx].treatsAssembled) };
    } else {
      updated.push(DEFAULT_SCOREBOARD[0]);
    }
    changed = true;
  }

  // Ensure C.J.'s score is always represented on all devices
  const hasCj = updated.some((s) => s.bakerName?.toLowerCase().replace(/[\.\s]/g, '') === 'cj');
  if (!hasCj) {
    updated.push(DEFAULT_SCOREBOARD[1]);
    changed = true;
  }

  if (changed) {
    updated = updated.sort((a, b) => b.score - a.score);
  }
  return { entries: updated, changed };
};

export const loadScoreboard = (): ScoreboardEntry[] => {
  if (typeof window === 'undefined') return DEFAULT_SCOREBOARD;
  try {
    const raw = localStorage.getItem(SCOREBOARD_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(SCOREBOARD_STORAGE_KEY, JSON.stringify(DEFAULT_SCOREBOARD));
      return DEFAULT_SCOREBOARD;
    }
    const parsed: ScoreboardEntry[] = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      const { entries, changed } = ensureRestoredScores(parsed);
      if (changed) {
        localStorage.setItem(SCOREBOARD_STORAGE_KEY, JSON.stringify(entries));
      }
      return entries;
    }
    return DEFAULT_SCOREBOARD;
  } catch {
    return DEFAULT_SCOREBOARD;
  }
};

export const saveScoreboard = (entries: ScoreboardEntry[]): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SCOREBOARD_STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // ignore
  }
};

export const getHighestScoreboardEntry = (): ScoreboardEntry => {
  const list = loadScoreboard();
  return list[0] || DEFAULT_SCOREBOARD[0];
};

export const addScoreboardScore = (params: {
  id?: string;
  bakerName: string;
  avatar: string;
  score: number;
  treatsAssembled: number;
  stars?: number;
  mode?: 'easy' | 'hard';
  badgeOverride?: string;
}): { entries: ScoreboardEntry[]; rank: number; isNewHighScore: boolean } => {
  const current = loadScoreboard();
  const starsEarned = params.stars ?? (params.score > 2000 ? 3 : params.score > 1000 ? 2 : 1);
  const modePrefix =
    params.mode === 'hard'
      ? '🔥 Hard · '
      : params.mode === 'easy'
      ? '🌟 Easy · '
      : '';
  const baseBadge =
    params.score >= 3000
      ? '👑 Master Pastry Chef'
      : params.score >= 2000
      ? '🧁 Cupcake Champion'
      : params.score >= 1000
      ? '⭐ Star Artisan'
      : '🍪 Cookie Crafter';
  const badge = params.badgeOverride || `${modePrefix}${baseBadge}`;
  const entryId = params.id || `score-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

  const newEntry: ScoreboardEntry = {
    id: entryId,
    bakerName: params.bakerName || 'Chef K. K.',
    avatar: params.avatar || '👑',
    score: params.score,
    treatsAssembled: params.treatsAssembled,
    stars: starsEarned,
    date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    badge,
    mode: params.mode,
    isRecent: true,
  };

  const withoutExisting = current.filter((c) => c.id !== entryId).map((c) => ({ ...c, isRecent: false }));
  const { entries: safeguarded } = ensureRestoredScores([newEntry, ...withoutExisting]);
  const updated = safeguarded
    .sort((a, b) => b.score - a.score)
    .slice(0, 50);

  saveScoreboard(updated);

  // Persist permanently to Firestore if signed in with Google
  if (auth.currentUser && auth.currentUser.emailVerified) {
    submitCloudScore(newEntry, auth.currentUser).catch(() => {});
  }

  // Broadcast to server so all other devices receive this score in real time
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('kk-scoreboard-updated', { detail: updated }));
    fetch('/api/scoreboard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ scoreEntry: newEntry }),
    })
      .then(async (res) => {
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.entries)) {
            saveScoreboard(data.entries);
            window.dispatchEvent(new CustomEvent('kk-scoreboard-updated', { detail: data.entries }));
          }
        }
      })
      .catch((err) => console.warn('Could not sync score to server:', err));
  }

  const rank = updated.findIndex((e) => e.id === newEntry.id) + 1;
  const isNewHighScore = rank === 1;

  return { entries: updated, rank, isNewHighScore };
};

export const resetScoreboardToDefaults = (): ScoreboardEntry[] => {
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(SCOREBOARD_STORAGE_KEY, JSON.stringify(DEFAULT_SCOREBOARD));
      window.dispatchEvent(new CustomEvent('kk-scoreboard-updated', { detail: DEFAULT_SCOREBOARD }));
      fetch('/api/scoreboard/reset', { method: 'POST' }).catch(() => {});
    } catch {
      // ignore
    }
  }
  return DEFAULT_SCOREBOARD;
};
