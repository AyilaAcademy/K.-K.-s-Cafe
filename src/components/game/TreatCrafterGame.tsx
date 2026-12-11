import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  Pause,
  Play,
  Trophy,
  Sparkles,
  Heart,
  Flame,
  Check,
  Crown,
  Timer,
  Flag,
  X,
  Gift,
  Zap,
} from 'lucide-react';
import { KK_CAFE_LOGO } from '../../constants/assets';
import {
  ScoreboardEntry,
  loadScoreboard,
  addScoreboardScore,
} from '../../utils/scoreboard';
import { fetchSharedScoreboard } from '../../utils/syncApi';
import { ScoreboardModal } from './ScoreboardModal';
import {
  TreatKind,
  ToppingVisual,
  drawCakeStand,
  drawRealDessertOnPlatform,
  drawComboBuildStation,
  drawComboShockwaveRing,
  drawHardModeScratchStation,
  drawFallingToken,
} from './dessertCanvasRenderer';

interface TreatCrafterGameProps {
  onExit: () => void;
  bakerName?: string;
  bakerAvatar?: string;
  isHolidayTheme?: boolean;
}

type DifficultyMode = 'easy' | 'hard';
type TreatFilter = 'all' | TreatKind;
type OrderStyle = 'easy' | 'combo' | 'scratch';

interface ComboSurpriseBanner {
  id: number;
  emoji: string;
  headline: string;
  sequenceWords: string;
  title: string;
  subtitle: string;
  textClass: string;
  timer: number;
}

interface OrderStep {
  type: string;
  name: string;
  shortLabel: string;
  emoji: string;
  color: string;
  toppingVisual?: ToppingVisual;
}

interface TreatOrder {
  id: string;
  name: string;
  treatKind: TreatKind;
  orderStyle?: OrderStyle;
  finalReward: string;
  points: number;
  finalTopping: ToppingVisual;
  steps: OrderStep[];
}

// =========================================================================
// EASY MODE (Young Kids): Treat sits ready on the stand -> Grab 1 Topping!
// Includes Donuts, Cupcakes, Cookies, and Cakes!
// =========================================================================
const EASY_ORDERS: TreatOrder[] = [
  {
    id: 'easy-pink-donut',
    name: 'Strawberry Glazed Donut',
    treatKind: 'donut',
    finalReward: '🍩',
    points: 200,
    finalTopping: 'pink-glaze',
    steps: [
      {
        type: 'top-pink-glaze',
        name: 'Strawberry Pink Glaze',
        shortLabel: 'Pink Glaze',
        emoji: '🍓',
        color: '#ec4899',
        toppingVisual: 'pink-glaze',
      },
    ],
  },
  {
    id: 'easy-sprinkle-donut',
    name: 'Sprinkle Chocolate Donut',
    treatKind: 'donut',
    finalReward: '🍩',
    points: 200,
    finalTopping: 'rainbow-sprinkles',
    steps: [
      {
        type: 'top-rainbow-sprinkles',
        name: 'Rainbow Sprinkles',
        shortLabel: 'Sprinkles',
        emoji: '✨',
        color: '#8b5cf6',
        toppingVisual: 'rainbow-sprinkles',
      },
    ],
  },
  {
    id: 'easy-choco-donut',
    name: 'Chocolate Glazed Donut',
    treatKind: 'donut',
    finalReward: '🍩',
    points: 200,
    finalTopping: 'choco-glaze',
    steps: [
      {
        type: 'top-choco-glaze',
        name: 'Chocolate Glaze',
        shortLabel: 'Choco Glaze',
        emoji: '🍫',
        color: '#78350f',
        toppingVisual: 'choco-glaze',
      },
    ],
  },
  {
    id: 'easy-cherry-cupcake',
    name: 'Crown Cherry Cupcake',
    treatKind: 'cupcake',
    finalReward: '🧁',
    points: 220,
    finalTopping: 'crown-cherry',
    steps: [
      {
        type: 'top-crown-cherry',
        name: 'Ruby Crown Cherry',
        shortLabel: 'Cherry',
        emoji: '🍒',
        color: '#e11d48',
        toppingVisual: 'crown-cherry',
      },
    ],
  },
  {
    id: 'easy-swirl-cupcake',
    name: 'Strawberry Swirl Cupcake',
    treatKind: 'cupcake',
    finalReward: '🧁',
    points: 220,
    finalTopping: 'pink-frosting',
    steps: [
      {
        type: 'top-pink-frosting',
        name: 'Strawberry Frosting Swirl',
        shortLabel: 'Frosting',
        emoji: '🍦',
        color: '#f472b6',
        toppingVisual: 'pink-frosting',
      },
    ],
  },
  {
    id: 'easy-choco-cookie',
    name: 'Chocolate Chip Cookie',
    treatKind: 'cookie',
    finalReward: '🍪',
    points: 200,
    finalTopping: 'choco-chips',
    steps: [
      {
        type: 'top-choco-chips',
        name: 'Chocolate Chips',
        shortLabel: 'Choco Chips',
        emoji: '🍫',
        color: '#5c2c18',
        toppingVisual: 'choco-chips',
      },
    ],
  },
  {
    id: 'easy-sugar-cookie',
    name: 'Frosted Star Cookie',
    treatKind: 'cookie',
    finalReward: '🍪',
    points: 200,
    finalTopping: 'vanilla-icing',
    steps: [
      {
        type: 'top-vanilla-icing',
        name: 'Vanilla Star Icing',
        shortLabel: 'Icing',
        emoji: '☁️',
        color: '#ec4899',
        toppingVisual: 'vanilla-icing',
      },
    ],
  },
  {
    id: 'easy-birthday-cake',
    name: 'Birthday Celebration Cake',
    treatKind: 'cake',
    finalReward: '🎂',
    points: 250,
    finalTopping: 'birthday-candles',
    steps: [
      {
        type: 'top-birthday-candles',
        name: 'Birthday Candles',
        shortLabel: 'Candles',
        emoji: '🕯️',
        color: '#f59e0b',
        toppingVisual: 'birthday-candles',
      },
    ],
  },
  {
    id: 'easy-berry-cake',
    name: 'Strawberry Cream Cake',
    treatKind: 'cake',
    finalReward: '🍰',
    points: 250,
    finalTopping: 'fresh-strawberries',
    steps: [
      {
        type: 'top-fresh-strawberries',
        name: 'Fresh Strawberries',
        shortLabel: 'Berries',
        emoji: '🍓',
        color: '#e11d48',
        toppingVisual: 'fresh-strawberries',
      },
    ],
  },
];

// =========================================================================
// HARD MODE 3-COMBO ORDERS: 3-Step Sequence (e.g., Cake -> Icing -> Decorations!)
// Built directly into Hard Mode — completing 3 clean grabs fires a 3-Combo Surprise!
// =========================================================================
const COMBO_ORDERS: TreatOrder[] = [
  {
    id: 'combo-birthday-cake',
    name: 'Birthday Surprise Cake',
    treatKind: 'cake',
    orderStyle: 'combo',
    finalReward: '🎂',
    points: 420,
    finalTopping: 'birthday-candles',
    steps: [
      {
        type: 'combo-base-cake',
        name: 'Sponge Cake',
        shortLabel: 'Cake',
        emoji: '🍰',
        color: '#f59e0b',
      },
      {
        type: 'combo-icing-vanilla',
        name: 'Sweet Icing',
        shortLabel: 'Icing',
        emoji: '🍦',
        color: '#f472b6',
      },
      {
        type: 'top-birthday-candles',
        name: 'Decorations',
        shortLabel: 'Decor',
        emoji: '🕯️',
        color: '#8b5cf6',
        toppingVisual: 'birthday-candles',
      },
    ],
  },
  {
    id: 'combo-berry-cake',
    name: 'Strawberry Cream Cake',
    treatKind: 'cake',
    orderStyle: 'combo',
    finalReward: '🍰',
    points: 420,
    finalTopping: 'fresh-strawberries',
    steps: [
      {
        type: 'combo-base-cake',
        name: 'Sponge Cake',
        shortLabel: 'Cake',
        emoji: '🍰',
        color: '#f59e0b',
      },
      {
        type: 'combo-icing-vanilla',
        name: 'Sweet Icing',
        shortLabel: 'Icing',
        emoji: '🍦',
        color: '#f472b6',
      },
      {
        type: 'top-fresh-strawberries',
        name: 'Decorations',
        shortLabel: 'Decor',
        emoji: '🍓',
        color: '#e11d48',
        toppingVisual: 'fresh-strawberries',
      },
    ],
  },
  {
    id: 'combo-choco-cake',
    name: 'Chocolate Fudge Cake',
    treatKind: 'cake',
    orderStyle: 'combo',
    finalReward: '🎂',
    points: 440,
    finalTopping: 'choco-ganache',
    steps: [
      {
        type: 'combo-base-cake',
        name: 'Sponge Cake',
        shortLabel: 'Cake',
        emoji: '🍰',
        color: '#f59e0b',
      },
      {
        type: 'combo-icing-choco',
        name: 'Choco Icing',
        shortLabel: 'Icing',
        emoji: '🍫',
        color: '#78350f',
      },
      {
        type: 'top-choco-ganache',
        name: 'Decorations',
        shortLabel: 'Decor',
        emoji: '✨',
        color: '#d97706',
        toppingVisual: 'choco-ganache',
      },
    ],
  },
  {
    id: 'combo-royal-cupcake',
    name: 'Royal Crown Cupcake',
    treatKind: 'cupcake',
    orderStyle: 'combo',
    finalReward: '🧁',
    points: 400,
    finalTopping: 'crown-cherry',
    steps: [
      {
        type: 'combo-base-cupcake',
        name: 'Baked Cupcake',
        shortLabel: 'Cupcake',
        emoji: '🧁',
        color: '#ec4899',
      },
      {
        type: 'combo-icing-vanilla',
        name: 'Pink Frosting',
        shortLabel: 'Icing',
        emoji: '🍦',
        color: '#f472b6',
      },
      {
        type: 'top-crown-cherry',
        name: 'Decorations',
        shortLabel: 'Decor',
        emoji: '🍒',
        color: '#e11d48',
        toppingVisual: 'crown-cherry',
      },
    ],
  },
  {
    id: 'combo-party-donut',
    name: 'Party Sprinkle Donut',
    treatKind: 'donut',
    orderStyle: 'combo',
    finalReward: '🍩',
    points: 400,
    finalTopping: 'rainbow-sprinkles',
    steps: [
      {
        type: 'combo-base-donut',
        name: 'Warm Donut',
        shortLabel: 'Donut',
        emoji: '🍩',
        color: '#d97706',
      },
      {
        type: 'combo-glaze-pink',
        name: 'Berry Glaze',
        shortLabel: 'Glaze',
        emoji: '🍓',
        color: '#ec4899',
      },
      {
        type: 'top-rainbow-sprinkles',
        name: 'Decorations',
        shortLabel: 'Decor',
        emoji: '✨',
        color: '#8b5cf6',
        toppingVisual: 'rainbow-sprinkles',
      },
    ],
  },
  {
    id: 'combo-star-cookie',
    name: 'Frosted Star Cookie',
    treatKind: 'cookie',
    orderStyle: 'combo',
    finalReward: '🍪',
    points: 400,
    finalTopping: 'choco-chips',
    steps: [
      {
        type: 'combo-base-cookie',
        name: 'Sugar Cookie',
        shortLabel: 'Cookie',
        emoji: '🍪',
        color: '#b45309',
      },
      {
        type: 'combo-icing-cloud',
        name: 'Star Icing',
        shortLabel: 'Icing',
        emoji: '☁️',
        color: '#ec4899',
      },
      {
        type: 'top-choco-chips',
        name: 'Decorations',
        shortLabel: 'Decor',
        emoji: '🍫',
        color: '#5c2c18',
        toppingVisual: 'choco-chips',
      },
    ],
  },
];

// =========================================================================
// HARD MODE (Older Kids): Full Scratch-Baking Order!
// Bowl -> Flour -> Water -> Spoon -> Mix -> Put in Pan -> Oven Bake (or Fry for Donuts!) -> Topping!
// =========================================================================
const SCRATCH_BASE_STEPS: OrderStep[] = [
  {
    type: 'scratch-bowl',
    name: 'Mixing Bowl',
    shortLabel: 'Bowl',
    emoji: '🥣',
    color: '#0d9488',
  },
  {
    type: 'scratch-flour',
    name: 'Sifted Flour',
    shortLabel: 'Flour',
    emoji: '🌾',
    color: '#d97706',
  },
  {
    type: 'scratch-water',
    name: 'Fresh Water',
    shortLabel: 'Water',
    emoji: '💧',
    color: '#0284c7',
  },
  {
    type: 'scratch-spoon',
    name: 'Wooden Spoon',
    shortLabel: 'Spoon',
    emoji: '🥄',
    color: '#92400e',
  },
  {
    type: 'scratch-mix',
    name: 'Mix Batter!',
    shortLabel: 'Mix!',
    emoji: '🌀',
    color: '#7c3aed',
  },
];

const STEP_PREP_PAN: OrderStep = {
  type: 'scratch-pan',
  name: 'Put in Baking Pan!',
  shortLabel: 'Pan',
  emoji: '🥘',
  color: '#475569',
};

const STEP_PREP_DONUT_TRAY: OrderStep = {
  type: 'scratch-pan',
  name: 'Shape Donut on Tray!',
  shortLabel: 'Tray',
  emoji: '🥘',
  color: '#475569',
};

const STEP_BAKE: OrderStep = {
  type: 'scratch-bake',
  name: 'Bake in Oven!',
  shortLabel: 'Oven!',
  emoji: '🔥',
  color: '#ea580c',
};

const STEP_FRY: OrderStep = {
  type: 'scratch-fry',
  name: 'Fry Donut!',
  shortLabel: 'Fry!',
  emoji: '🍳',
  color: '#d97706',
};

const HARD_ORDERS: TreatOrder[] = [
  {
    id: 'hard-crown-cupcake',
    name: 'Scratch Crown Cherry Cupcake',
    treatKind: 'cupcake',
    finalReward: '🧁',
    points: 600,
    finalTopping: 'crown-cherry',
    steps: [
      ...SCRATCH_BASE_STEPS,
      STEP_PREP_PAN,
      STEP_BAKE,
      {
        type: 'top-crown-cherry',
        name: 'Crown Cherry Finish',
        shortLabel: 'Cherry',
        emoji: '🍒',
        color: '#e11d48',
        toppingVisual: 'crown-cherry',
      },
    ],
  },
  {
    id: 'hard-birthday-cake',
    name: 'Scratch Celebration Cake',
    treatKind: 'cake',
    finalReward: '🎂',
    points: 700,
    finalTopping: 'birthday-candles',
    steps: [
      ...SCRATCH_BASE_STEPS,
      STEP_PREP_PAN,
      STEP_BAKE,
      {
        type: 'top-birthday-candles',
        name: 'Birthday Candles',
        shortLabel: 'Candles',
        emoji: '🕯️',
        color: '#f59e0b',
        toppingVisual: 'birthday-candles',
      },
    ],
  },
  {
    id: 'hard-choco-cake',
    name: 'Scratch Double Fudge Cake',
    treatKind: 'cake',
    finalReward: '🍫',
    points: 700,
    finalTopping: 'choco-ganache',
    steps: [
      ...SCRATCH_BASE_STEPS,
      STEP_PREP_PAN,
      STEP_BAKE,
      {
        type: 'top-choco-ganache',
        name: 'Chocolate Ganache',
        shortLabel: 'Ganache',
        emoji: '🍫',
        color: '#451a03',
        toppingVisual: 'choco-ganache',
      },
    ],
  },
  {
    id: 'hard-pink-donut',
    name: 'Scratch Glazed Bakery Donut',
    treatKind: 'donut',
    finalReward: '🍩',
    points: 650,
    finalTopping: 'pink-glaze',
    steps: [
      ...SCRATCH_BASE_STEPS,
      STEP_PREP_DONUT_TRAY,
      STEP_FRY,
      {
        type: 'top-pink-glaze',
        name: 'Strawberry Glaze',
        shortLabel: 'Glaze',
        emoji: '🍓',
        color: '#ec4899',
        toppingVisual: 'pink-glaze',
      },
    ],
  },
  {
    id: 'hard-choco-cookie',
    name: 'Scratch Choco-Chip Cookie',
    treatKind: 'cookie',
    finalReward: '🍪',
    points: 620,
    finalTopping: 'choco-chips',
    steps: [
      ...SCRATCH_BASE_STEPS,
      STEP_PREP_PAN,
      STEP_BAKE,
      {
        type: 'top-choco-chips',
        name: 'Chocolate Chips',
        shortLabel: 'Chips',
        emoji: '🍫',
        color: '#5c2c18',
        toppingVisual: 'choco-chips',
      },
    ],
  },
];

const HAZARD_TYPES = [
  { name: 'Spoiled Crumb', shortLabel: 'Trash!', emoji: '🗑️', color: '#451a03' },
  { name: 'Spilled Vinegar', shortLabel: 'Vinegar', emoji: '🧪', color: '#10b981' },
  { name: 'Bitter Salt', shortLabel: 'Salty!', emoji: '🧂', color: '#64748b' },
] as const;

const getHardOrderTimeLimit = (order: TreatOrder, speedMultiplier: number): number => {
  const base = order.orderStyle === 'combo' ? 9.5 : 19.5;
  return Math.max(5.6, base / Math.pow(Math.max(1, speedMultiplier), 0.25));
};

const pickCheer = (list: readonly string[]): string =>
  list[Math.floor(Math.random() * list.length)];

const STEP_CHEERS = [
  'Awesome!',
  'Nice Catch!',
  'So Smooth!',
  'You Rock!',
  'Way To Go!',
  'Crushing It!',
] as const;

const PERFECT_CHEERS = [
  '🎯 BULLSEYE! Superstar!',
  '🎯 PERFECT! Amazing!',
  '🎯 SPOT ON! Crushing It!',
  '🎯 DEAD CENTER! Pro Move!',
] as const;

const ORDER_CHEERS = [
  '🎉 Amazing Job!',
  '🌟 Superstar Baker!',
  '🏆 Nailed It!',
  '✨ Fantastic Treat!',
  '💖 Pure Magic!',
] as const;

const HAZARD_BOUNCE_CHEERS = [
  '💛 Shake it off! You got this!',
  '💪 Keep going, Chef! You got this!',
  '🌟 Bounce back! You can do it!',
  "✨ No worries! Next one's yours!",
] as const;

const MISS_CHEERS = [
  "💪 Next one's yours! Keep going!",
  '🌟 Almost had it! You got this!',
  '✨ Stay locked in — you rock!',
] as const;

const EASY_LEVEL_CHEERS = [
  '✨ Amazing Baking!',
  '🌟 Superstar Chef!',
  '💖 You Are Doing Great!',
] as const;

const getHardLevelUpCheer = (level: number, mult: number): string => {
  if (level === 2) return `🔥 HEATING UP! Lv.2 (${mult.toFixed(2)}x) — You're Doing Great!`;
  if (level === 3) return `⚡ KITCHEN RUSH! Lv.3 (${mult.toFixed(2)}x) — Keep Crushing It!`;
  if (level === 4) return `🚀 PRO BAKER! Lv.4 (${mult.toFixed(2)}x) — Unstoppable!`;
  if (level === 5) return `👑 MASTER RUSH! Lv.5 (${mult.toFixed(2)}x) — Legendary Skills!`;
  return `🏆 GRAND CHAMPION! Lv.${level} (${mult.toFixed(2)}x) — Pure Fire!`;
};

interface FallingItem {
  id: number;
  x: number;
  y: number;
  vy: number;
  vx: number;
  stepType: string;
  name: string;
  shortLabel: string;
  emoji: string;
  color: string;
  isHazard?: boolean;
  isGolden?: boolean;
  isMystery?: boolean;
  radius: number;
  rotation: number;
  rotationSpeed: number;
  wobbleOffset: number;
  wobbleSpeed: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  shape: 'circle' | 'star' | 'spark';
}

interface FloatingText {
  id: number;
  text: string;
  x: number;
  y: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  scale?: number;
}

const formatDuration = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
};

const pickOrderForPool = (
  mode: DifficultyMode,
  filter: TreatFilter,
  excludeId?: string,
  preferHardStyle?: 'combo' | 'scratch'
): TreatOrder => {
  const source =
    mode === 'easy'
      ? EASY_ORDERS
      : preferHardStyle === 'combo'
      ? COMBO_ORDERS
      : preferHardStyle === 'scratch'
      ? HARD_ORDERS
      : [...COMBO_ORDERS, ...HARD_ORDERS];
  const filtered = filter === 'all' ? source : source.filter((o) => o.treatKind === filter);
  const pool = filtered.length > 0 ? filtered : source;
  const withoutPrev = excludeId && pool.length > 1 ? pool.filter((o) => o.id !== excludeId) : pool;
  return withoutPrev[Math.floor(Math.random() * withoutPrev.length)] || pool[0];
};

export const TreatCrafterGame: React.FC<TreatCrafterGameProps> = ({
  onExit,
  bakerName = 'Chef K. K.',
  bakerAvatar = '👑',
  isHolidayTheme = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Difficulty & Treat Picker (Easy Mode or Hard Mode with built-in 3-Combo Surprises!)
  const [difficulty, setDifficulty] = useState<DifficultyMode>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('kk_crafter_difficulty_v2');
      if (saved === 'easy' || saved === 'hard') return saved;
      if (saved === 'combo') return 'hard';
    }
    return 'hard';
  });
  const [treatFilter, setTreatFilter] = useState<TreatFilter>('all');

  // High-level Game State
  const [gameState, setGameState] = useState<'title' | 'playing' | 'paused' | 'gameover'>('title');
  const [isMuted, setIsMuted] = useState(false);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [surprisesUnlocked, setSurprisesUnlocked] = useState(0);
  const [comboSurpriseBanner, setComboSurpriseBanner] = useState<ComboSurpriseBanner | null>(null);
  const [orderSpeedPct, setOrderSpeedPct] = useState(100);
  const [lives, setLives] = useState(5);
  const [maxLives, setMaxLives] = useState(5);
  const [activeOrder, setActiveOrder] = useState<TreatOrder>(() => COMBO_ORDERS[0]);
  const [completedStepCount, setCompletedStepCount] = useState(0);
  const [isCelebratingOrder, setIsCelebratingOrder] = useState(false);
  const [totalTreatsAssembled, setTotalTreatsAssembled] = useState(0);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [speedMultiplier, setSpeedMultiplier] = useState(1.0);
  const [speedLevel, setSpeedLevel] = useState(1);
  const [activePowerUp, setActivePowerUp] = useState<{
    type: 'magnet' | 'freeze' | 'fever';
    timer: number;
  } | null>(null);
  const [itemSize, setItemSize] = useState<'standard' | 'jumbo'>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('kk_crafter_icon_size');
      if (saved === 'standard' || saved === 'jumbo') return saved;
    }
    return 'jumbo';
  });

  // Scoreboard & Hall of Fame State
  const [scoreboard, setScoreboard] = useState<ScoreboardEntry[]>(() => loadScoreboard());
  const [showScoreboard, setShowScoreboard] = useState(false);
  const [lastRunRank, setLastRunRank] = useState<number | null>(null);
  const [isNewHighScore, setIsNewHighScore] = useState(false);
  const [recordedScoreId, setRecordedScoreId] = useState<string | null>(null);
  const highestScore = scoreboard[0]?.score || 0;

  const handleSelectDifficulty = useCallback((mode: DifficultyMode) => {
    setDifficulty(mode);
    if (typeof window !== 'undefined') {
      localStorage.setItem('kk_crafter_difficulty_v2', mode);
    }
  }, []);

  const handleSetItemSize = useCallback((size: 'standard' | 'jumbo') => {
    setItemSize(size);
    if (typeof window !== 'undefined') {
      localStorage.setItem('kk_crafter_icon_size', size);
    }
    const newWidth = size === 'jumbo' ? 188 : 164;
    const newRadius = size === 'jumbo' ? 54 : 42;
    simRef.current.itemSize = size;
    simRef.current.playerWidth = newWidth;
    simRef.current.items.forEach((it) => {
      it.radius = newRadius;
    });
  }, []);

  // Sync latest shared scoreboard
  useEffect(() => {
    fetchSharedScoreboard().then((entries) => {
      if (entries && entries.length > 0) {
        setScoreboard(entries);
      }
    });

    const handleScoreboardUpdated = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (Array.isArray(detail) && detail.length > 0) {
        setScoreboard(detail);
      } else {
        setScoreboard(loadScoreboard());
      }
    };
    window.addEventListener('kk-scoreboard-updated', handleScoreboardUpdated);
    return () => window.removeEventListener('kk-scoreboard-updated', handleScoreboardUpdated);
  }, []);

  // Audio Synth System (Web Audio API)
  const audioCtxRef = useRef<AudioContext | null>(null);

  const getAudioContext = useCallback(() => {
    if (!audioCtxRef.current && typeof window !== 'undefined') {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioContextClass) {
        audioCtxRef.current = new AudioContextClass();
      }
    }
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  }, []);

  const playChime = useCallback(
    (freq = 523.25, type: OscillatorType = 'triangle', duration = 0.22) => {
      if (isMuted) return;
      try {
        const ctx = getAudioContext();
        if (!ctx) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gain.gain.setValueAtTime(0.18, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + duration);
      } catch {
        // Ignore audio autoplay restrictions
      }
    },
    [getAudioContext, isMuted]
  );

  const playMixSwirlSound = useCallback(() => {
    if (isMuted) return;
    [392, 493.88, 587.33, 783.99].forEach((freq, idx) => {
      setTimeout(() => playChime(freq, 'sine', 0.14), idx * 55);
    });
  }, [isMuted, playChime]);

  const playBakeOrFrySound = useCallback(() => {
    if (isMuted) return;
    [523.25, 659.25, 880].forEach((freq, idx) => {
      setTimeout(() => playChime(freq, 'triangle', 0.22), idx * 70);
    });
  }, [isMuted, playChime]);

  const playOrderCompleteFanfare = useCallback(() => {
    if (isMuted) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      setTimeout(() => playChime(freq, 'sine', 0.34), idx * 75);
    });
  }, [isMuted, playChime]);

  const playComboSurpriseFanfare = useCallback(() => {
    if (isMuted) return;
    [587.33, 739.99, 880, 1174.66, 1479.98].forEach((freq, idx) => {
      setTimeout(() => playChime(freq, 'triangle', 0.28), idx * 55);
    });
  }, [isMuted, playChime]);

  const playSpeedUpFanfare = useCallback(() => {
    if (isMuted) return;
    [440, 554.37, 659.25, 880].forEach((freq, idx) => {
      setTimeout(() => playChime(freq, 'triangle', 0.16), idx * 55);
    });
  }, [isMuted, playChime]);

  const playHazardBuzz = useCallback(() => {
    if (isMuted) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(80, ctx.currentTime + 0.22);
      gain.gain.setValueAtTime(0.22, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.22);
    } catch {
      // ignore
    }
  }, [getAudioContext, isMuted]);

  // 60fps Simulation State Ref
  const initialWidth = itemSize === 'jumbo' ? 188 : 164;
  const simRef = useRef({
    mode: difficulty as DifficultyMode,
    treatFilter: treatFilter as TreatFilter,
    playerX: 400,
    playerWidth: initialWidth,
    itemSize: itemSize,
    targetX: 400,
    traySquash: 1,
    trayStretch: 1,
    cameraShake: 0,
    hitstop: 0,
    items: [] as FallingItem[],
    particles: [] as Particle[],
    floatingTexts: [] as FloatingText[],
    nextItemId: 1,
    nextTextId: 1,
    spawnTimer: 0.4,
    keys: { left: false, right: false, boost: false },
    activeOrder: COMBO_ORDERS[0] as TreatOrder,
    stepIndex: 0, // How many steps of activeOrder are completed
    landingProgress: 1, // 0..1 bounce animation when a topping/step lands on platform
    celebrationTimer: 0, // >0 while showing the completed real dessert on the platform!
    comboShockwave: 0, // 0..1 expanding golden ring when a 3-Combo Surprise triggers!
    surprisesUnlocked: 0,
    lastSurpriseIdx: -1,
    surpriseBanner: null as ComboSurpriseBanner | null,
    nextBannerId: 1,
    orderTimer: 7.8,
    orderTimerMax: 7.8,
    bestStreak: 0,
    trailPoints: [] as { x: number; alpha: number }[],
    score: 0,
    combo: 0,
    lives: 3,
    maxLives: 3,
    elapsedTime: 0,
    speedMultiplier: 1.0,
    speedLevel: 1,
    assembledCount: 0,
    powerUp: null as { type: 'magnet' | 'freeze' | 'fever'; timer: number } | null,
    lastTime: performance.now(),
  });

  // Tracks last HUD values synced to React so the 60fps canvas loop NEVER causes 60fps React re-renders!
  const hudSnapshotRef = useRef({
    score: -1,
    combo: -1,
    bestStreak: -1,
    surprisesUnlocked: -1,
    bannerId: -1,
    orderSpeedPct: -1,
    lives: -1,
    elapsedSec: -1,
    speedDisplay: -1,
    speedLevel: -1,
    assembledCount: -1,
    orderId: '',
    stepIndex: -1,
    isCelebrating: false,
    powerUpKey: '',
  });

  // Record score automatically when shift finishes / game over
  useEffect(() => {
    if (gameState === 'gameover' && score > 0) {
      const runKey = `${difficulty}-${score}-${totalTreatsAssembled}`;
      if (recordedScoreId !== runKey) {
        setRecordedScoreId(runKey);
        const { entries, rank, isNewHighScore: newRecord } = addScoreboardScore({
          bakerName: bakerName || 'Chef K. K.',
          avatar: bakerAvatar || '👑',
          score,
          treatsAssembled: totalTreatsAssembled,
          mode: difficulty,
        });

        setScoreboard(entries);
        setLastRunRank(rank > 0 ? rank : null);
        setIsNewHighScore(newRecord);
        if (newRecord) {
          playOrderCompleteFanfare();
        }
      }
    }
  }, [
    gameState,
    score,
    totalTreatsAssembled,
    bakerName,
    bakerAvatar,
    difficulty,
    recordedScoreId,
    playOrderCompleteFanfare,
  ]);

  // Start new game in chosen mode & treat filter
  const handleStartGame = useCallback(
    (overrideMode?: DifficultyMode) => {
      const activeMode = overrideMode || difficulty;
      if (overrideMode) {
        handleSelectDifficulty(overrideMode);
      }
      getAudioContext();
      setRecordedScoreId(null);
      setLastRunRank(null);
      setIsNewHighScore(false);

      const activeWidth = itemSize === 'jumbo' ? 188 : 164;
      const startingLives = activeMode === 'easy' ? 5 : 4;
      // In Hard Mode, kick off right on a 3-Combo Surprise order (Cake -> Icing -> Decorations!) and weave in Scratch Baking orders!
      const starterOrder =
        activeMode === 'hard'
          ? treatFilter === 'all' || treatFilter === 'cake'
            ? COMBO_ORDERS[0]
            : pickOrderForPool('hard', treatFilter, undefined, 'combo')
          : pickOrderForPool('easy', treatFilter);

      const starterTimeLimit = getHardOrderTimeLimit(starterOrder, 1.0);

      simRef.current = {
        mode: activeMode,
        treatFilter,
        playerX: 400,
        playerWidth: activeWidth,
        itemSize,
        targetX: 400,
        traySquash: 1,
        trayStretch: 1,
        cameraShake: 0,
        hitstop: 0,
        items: [],
        particles: [],
        floatingTexts: [],
        nextItemId: 1,
        nextTextId: 1,
        spawnTimer: activeMode === 'hard' ? 0.65 : 0.75, // Spawn first item right away!
        keys: { left: false, right: false, boost: false },
        activeOrder: starterOrder,
        stepIndex: 0,
        landingProgress: 1,
        celebrationTimer: 0,
        comboShockwave: 0,
        surprisesUnlocked: 0,
        lastSurpriseIdx: -1,
        surpriseBanner: null,
        nextBannerId: 1,
        orderTimer: starterTimeLimit,
        orderTimerMax: starterTimeLimit,
        bestStreak: 0,
        trailPoints: [],
        score: 0,
        combo: 0,
        lives: startingLives,
        maxLives: startingLives,
        elapsedTime: 0,
        speedMultiplier: 1.0,
        speedLevel: 1,
        assembledCount: 0,
        powerUp: null,
        lastTime: performance.now(),
      };

      hudSnapshotRef.current = {
        score: 0,
        combo: 0,
        bestStreak: 0,
        surprisesUnlocked: 0,
        bannerId: 0,
        orderSpeedPct: 100,
        lives: startingLives,
        elapsedSec: 0,
        speedDisplay: 1.0,
        speedLevel: 1,
        assembledCount: 0,
        orderId: starterOrder.id,
        stepIndex: 0,
        isCelebrating: false,
        powerUpKey: '',
      };

      setScore(0);
      setCombo(0);
      setBestStreak(0);
      setSurprisesUnlocked(0);
      setComboSurpriseBanner(null);
      setOrderSpeedPct(100);
      setLives(startingLives);
      setMaxLives(startingLives);
      setElapsedTime(0);
      setSpeedMultiplier(1.0);
      setSpeedLevel(1);
      setTotalTreatsAssembled(0);
      setActiveOrder(starterOrder);
      setCompletedStepCount(0);
      setIsCelebratingOrder(false);
      setActivePowerUp(null);
      setGameState('playing');
      playChime(440, 'triangle', 0.2);
    },
    [difficulty, treatFilter, itemSize, getAudioContext, playChime, handleSelectDifficulty]
  );

  // Finish shift early & save current score to the Scoreboard
  const handleFinishAndSave = useCallback(() => {
    setGameState('gameover');
  }, []);

  // Keyboard Controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') {
        simRef.current.keys.left = true;
      }
      if (e.code === 'KeyD' || e.code === 'ArrowRight') {
        simRef.current.keys.right = true;
      }
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        simRef.current.keys.boost = true;
        if (gameState === 'title' && (e.code === 'Space' || e.code === 'Enter')) {
          e.preventDefault();
          handleStartGame();
        }
      }
      if (e.code === 'Escape' || e.code === 'KeyP') {
        setGameState((prev) =>
          prev === 'playing' ? 'paused' : prev === 'paused' ? 'playing' : prev
        );
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') simRef.current.keys.left = false;
      if (e.code === 'KeyD' || e.code === 'ArrowRight') simRef.current.keys.right = false;
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        simRef.current.keys.boost = false;
      }
    };

    const handleBlur = () => {
      simRef.current.keys.left = false;
      simRef.current.keys.right = false;
      simRef.current.keys.boost = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, [gameState, handleStartGame]);

  // Accurate Pointer / Touch Drag on Canvas (accounts for object-contain letterboxing!)
  const updateTargetFromPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (gameState !== 'playing') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const canvasAspect = canvas.width / canvas.height;
    const rectAspect = rect.width / rect.height;
    let drawWidth = rect.width;
    let offsetLeft = rect.left;
    if (rectAspect > canvasAspect) {
      drawWidth = rect.height * canvasAspect;
      offsetLeft = rect.left + (rect.width - drawWidth) / 2;
    }

    const normX = (e.clientX - offsetLeft) / drawWidth;
    simRef.current.targetX = Math.max(0, Math.min(canvas.width, normX * canvas.width));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (gameState !== 'playing') return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture isn't supported
    }
    updateTargetFromPointer(e);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    updateTargetFromPointer(e);
  };

  // Main 60fps Game Loop (runs ONLY while actively playing for zero background stutter!)
  useEffect(() => {
    if (gameState !== 'playing') return;
    let animId: number;
    simRef.current.lastTime = performance.now();

    const loop = (timestamp: number) => {
      const sim = simRef.current;
      const rawDt = (timestamp - sim.lastTime) / 1000;
      sim.lastTime = timestamp;
      const dt = Math.min(Math.max(0, rawDt), 0.05);

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const trayY = canvas.height - 46;

          // --- SIMULATION TICK ---
          if (sim.hitstop > 0) {
            sim.hitstop -= dt;
          } else {
            if (sim.cameraShake > 0) {
              sim.cameraShake = Math.max(0, sim.cameraShake - dt * 25);
            }

            // Smooth spring recovery
            sim.traySquash += (1 - sim.traySquash) * Math.min(1, dt * 12);
            sim.trayStretch += (1 - sim.trayStretch) * Math.min(1, dt * 12);

            // Advance topping/step landing bounce animation
            if (sim.landingProgress < 1) {
              sim.landingProgress = Math.min(1, sim.landingProgress + dt * 3.2);
            }

            // Advance completed dessert showcase timer before next order slides in
            if (sim.celebrationTimer > 0) {
              sim.celebrationTimer -= dt;
              if (sim.celebrationTimer <= 0) {
                sim.celebrationTimer = 0;
                // In Hard Mode, alternate smoothly between 3-Combo orders (Cake -> Icing -> Decor) and Scratch Baking orders!
                const nextHardStyle =
                  sim.mode === 'hard'
                    ? sim.activeOrder.orderStyle === 'combo'
                      ? 'scratch'
                      : 'combo'
                    : undefined;
                const nextOrder = pickOrderForPool(
                  sim.mode,
                  sim.treatFilter,
                  sim.activeOrder.id,
                  nextHardStyle
                );
                sim.activeOrder = nextOrder;
                sim.stepIndex = 0;
                sim.landingProgress = 1;
                if (sim.mode === 'hard') {
                  const limit = getHardOrderTimeLimit(nextOrder, sim.speedMultiplier);
                  sim.orderTimer = limit;
                  sim.orderTimerMax = limit;
                  sim.spawnTimer = 0.6; // Drop Step 1 right away!
                }
              }
            } else if (sim.mode === 'hard' && sim.orderTimer > 0) {
              // Live Speed Bonus countdown for Hard Mode orders
              const timerDrainRate = sim.powerUp?.type === 'freeze' ? 0.55 : 1.0;
              sim.orderTimer = Math.max(0, sim.orderTimer - dt * timerDrainRate);
            }

            // Advance 3-Combo Surprise shockwave ring & banner countdown
            if (sim.comboShockwave > 0) {
              sim.comboShockwave += dt * 1.65;
              if (sim.comboShockwave >= 1) {
                sim.comboShockwave = 0;
              }
            }
            if (sim.surpriseBanner) {
              sim.surpriseBanner.timer -= dt;
              if (sim.surpriseBanner.timer <= 0) {
                sim.surpriseBanner = null;
              }
            }

            // Decay active power-up
            if (sim.powerUp) {
              sim.powerUp.timer -= dt;
              if (sim.powerUp.timer <= 0) {
                sim.powerUp = null;
              }
            }

            // Mode-tuned progressive speed scaling:
            // Easy Mode stays gentle and friendly for toddlers (capped at 1.35x).
            // Hard Mode starts smooth & approachable, then progressively ramps harder
            // as you craft more treats & advance levels — exciting yet ALWAYS fair and beatable!
            sim.elapsedTime += dt;
            let continuousMultiplier: number;
            if (sim.mode === 'easy') {
              const gentleRamp = sim.elapsedTime * 0.003 + sim.assembledCount * 0.02;
              continuousMultiplier = Math.min(1.35, Math.round((1.0 + gentleRamp) * 100) / 100);
            } else {
              const overdriveBoost = sim.combo >= 6 ? 0.1 : 0;
              const hardRamp =
                sim.elapsedTime * 0.0145 + sim.assembledCount * 0.072 + overdriveBoost;
              continuousMultiplier = Math.min(
                2.35,
                Math.round((1.0 + hardRamp) * 100) / 100
              );
            }
            const levelStep = sim.mode === 'hard' ? 0.16 : 0.18;
            const currentLevel = 1 + Math.floor((continuousMultiplier - 1.0) / levelStep);

            if (currentLevel > sim.speedLevel) {
              sim.speedLevel = currentLevel;
              playSpeedUpFanfare();
              if (sim.mode === 'hard') {
                sim.cameraShake = Math.min(7, 3.5 + currentLevel * 0.3);
              }
              sim.floatingTexts.push({
                id: sim.nextTextId++,
                text:
                  sim.mode === 'easy'
                    ? `${pickCheer(EASY_LEVEL_CHEERS)} Lv.${currentLevel}`
                    : getHardLevelUpCheer(currentLevel, continuousMultiplier),
                x: canvas.width / 2,
                y: canvas.height * 0.34,
                vy: -30,
                life: 1.75,
                maxLife: 1.75,
                color: sim.mode === 'easy' ? '#059669' : '#d97706',
                scale: 1.22,
              });
            }
            sim.speedMultiplier = continuousMultiplier;

            // Player tray horizontal movement (scales smoothly with level so catches stay 100% possible!)
            const prevPlayerX = sim.playerX;
            const baseMoveSpeed =
              sim.mode === 'hard'
                ? sim.keys.boost
                  ? 980
                  : 700
                : sim.keys.boost
                ? 700
                : 530;
            const moveSpeed = baseMoveSpeed * (1 + (sim.speedMultiplier - 1) * 0.48);
            if (sim.keys.left) {
              sim.playerX -= moveSpeed * dt;
              sim.targetX = sim.playerX;
            } else if (sim.keys.right) {
              sim.playerX += moveSpeed * dt;
              sim.targetX = sim.playerX;
            } else if (sim.targetX !== sim.playerX) {
              const diff = sim.targetX - sim.playerX;
              const trackRate = (sim.mode === 'hard' ? 28 : 19) + (sim.speedMultiplier - 1) * 6;
              const alpha = 1 - Math.exp(-trackRate * dt);
              sim.playerX += Math.abs(diff) < 0.5 ? diff : diff * alpha;
            }

            const halfW = sim.playerWidth / 2;
            sim.playerX = Math.max(halfW + 12, Math.min(canvas.width - halfW - 12, sim.playerX));

            // Record sleek speed-dash afterimage trail in Hard Mode when sliding fast
            if (sim.mode === 'hard') {
              const movedDist = Math.abs(sim.playerX - prevPlayerX);
              if (movedDist > 9 || sim.keys.boost) {
                sim.trailPoints.push({ x: prevPlayerX, alpha: 0.42 });
                if (sim.trailPoints.length > 6) sim.trailPoints.shift();
              }
              for (let t = sim.trailPoints.length - 1; t >= 0; t--) {
                sim.trailPoints[t].alpha -= dt * 3.4;
                if (sim.trailPoints[t].alpha <= 0) {
                  sim.trailPoints.splice(t, 1);
                }
              }
            } else if (sim.trailPoints.length > 0) {
              sim.trailPoints = [];
            }

            // =================================================================
            // CLEAN SPAWNER — ZERO EXTRA STUFF TO GRAB!
            // • Easy Mode (2-yr-old): Drops ONLY the exact matching topping!
            // • Hard Mode (Teenager): Drops ONLY the exact next combo/scratch step
            //   paired with exciting dodgeable Red Hazard waves (no useless decoys!).
            // =================================================================
            sim.spawnTimer += dt;
            const baseInterval = sim.mode === 'easy' ? 1.15 : 0.86;
            const minInterval = sim.mode === 'easy' ? 0.72 : 0.4;
            const spawnInterval = Math.max(
              minInterval,
              baseInterval / Math.pow(sim.speedMultiplier, 0.82)
            );

            if (sim.spawnTimer >= spawnInterval) {
              sim.spawnTimer = 0;

              const neededStep =
                sim.celebrationTimer <= 0 ? sim.activeOrder.steps[sim.stepIndex] : undefined;
              const itemRadius = sim.itemSize === 'jumbo' ? 54 : 42;
              const minX = itemRadius + 24;
              const maxX = canvas.width - itemRadius - 24;
              const speedMod = sim.powerUp?.type === 'freeze' ? 0.58 : 1.0;

              if (sim.mode === 'easy') {
                // Easy Mode: Calm, gentle flow — ONLY the exact needed green topping!
                const activeTargets = neededStep
                  ? sim.items.filter((it) => it.stepType === neededStep.type).length
                  : 0;
                if (neededStep && activeTargets < 2) {
                  const spawnX = minX + Math.random() * (maxX - minX);
                  const baseFall = 128 + Math.random() * 34;
                  sim.items.push({
                    id: sim.nextItemId++,
                    x: spawnX,
                    y: -60,
                    vy: baseFall * sim.speedMultiplier * speedMod,
                    vx: (Math.random() - 0.5) * 10,
                    stepType: neededStep.type,
                    name: neededStep.name,
                    shortLabel: neededStep.shortLabel,
                    emoji: neededStep.emoji,
                    color: neededStep.color,
                    radius: itemRadius,
                    rotation: 0,
                    rotationSpeed: (Math.random() - 0.5) * 1.0,
                    wobbleOffset: Math.random() * Math.PI * 2,
                    wobbleSpeed: 1.5,
                  });
                }
              } else {
                // Hard Mode: Zero useless extra stuff!
                // Progressive Challenge: Starts smooth at Lv.1 and steadily adds faster drops,
                // brisker waves, and twin-lane hazards as you advance — ALWAYS keeping a fair dodge lane!
                const hasTargetOnScreen = neededStep
                  ? sim.items.some((it) => it.stepType === neededStep.type)
                  : false;
                const activeHazardsCount = sim.items.filter((it) => it.isHazard).length;
                const maxConcurrentHazards =
                  sim.speedLevel >= 5 ? 3 : sim.speedLevel >= 2 ? 2 : 1;
                const safeLaneGap = sim.speedLevel >= 5 ? 185 : 196;

                if (neededStep && !hasTargetOnScreen) {
                  // Dynamic lane offset scales gently as levels climb so gameplay feels lively & athletic
                  const desiredOffset = Math.min(180, 115 + (sim.speedLevel - 1) * 16);
                  let targetX = minX + Math.random() * (maxX - minX);
                  for (let attempt = 0; attempt < 6; attempt++) {
                    const candidate = minX + Math.random() * (maxX - minX);
                    if (Math.abs(candidate - sim.playerX) >= desiredOffset) {
                      targetX = candidate;
                      break;
                    }
                  }

                  const levelFallBoost = Math.min(64, (sim.speedLevel - 1) * 13);
                  const targetFall = 198 + levelFallBoost + Math.random() * 36;
                  sim.items.push({
                    id: sim.nextItemId++,
                    x: targetX,
                    y: -58,
                    vy: targetFall * sim.speedMultiplier * speedMod,
                    vx: 0,
                    stepType: neededStep.type,
                    name: neededStep.name,
                    shortLabel: neededStep.shortLabel,
                    emoji: neededStep.emoji,
                    color: neededStep.color,
                    radius: itemRadius,
                    rotation: 0,
                    rotationSpeed: (Math.random() - 0.5) * 2.0,
                    wobbleOffset: Math.random() * Math.PI * 2,
                    wobbleSpeed: 2.2 + Math.min(0.8, (sim.speedLevel - 1) * 0.15),
                  });

                  // Progressive Red Hazard waves:
                  // Lv.1-2: 1 cleanly spaced hazard
                  // Lv.3: 30% twin-lane | Lv.4: 45% twin-lane | Lv.5+: 60% twin-lane
                  const twinHazardChance =
                    sim.speedLevel >= 5
                      ? 0.6
                      : sim.speedLevel === 4
                      ? 0.45
                      : sim.speedLevel === 3
                      ? 0.3
                      : 0;
                  const desiredHazards =
                    twinHazardChance > 0 && Math.random() < twinHazardChance ? 2 : 1;
                  const hazardsToSpawn = Math.min(
                    desiredHazards,
                    Math.max(0, maxConcurrentHazards - activeHazardsCount)
                  );

                  const usedXs = [targetX];
                  for (let hIdx = 0; hIdx < hazardsToSpawn; hIdx++) {
                    let hazX: number | null = null;
                    for (let attempt = 0; attempt < 14; attempt++) {
                      const candidate = minX + Math.random() * (maxX - minX);
                      if (usedXs.every((ux) => Math.abs(candidate - ux) >= safeLaneGap)) {
                        hazX = candidate;
                        break;
                      }
                    }
                    if (hazX !== null) {
                      usedXs.push(hazX);
                      const h = HAZARD_TYPES[Math.floor(Math.random() * HAZARD_TYPES.length)];
                      const hazFall = 206 + levelFallBoost + Math.random() * 42;
                      sim.items.push({
                        id: sim.nextItemId++,
                        x: hazX,
                        y: -66 - hIdx * 72,
                        vy: hazFall * sim.speedMultiplier * speedMod,
                        vx: 0,
                        stepType: 'hazard',
                        name: h.name,
                        shortLabel: h.shortLabel,
                        emoji: h.emoji,
                        color: h.color,
                        isHazard: true,
                        radius: itemRadius,
                        rotation: 0,
                        rotationSpeed: (Math.random() - 0.5) * 2.5,
                        wobbleOffset: Math.random() * Math.PI * 2,
                        wobbleSpeed: 2.4 + Math.min(0.8, (sim.speedLevel - 1) * 0.15),
                      });
                    }
                  }
                } else if (sim.celebrationTimer <= 0 && sim.speedLevel >= 2) {
                  // Starting at Lv.2, progressively weave in fair solo hazards between waves
                  const soloChance = Math.min(0.62, 0.28 + (sim.speedLevel - 2) * 0.1);
                  if (activeHazardsCount < maxConcurrentHazards && Math.random() < soloChance) {
                    const targetItem = neededStep
                      ? sim.items.find((it) => it.stepType === neededStep.type)
                      : undefined;
                    let hazX: number | null = null;
                    for (let attempt = 0; attempt < 10; attempt++) {
                      const candidate = minX + Math.random() * (maxX - minX);
                      const farFromTarget =
                        !targetItem || Math.abs(candidate - targetItem.x) >= safeLaneGap;
                      const farFromPlayer = Math.abs(candidate - sim.playerX) >= 135;
                      if (farFromTarget && farFromPlayer) {
                        hazX = candidate;
                        break;
                      }
                    }
                    if (hazX !== null) {
                      const h = HAZARD_TYPES[Math.floor(Math.random() * HAZARD_TYPES.length)];
                      const levelFallBoost = Math.min(66, (sim.speedLevel - 1) * 13);
                      const hazFall = 214 + levelFallBoost + Math.random() * 44;
                      sim.items.push({
                        id: sim.nextItemId++,
                        x: hazX,
                        y: -60,
                        vy: hazFall * sim.speedMultiplier * speedMod,
                        vx: 0,
                        stepType: 'hazard',
                        name: h.name,
                        shortLabel: h.shortLabel,
                        emoji: h.emoji,
                        color: h.color,
                        isHazard: true,
                        radius: itemRadius,
                        rotation: 0,
                        rotationSpeed: (Math.random() - 0.5) * 2.5,
                        wobbleOffset: Math.random() * Math.PI * 2,
                        wobbleSpeed: 2.5,
                      });
                    }
                  }
                }
              }
            }

            // Update falling items & check catches right onto the dessert/bowl on the platform!
            const catchTopY = trayY - (sim.mode === 'easy' ? 68 : 60);
            const neededStepForTick =
              sim.celebrationTimer <= 0 ? sim.activeOrder.steps[sim.stepIndex] : undefined;

            for (let i = sim.items.length - 1; i >= 0; i--) {
              const item = sim.items[i];
              item.y += item.vy * dt;
              const driftAmp =
                sim.mode === 'easy' ? 14 : Math.min(30, 18 + (sim.speedLevel - 1) * 2.5);
              item.x += Math.sin(sim.elapsedTime * item.wobbleSpeed + item.wobbleOffset) * driftAmp * dt;

              // Magnet gently guides the exact next required grab toward the tray
              if (
                sim.powerUp?.type === 'magnet' &&
                neededStepForTick &&
                item.stepType === neededStepForTick.type
              ) {
                const diff = sim.playerX - item.x;
                item.x += Math.sign(diff) * Math.min(Math.abs(diff), 270 * dt);
              }

              item.x = Math.max(item.radius + 12, Math.min(canvas.width - item.radius - 12, item.x));
              item.rotation += item.rotationSpeed * dt;

              // Fair player-friendly hitboxes: generous catch zone for good items, tight forgiving dodge zone for red hazards!
              const xForgiveness = item.isHazard ? item.radius * 0.16 : item.radius * 0.48;
              const yTopOffset = item.isHazard ? item.radius * 0.35 : item.radius * 0.55;
              const collidesX =
                Math.abs(item.x - sim.playerX) < sim.playerWidth / 2 + xForgiveness;
              const collidesY = item.y >= catchTopY - yTopOffset && item.y <= trayY + 12;

              if (collidesX && collidesY) {
                sim.items.splice(i, 1);

                if (item.isHazard) {
                  sim.hitstop = 0.04;
                  sim.cameraShake = 7;
                  sim.traySquash = 1.25;
                  sim.trayStretch = 0.82;
                  sim.lives -= 1;
                  sim.combo = 0;
                  playHazardBuzz();

                  sim.floatingTexts.push({
                    id: sim.nextTextId++,
                    text: pickCheer(HAZARD_BOUNCE_CHEERS),
                    x: Math.max(170, Math.min(canvas.width - 170, sim.playerX)),
                    y: catchTopY - 26,
                    vy: -46,
                    life: 1.25,
                    maxLife: 1.25,
                    color: '#d97706',
                    scale: 1.05,
                  });

                  for (let p = 0; p < 14; p++) {
                    sim.particles.push({
                      x: item.x,
                      y: item.y,
                      vx: (Math.random() - 0.5) * 210,
                      vy: (Math.random() - 0.5) * 210,
                      life: 0.48,
                      maxLife: 0.48,
                      color: '#ef4444',
                      size: 4 + Math.random() * 4,
                      shape: 'circle',
                    });
                  }

                  if (sim.lives <= 0) {
                    setGameState('gameover');
                  }
                } else if (item.isGolden) {
                  const feverMult = sim.powerUp?.type === 'fever' ? 2 : 1;
                  const modeMult = sim.mode === 'hard' ? 2 : 1;
                  const pts = Math.round(250 * feverMult * modeMult);
                  sim.score += pts;
                  playChime(1046.5, 'sine', 0.45);
                  sim.floatingTexts.push({
                    id: sim.nextTextId++,
                    text: `+${pts} ⭐ BONUS!`,
                    x: item.x,
                    y: item.y - 22,
                    vy: -55,
                    life: 1.0,
                    maxLife: 1.0,
                    color: '#d97706',
                    scale: 1.15,
                  });
                  for (let p = 0; p < 22; p++) {
                    sim.particles.push({
                      x: item.x,
                      y: item.y,
                      vx: (Math.random() - 0.5) * 280,
                      vy: (Math.random() - 0.5) * 280,
                      life: 0.65,
                      maxLife: 0.65,
                      color: '#fbbf24',
                      size: 5 + Math.random() * 4,
                      shape: 'star',
                    });
                  }
                } else if (item.isMystery) {
                  const powerUps = ['magnet', 'freeze', 'fever', 'life'] as const;
                  const chosen = powerUps[Math.floor(Math.random() * powerUps.length)];
                  playChime(880, 'sine', 0.38);

                  if (chosen === 'magnet') {
                    sim.powerUp = { type: 'magnet', timer: 6.5 };
                    sim.floatingTexts.push({
                      id: sim.nextTextId++,
                      text: '🧲 MAGNET ON! (6s)',
                      x: item.x,
                      y: item.y - 24,
                      vy: -48,
                      life: 1.2,
                      maxLife: 1.2,
                      color: '#0284c7',
                      scale: 1.15,
                    });
                  } else if (chosen === 'freeze') {
                    sim.powerUp = { type: 'freeze', timer: 6.0 };
                    sim.floatingTexts.push({
                      id: sim.nextTextId++,
                      text: '❄️ SLOW-MO! (6s)',
                      x: item.x,
                      y: item.y - 24,
                      vy: -48,
                      life: 1.2,
                      maxLife: 1.2,
                      color: '#0891b2',
                      scale: 1.15,
                    });
                  } else if (chosen === 'fever') {
                    sim.powerUp = { type: 'fever', timer: 8.0 };
                    sim.floatingTexts.push({
                      id: sim.nextTextId++,
                      text: '🔥 2X POINTS! (8s)',
                      x: item.x,
                      y: item.y - 24,
                      vy: -48,
                      life: 1.2,
                      maxLife: 1.2,
                      color: '#d97706',
                      scale: 1.15,
                    });
                  } else {
                    if (sim.lives < sim.maxLives) {
                      sim.lives += 1;
                      sim.floatingTexts.push({
                        id: sim.nextTextId++,
                        text: '💖 +1 HEART!',
                        x: item.x,
                        y: item.y - 24,
                        vy: -48,
                        life: 1.2,
                        maxLife: 1.2,
                        color: '#ec4899',
                        scale: 1.15,
                      });
                    } else {
                      sim.score += 400;
                      sim.floatingTexts.push({
                        id: sim.nextTextId++,
                        text: '+400 🎁 BONUS!',
                        x: item.x,
                        y: item.y - 24,
                        vy: -48,
                        life: 1.2,
                        maxLife: 1.2,
                        color: '#9333ea',
                        scale: 1.15,
                      });
                    }
                  }
                } else if (neededStepForTick) {
                  const isCorrect = neededStepForTick.type === item.stepType;

                  if (isCorrect) {
                    // Step / Topping Landed RIGHT on the Dessert or Mixing Bowl!
                    sim.stepIndex += 1;
                    sim.landingProgress = 0; // Trigger visual settle bounce!
                    sim.combo += 1;
                    if (sim.combo > sim.bestStreak) {
                      sim.bestStreak = sim.combo;
                    }
                    sim.traySquash = 0.86;
                    sim.trayStretch = 1.2;

                    // Clear any leftover copies of the just-completed step into sparkles so ZERO stale items linger!
                    for (let k = sim.items.length - 1; k >= 0; k--) {
                      const leftover = sim.items[k];
                      if (!leftover.isHazard && !leftover.isGolden && leftover.stepType === item.stepType) {
                        for (let sp = 0; sp < 5; sp++) {
                          sim.particles.push({
                            x: leftover.x,
                            y: leftover.y,
                            vx: (Math.random() - 0.5) * 110,
                            vy: -Math.random() * 80,
                            life: 0.35,
                            maxLife: 0.35,
                            color: '#10b981',
                            size: 3,
                            shape: 'star',
                          });
                        }
                        sim.items.splice(k, 1);
                      }
                    }

                    // Fast-track the next step drop in Hard Mode so there's zero dead waiting!
                    if (sim.mode === 'hard' && sim.stepIndex < sim.activeOrder.steps.length) {
                      sim.spawnTimer = Math.max(sim.spawnTimer, spawnInterval * 0.72);
                    }

                    const comboMult = Math.min(8, 1 + Math.floor(sim.combo / 3));
                    const feverMult = sim.powerUp?.type === 'fever' ? 2 : 1;
                    const baseStepPts = sim.mode === 'hard' ? 130 : 80;
                    const isPerfectCenter =
                      sim.mode === 'hard' && Math.abs(item.x - sim.playerX) < 36;
                    const perfectBonus = isPerfectCenter ? 100 * feverMult : 0;
                    const stepPoints = baseStepPts * comboMult * feverMult + perfectBonus;
                    sim.score += stepPoints;

                    // Distinct tactile sound for Mix, Bake/Fry, Precision Perfect, or regular catch!
                    const isCookStep =
                      neededStepForTick.type === 'scratch-bake' ||
                      neededStepForTick.type === 'scratch-fry';
                    if (neededStepForTick.type === 'scratch-mix') {
                      playMixSwirlSound();
                    } else if (isCookStep) {
                      playBakeOrFrySound();
                    } else if (isPerfectCenter) {
                      playChime(1174.66, 'sine', 0.22);
                    } else {
                      playChime(500 + sim.stepIndex * 90, 'triangle', 0.24);
                    }

                    if (isPerfectCenter && sim.stepIndex < sim.activeOrder.steps.length) {
                      sim.floatingTexts.push({
                        id: sim.nextTextId++,
                        text: `${pickCheer(PERFECT_CHEERS)} +${perfectBonus}`,
                        x: Math.max(155, Math.min(canvas.width - 155, sim.playerX)),
                        y: catchTopY - 58,
                        vy: -56,
                        life: 0.95,
                        maxLife: 0.95,
                        color: '#d97706',
                        scale: 1.08,
                      });
                    }

                    // Thematic particle burst
                    const burstColor =
                      neededStepForTick.type === 'scratch-flour'
                        ? '#ffffff'
                        : neededStepForTick.type === 'scratch-water'
                        ? '#38bdf8'
                        : isCookStep
                        ? '#fb923c'
                        : isPerfectCenter
                        ? '#fbbf24'
                        : neededStepForTick.color;
                    for (let p = 0; p < (isCookStep || isPerfectCenter ? 24 : 16); p++) {
                      sim.particles.push({
                        x: sim.playerX + (Math.random() - 0.5) * 44,
                        y: catchTopY,
                        vx: (Math.random() - 0.5) * 210,
                        vy: -Math.random() * 185 - 40,
                        life: isCookStep ? 0.65 : 0.5,
                        maxLife: isCookStep ? 0.65 : 0.5,
                        color:
                          (isCookStep || isPerfectCenter) && p % 2 === 0
                            ? '#fbbf24'
                            : burstColor,
                        size: 3.5 + Math.random() * 4,
                        shape:
                          neededStepForTick.type === 'scratch-mix' ||
                          isCookStep ||
                          isPerfectCenter
                            ? 'star'
                            : 'circle',
                      });
                    }

                    // Order Completed?
                    if (sim.stepIndex >= sim.activeOrder.steps.length) {
                      const modeOrderMult = sim.mode === 'hard' ? 2 : 1;
                      const fastFinishBonus =
                        sim.mode === 'hard' && sim.orderTimer > 0
                          ? Math.round(250 * comboMult * feverMult)
                          : 0;
                      const completionPoints =
                        Math.round(
                          sim.activeOrder.points * comboMult * feverMult * modeOrderMult
                        ) + fastFinishBonus;
                      sim.score += completionPoints;
                      sim.assembledCount += 1;
                      sim.celebrationTimer = sim.mode === 'hard' ? 0.62 : 0.85;
                      playOrderCompleteFanfare();

                      sim.floatingTexts.push({
                        id: sim.nextTextId++,
                        text:
                          fastFinishBonus > 0
                            ? `⚡ FAST FINISH! ${pickCheer(ORDER_CHEERS)} +${completionPoints}`
                            : `${pickCheer(ORDER_CHEERS)} +${completionPoints} ${sim.activeOrder.finalReward}`,
                        x: Math.max(195, Math.min(canvas.width - 195, sim.playerX)),
                        y: catchTopY - 46,
                        vy: -44,
                        life: 1.45,
                        maxLife: 1.45,
                        color: fastFinishBonus > 0 ? '#d97706' : '#db2777',
                        scale: 1.15,
                      });

                      for (let p = 0; p < 36; p++) {
                        sim.particles.push({
                          x: sim.playerX,
                          y: catchTopY - 12,
                          vx: (Math.random() - 0.5) * 320,
                          vy: -Math.random() * 280 - 70,
                          life: 0.85,
                          maxLife: 0.85,
                          color: ['#ec4899', '#f59e0b', '#38bdf8', '#8b5cf6', '#10b981'][p % 5],
                          size: 4 + Math.random() * 4.5,
                          shape: 'star',
                        });
                      }
                    } else {
                      // Encouraging step confirmation pop-up
                      const stepCheer = pickCheer(STEP_CHEERS);
                      sim.floatingTexts.push({
                        id: sim.nextTextId++,
                        text:
                          neededStepForTick.type === 'scratch-mix'
                            ? `🌀 ${stepCheer} Mixed! +${stepPoints}`
                            : neededStepForTick.type === 'scratch-pan'
                            ? sim.activeOrder.treatKind === 'donut'
                              ? `🥘 ${stepCheer} Shaped! +${stepPoints}`
                              : `🥘 ${stepCheer} In the Pan! +${stepPoints}`
                            : neededStepForTick.type === 'scratch-bake'
                            ? `🔥 ${stepCheer} Baked! +${stepPoints}`
                            : neededStepForTick.type === 'scratch-fry'
                            ? `🍳 ${stepCheer} Fried Golden! +${stepPoints}`
                            : `${neededStepForTick.emoji} ${stepCheer} +${stepPoints}`,
                        x: Math.max(145, Math.min(canvas.width - 145, sim.playerX)),
                        y: catchTopY - 32,
                        vy: -48,
                        life: 0.95,
                        maxLife: 0.95,
                        color: neededStepForTick.color,
                        scale: 1.0,
                      });
                    }

                    // 🎁 ESCALATING 3-COMBO SURPRISE! (3x -> 6x MEGA -> 9x+ ULTRA!)
                    if (sim.combo > 0 && sim.combo % 3 === 0) {
                      sim.surprisesUnlocked += 1;
                      sim.comboShockwave = 0.01;
                      const tier = sim.combo >= 9 ? 3 : sim.combo >= 6 ? 2 : 1;
                      sim.cameraShake = Math.max(sim.cameraShake, 4 + tier * 2);
                      playComboSurpriseFanfare();

                      // Celebratory rainbow star burst around cake stand
                      for (let p = 0; p < 28 + tier * 10; p++) {
                        const angle = (p / (28 + tier * 10)) * Math.PI * 2;
                        const spd = 140 + Math.random() * 190;
                        sim.particles.push({
                          x: sim.playerX,
                          y: catchTopY - 10,
                          vx: Math.cos(angle) * spd,
                          vy: Math.sin(angle) * spd - 95,
                          life: 0.95,
                          maxLife: 0.95,
                          color: ['#f59e0b', '#ec4899', '#8b5cf6', '#10b981', '#38bdf8'][p % 5],
                          size: 4.5 + Math.random() * 4.5,
                          shape: 'star',
                        });
                      }

                      // Pick 1 of 6 festive surprises without repeating twice in a row
                      let surpriseIdx = Math.floor(Math.random() * 6);
                      if (surpriseIdx === sim.lastSurpriseIdx) {
                        surpriseIdx = (surpriseIdx + 1) % 6;
                      }
                      sim.lastSurpriseIdx = surpriseIdx;

                      const starRadius = sim.itemSize === 'jumbo' ? 54 : 42;
                      let bannerEmoji = '🎁';
                      let bannerTitle = '3-COMBO SURPRISE!';
                      let bannerSubtitle = '';
                      let bannerTextClass = 'text-fuchsia-700';
                      const headline =
                        tier === 3
                          ? `LEGENDARY CHEF! ${sim.combo}-COMBO ULTRA!`
                          : tier === 2
                          ? 'UNSTOPPABLE! 6-COMBO MEGA!'
                          : "YOU'RE ON FIRE! 3-COMBO SURPRISE!";

                      if (surpriseIdx === 0) {
                        // 1. Rainbow Star Rain! Scales 3 -> 4 -> 5 Golden Bonus Stars!
                        const starLanes =
                          tier === 3
                            ? [0.16, 0.33, 0.5, 0.67, 0.84]
                            : tier === 2
                            ? [0.18, 0.4, 0.6, 0.82]
                            : [0.22, 0.5, 0.78];
                        bannerEmoji = '🌈';
                        bannerTitle = 'Rainbow Star Rain!';
                        bannerSubtitle = `${starLanes.length} Golden Bonus Stars dropping now!`;
                        bannerTextClass = 'text-violet-700';
                        starLanes.forEach((frac, idx) => {
                          sim.items.push({
                            id: sim.nextItemId++,
                            x: canvas.width * frac,
                            y: -50 - idx * 36,
                            vy: (sim.mode === 'hard' ? 195 : 145) + idx * 14,
                            vx: 0,
                            stepType: 'golden-star',
                            name: 'Rainbow Bonus Star',
                            shortLabel: 'Bonus',
                            emoji: '⭐',
                            color: '#f59e0b',
                            isGolden: true,
                            radius: starRadius,
                            rotation: 0,
                            rotationSpeed: 1.6,
                            wobbleOffset: idx * 1.4,
                            wobbleSpeed: 1.8,
                          });
                        });
                      } else if (surpriseIdx === 1) {
                        // 2. Sweet Jackpot! Scales 500 -> 850 -> 1300!
                        const baseJackpot = tier === 3 ? 1300 : tier === 2 ? 850 : 500;
                        const jackpotPts = baseJackpot * feverMult;
                        sim.score += jackpotPts;
                        bannerEmoji = '🎊';
                        bannerTitle = `Sweet Jackpot +${jackpotPts}!`;
                        bannerSubtitle = `${sim.combo}x Unbroken Streak Bonus!`;
                        bannerTextClass = 'text-amber-700';
                      } else if (surpriseIdx === 2) {
                        // 3. Sugar Fever 2X!
                        const feverSec = tier === 3 ? 12 : tier === 2 ? 10 : 8;
                        sim.powerUp = { type: 'fever', timer: feverSec };
                        bannerEmoji = '🔥';
                        bannerTitle = 'Sugar Fever 2×!';
                        bannerSubtitle = `Double Points for ${feverSec} seconds!`;
                        bannerTextClass = 'text-rose-700';
                      } else if (surpriseIdx === 3) {
                        // 4. Baker's Magnet!
                        const magSec = tier === 3 ? 10 : tier === 2 ? 8 : 7;
                        sim.powerUp = { type: 'magnet', timer: magSec };
                        bannerEmoji = '🧲';
                        bannerTitle = "Baker's Magnet!";
                        bannerSubtitle = `Pulls your next grab for ${magSec}s!`;
                        bannerTextClass = 'text-sky-700';
                      } else if (surpriseIdx === 4) {
                        // 5. Frosty Slow-Mo!
                        const slowSec = tier === 3 ? 8 : tier === 2 ? 7 : 6;
                        sim.powerUp = { type: 'freeze', timer: slowSec };
                        bannerEmoji = '❄️';
                        bannerTitle = 'Frosty Slow-Mo!';
                        bannerSubtitle = `Smooth slow drops for ${slowSec}s!`;
                        bannerTextClass = 'text-cyan-700';
                      } else {
                        // 6. Golden Heart Gift!
                        if (sim.lives < sim.maxLives) {
                          sim.lives += 1;
                          bannerEmoji = '💖';
                          bannerTitle = 'Golden Heart Gift!';
                          bannerSubtitle = 'Restored +1 Bakery Heart!';
                          bannerTextClass = 'text-pink-700';
                        } else {
                          const heartBonus = (tier === 3 ? 1200 : tier === 2 ? 850 : 600) * feverMult;
                          sim.score += heartBonus;
                          bannerEmoji = '💖';
                          bannerTitle = `Full-Hearts +${heartBonus}!`;
                          bannerSubtitle = 'Perfect Health Bonus!';
                          bannerTextClass = 'text-pink-700';
                        }
                      }

                      const sequenceWords =
                        sim.activeOrder.orderStyle === 'combo' &&
                        sim.stepIndex >= sim.activeOrder.steps.length
                          ? sim.activeOrder.steps
                              .map((s) => `${s.emoji} ${s.shortLabel}`)
                              .join(' + ')
                          : `${sim.combo}x Clean Streak · ${comboMult}× Multiplier!`;

                      sim.surpriseBanner = {
                        id: sim.nextBannerId++,
                        emoji: bannerEmoji,
                        headline,
                        sequenceWords,
                        title: bannerTitle,
                        subtitle: bannerSubtitle,
                        textClass: bannerTextClass,
                        timer: 2.5,
                      };
                    }
                  } else {
                    // Wrong topping / out-of-order ingredient
                    sim.combo = 0;
                    playChime(230, 'sine', 0.14);
                    sim.floatingTexts.push({
                      id: sim.nextTextId++,
                      text: `Grab ${neededStepForTick.emoji} ${neededStepForTick.shortLabel} next!`,
                      x: Math.max(130, Math.min(canvas.width - 130, sim.playerX)),
                      y: catchTopY - 26,
                      vy: -40,
                      life: 0.95,
                      maxLife: 0.95,
                      color: '#64748b',
                      scale: 0.95,
                    });
                    for (let p = 0; p < 6; p++) {
                      sim.particles.push({
                        x: item.x,
                        y: item.y,
                        vx: (Math.random() - 0.5) * 110,
                        vy: -Math.random() * 80,
                        life: 0.3,
                        maxLife: 0.3,
                        color: '#94a3b8',
                        size: 3,
                        shape: 'circle',
                      });
                    }
                  }
                }
                continue;
              }

              if (item.y > canvas.height + 50) {
                // Hard Mode: Missing a required sequence step breaks the combo so it cannot complete after a miss!
                if (
                  sim.mode === 'hard' &&
                  neededStepForTick &&
                  item.stepType === neededStepForTick.type
                ) {
                  const hadCombo = sim.combo > 0;
                  const restartedComboSequence =
                    sim.activeOrder.orderStyle === 'combo' && sim.stepIndex > 0;

                  sim.combo = 0;
                  if (restartedComboSequence) {
                    sim.stepIndex = 0;
                    sim.landingProgress = 1;
                    // Clear any leftover non-hazard step items so Step 1 drops cleanly with zero stale decoys
                    for (let k = sim.items.length - 1; k >= 0; k--) {
                      if (k !== i && !sim.items[k].isHazard && !sim.items[k].isGolden && !sim.items[k].isMystery) {
                        sim.items.splice(k, 1);
                        if (k < i) i -= 1;
                      }
                    }
                    // Promptly drop Step 1 again so the player can retry cleanly without waiting
                    sim.spawnTimer = Math.max(sim.spawnTimer, spawnInterval * 0.72);
                  }

                  playChime(260, 'sine', 0.14);
                  sim.floatingTexts.push({
                    id: sim.nextTextId++,
                    text: restartedComboSequence
                      ? 'Sequence missed! Restart combo — you got this! 💪'
                      : hadCombo
                      ? "Combo reset! 💪 Next one's yours!"
                      : pickCheer(MISS_CHEERS),
                    x: Math.max(210, Math.min(canvas.width - 210, item.x)),
                    y: canvas.height - 96,
                    vy: -36,
                    life: 1.15,
                    maxLife: 1.15,
                    color: restartedComboSequence ? '#d97706' : '#0284c7',
                    scale: 0.98,
                  });
                }
                sim.items.splice(i, 1);
              }
            }

            // Update particles
            for (let i = sim.particles.length - 1; i >= 0; i--) {
              const p = sim.particles[i];
              p.life -= dt;
              p.x += p.vx * dt;
              p.y += p.vy * dt;
              p.vy += 220 * dt;
              if (p.life <= 0) {
                sim.particles.splice(i, 1);
              }
            }

            // Update floating texts
            for (let i = sim.floatingTexts.length - 1; i >= 0; i--) {
              const ft = sim.floatingTexts[i];
              ft.life -= dt;
              ft.y += ft.vy * dt;
              if (ft.life <= 0) {
                sim.floatingTexts.splice(i, 1);
              }
            }

            // Sync React HUD state ONLY when a visible HUD value actually changes (zero 60fps React thrashing!)
            const snap = hudSnapshotRef.current;
            if (snap.score !== sim.score) {
              snap.score = sim.score;
              setScore(sim.score);
            }
            if (snap.combo !== sim.combo) {
              snap.combo = sim.combo;
              setCombo(sim.combo);
            }
            if (snap.bestStreak !== sim.bestStreak) {
              snap.bestStreak = sim.bestStreak;
              setBestStreak(sim.bestStreak);
            }
            if (snap.surprisesUnlocked !== sim.surprisesUnlocked) {
              snap.surprisesUnlocked = sim.surprisesUnlocked;
              setSurprisesUnlocked(sim.surprisesUnlocked);
            }
            const nextBannerId = sim.surpriseBanner ? sim.surpriseBanner.id : 0;
            if (snap.bannerId !== nextBannerId) {
              snap.bannerId = nextBannerId;
              setComboSurpriseBanner(sim.surpriseBanner ? { ...sim.surpriseBanner } : null);
            }
            const rawSpeedPct =
              sim.orderTimerMax > 0
                ? Math.round((sim.orderTimer / sim.orderTimerMax) * 100)
                : 0;
            const quantizedSpeedPct = Math.round(rawSpeedPct / 2) * 2;
            if (snap.orderSpeedPct !== quantizedSpeedPct) {
              snap.orderSpeedPct = quantizedSpeedPct;
              setOrderSpeedPct(quantizedSpeedPct);
            }
            if (snap.lives !== sim.lives) {
              snap.lives = sim.lives;
              setLives(sim.lives);
            }
            const elapsedSec = Math.floor(sim.elapsedTime);
            if (snap.elapsedSec !== elapsedSec) {
              snap.elapsedSec = elapsedSec;
              setElapsedTime(elapsedSec);
            }
            const speedDisplay = Math.round(sim.speedMultiplier * 10) / 10;
            if (snap.speedDisplay !== speedDisplay) {
              snap.speedDisplay = speedDisplay;
              setSpeedMultiplier(speedDisplay);
            }
            if (snap.speedLevel !== sim.speedLevel) {
              snap.speedLevel = sim.speedLevel;
              setSpeedLevel(sim.speedLevel);
            }
            if (snap.assembledCount !== sim.assembledCount) {
              snap.assembledCount = sim.assembledCount;
              setTotalTreatsAssembled(sim.assembledCount);
            }
            if (snap.orderId !== sim.activeOrder.id) {
              snap.orderId = sim.activeOrder.id;
              setActiveOrder(sim.activeOrder);
            }
            if (snap.stepIndex !== sim.stepIndex) {
              snap.stepIndex = sim.stepIndex;
              setCompletedStepCount(sim.stepIndex);
            }
            const isCelebrating = sim.celebrationTimer > 0;
            if (snap.isCelebrating !== isCelebrating) {
              snap.isCelebrating = isCelebrating;
              setIsCelebratingOrder(isCelebrating);
            }
            const powerUpKey = sim.powerUp
              ? `${sim.powerUp.type}-${Math.ceil(sim.powerUp.timer)}`
              : '';
            if (snap.powerUpKey !== powerUpKey) {
              snap.powerUpKey = powerUpKey;
              setActivePowerUp(sim.powerUp ? { ...sim.powerUp } : null);
            }
          }

          // --- 60FPS CANVAS RENDERING ---
          ctx.save();

          if (sim.cameraShake > 0) {
            ctx.translate(
              (Math.random() - 0.5) * sim.cameraShake,
              (Math.random() - 0.5) * sim.cameraShake
            );
          }

          // 1. Warm Bakery Kitchen Background
          ctx.fillStyle = isHolidayTheme ? '#f6faf7' : '#fbf6f0';
          ctx.fillRect(0, 0, canvas.width, canvas.height);

          // Soft bakery backsplash tiles
          ctx.strokeStyle = isHolidayTheme ? '#e4f0e8' : '#f3e5d7';
          ctx.lineWidth = 1;
          for (let y = 0; y < canvas.height; y += 48) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(canvas.width, y);
            ctx.stroke();
          }
          for (let x = 0; x < canvas.width; x += 48) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, canvas.height);
            ctx.stroke();
          }

          // Bakery wooden countertop floor at bottom
          const counterY = canvas.height - 28;
          const counterGrad = ctx.createLinearGradient(0, counterY, 0, canvas.height);
          if (isHolidayTheme) {
            counterGrad.addColorStop(0, '#dcfce7');
            counterGrad.addColorStop(1, '#fecdd3');
          } else {
            counterGrad.addColorStop(0, '#f6dfc7');
            counterGrad.addColorStop(1, '#e8c4a2');
          }
          ctx.fillStyle = counterGrad;
          ctx.fillRect(0, counterY, canvas.width, 28);
          ctx.fillStyle = isHolidayTheme ? '#0d4a36' : '#c48d62';
          ctx.fillRect(0, counterY, canvas.width, 3);

          // Atmospheric speed streaks & OVERDRIVE edge glow in Hard Mode!
          if (sim.mode === 'hard' && (sim.speedMultiplier >= 1.15 || sim.combo >= 6)) {
            ctx.save();
            const isOverdrive = sim.combo >= 6;
            const streakCount = Math.min(
              26,
              Math.floor((sim.speedMultiplier - 0.95) * 12) + (isOverdrive ? 8 : 0)
            );
            ctx.strokeStyle = isOverdrive
              ? `rgba(245, 158, 11, ${Math.min(0.32, 0.14 + Math.sin(timestamp * 0.012) * 0.06)})`
              : `rgba(219, 39, 119, ${Math.min(0.24, (sim.speedMultiplier - 0.95) * 0.1)})`;
            ctx.lineWidth = isOverdrive ? 2.2 : 1.6;
            for (let s = 0; s < streakCount; s++) {
              const sx = ((s * 67 + timestamp * 0.18) % (canvas.width - 20)) + 10;
              const sy = (timestamp * (0.65 * sim.speedMultiplier) + s * 83) % canvas.height;
              ctx.beginPath();
              ctx.moveTo(sx, sy);
              ctx.lineTo(sx, sy + 28 * Math.min(2.8, sim.speedMultiplier));
              ctx.stroke();
            }

            if (isOverdrive) {
              const pulseAlpha = 0.14 + Math.sin(timestamp * 0.01) * 0.05;
              const leftGlow = ctx.createLinearGradient(0, 0, 56, 0);
              leftGlow.addColorStop(0, `rgba(236, 72, 153, ${pulseAlpha.toFixed(3)})`);
              leftGlow.addColorStop(1, 'rgba(236, 72, 153, 0)');
              ctx.fillStyle = leftGlow;
              ctx.fillRect(0, 0, 56, canvas.height);

              const rightGlow = ctx.createLinearGradient(canvas.width, 0, canvas.width - 56, 0);
              rightGlow.addColorStop(0, `rgba(245, 158, 11, ${pulseAlpha.toFixed(3)})`);
              rightGlow.addColorStop(1, 'rgba(245, 158, 11, 0)');
              ctx.fillStyle = rightGlow;
              ctx.fillRect(canvas.width - 56, 0, 56, canvas.height);
            }
            ctx.restore();
          }

          // 2. Draw Falling Ingredients & Toppings
          const targetStep =
            sim.celebrationTimer <= 0 ? sim.activeOrder.steps[sim.stepIndex] : undefined;
          const isJumbo = sim.itemSize === 'jumbo';

          sim.items.forEach((item) => {
            const isTargetItem = Boolean(targetStep && item.stepType === targetStep.type);
            drawFallingToken(ctx, item, isTargetItem, isJumbo, timestamp);
          });

          // 2b. Sleek Dash Motion Trail in Hard Mode
          if (sim.mode === 'hard' && sim.trailPoints.length > 0) {
            sim.trailPoints.forEach((tp) => {
              ctx.save();
              ctx.globalAlpha = Math.max(0, tp.alpha * 0.45);
              ctx.translate(tp.x, trayY);
              drawCakeStand(ctx, sim.playerWidth, isHolidayTheme);
              ctx.restore();
            });
          }

          // 3. Draw Porcelain Bakery Cake Stand + REAL Dessert or Scratch Mixing Bowl!
          ctx.save();
          ctx.translate(sim.playerX, trayY);
          ctx.scale(sim.trayStretch, sim.traySquash);

          drawCakeStand(ctx, sim.playerWidth, isHolidayTheme);

          if (sim.mode === 'easy') {
            // Easy Mode: Real treat (Donut / Cupcake / Cookie / Cake) sits on stand,
            // and the topping visibly lands & stays right on top of the treat!
            const appliedTopping: ToppingVisual | null =
              sim.stepIndex >= 1 ? sim.activeOrder.finalTopping : null;
            drawRealDessertOnPlatform(
              ctx,
              sim.activeOrder.treatKind,
              appliedTopping,
              sim.landingProgress,
              isHolidayTheme,
              timestamp,
              isJumbo ? 1.08 : 0.96
            );
          } else if (sim.activeOrder.orderStyle === 'combo') {
            // Hard Mode 3-Combo Order: Layered 3-step visual build (Cake -> Icing -> Decorations!)
            drawComboBuildStation(
              ctx,
              sim.stepIndex,
              sim.activeOrder.treatKind,
              sim.activeOrder.finalTopping,
              sim.landingProgress,
              isHolidayTheme,
              timestamp,
              isJumbo ? 1.06 : 0.96
            );
          } else {
            // Hard Mode Scratch Order: Step-by-step Mixing Bowl -> Flour -> Water -> Spoon -> Mix -> Pan -> Oven/Fry -> Real Finished Treat!
            drawHardModeScratchStation(
              ctx,
              sim.stepIndex,
              sim.activeOrder.treatKind,
              sim.activeOrder.finalTopping,
              sim.landingProgress,
              isHolidayTheme,
              timestamp
            );
          }

          ctx.restore();

          // 3b. Expanding Golden Shockwave Ring when a 3-Combo Surprise triggers!
          if (sim.comboShockwave > 0 && sim.comboShockwave < 1) {
            drawComboShockwaveRing(ctx, sim.playerX, trayY - 40, sim.comboShockwave);
          }

          // 4. Draw Particles
          sim.particles.forEach((p) => {
            ctx.save();
            ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
            ctx.fillStyle = p.color;
            if (p.shape === 'star') {
              ctx.font = `${Math.round(p.size * 2.2)}px sans-serif`;
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText('✨', p.x, p.y);
            } else {
              ctx.beginPath();
              ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
          });

          // 5. Draw Floating In-Game Texts
          sim.floatingTexts.forEach((ft) => {
            ctx.save();
            const alpha = Math.max(0, Math.min(1, ft.life / (ft.maxLife * 0.42)));
            ctx.globalAlpha = alpha;
            const fontSize = Math.round(18 * (ft.scale || 1));
            ctx.font = `800 ${fontSize}px system-ui, -apple-system, sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';

            ctx.lineWidth = 4;
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
            ctx.strokeText(ft.text, ft.x, ft.y);

            ctx.fillStyle = ft.color;
            ctx.fillText(ft.text, ft.x, ft.y);
            ctx.restore();
          });

          ctx.restore();
        }
      }

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [
    gameState,
    isHolidayTheme,
    playChime,
    playMixSwirlSound,
    playBakeOrFrySound,
    playHazardBuzz,
    playOrderCompleteFanfare,
    playComboSurpriseFanfare,
    playSpeedUpFanfare,
  ]);

  const currentNextStep = activeOrder.steps[completedStepCount];

  return (
    <div className="fixed inset-0 z-50 bg-[#faf7f2] flex flex-col items-center justify-between overflow-hidden select-none">
      {/* ================================================================ */}
      {/* 1. TITLE SCREEN — Choose Easy (Young Kids) or Hard (Older Kids)  */}
      {/* ================================================================ */}
      {gameState === 'title' && (
        <div
          className={`relative w-full h-full flex flex-col items-center justify-between p-4 sm:p-6 overflow-y-auto z-10 ${
            isHolidayTheme
              ? 'bg-gradient-to-b from-emerald-50/75 via-white to-rose-50/60'
              : 'bg-gradient-to-b from-[#fff5eb] via-white to-pink-50/60'
          }`}
        >
          {/* Top Bar */}
          <div className="w-full max-w-4xl flex items-center justify-between gap-2 shrink-0">
            <button
              type="button"
              onClick={onExit}
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-stone-700 bg-white hover:bg-stone-50 border border-stone-200 shadow-2xs transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Studio</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowScoreboard(true)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-amber-900 bg-amber-50 hover:bg-amber-100 border border-amber-200 shadow-2xs transition-colors cursor-pointer"
              >
                <Trophy className="w-3.5 h-3.5 text-amber-600 fill-amber-400" />
                <span>Scoreboard</span>
              </button>

              <button
                type="button"
                onClick={() => setIsMuted(!isMuted)}
                className="p-2 rounded-xl text-stone-600 bg-white hover:bg-stone-50 border border-stone-200 shadow-2xs transition-colors cursor-pointer"
                title={isMuted ? 'Unmute Sound' : 'Mute Sound'}
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Center Title & Mode Setup */}
          <div className="flex flex-col items-center text-center my-auto py-4 space-y-4 max-w-2xl w-full">
            {/* Café Icon & Title */}
            <div className="flex flex-col items-center space-y-2">
              <div
                className={`relative w-20 h-20 sm:w-24 sm:h-24 rounded-full p-1 shadow-xl flex items-center justify-center ${
                  isHolidayTheme
                    ? 'bg-gradient-to-tr from-emerald-600 via-rose-500 to-amber-400 ring-4 ring-emerald-100'
                    : 'bg-gradient-to-tr from-[#5c2c18] via-pink-500 to-amber-400 ring-4 ring-pink-100'
                }`}
              >
                <div className="w-full h-full rounded-full bg-white overflow-hidden">
                  <img
                    src={KK_CAFE_LOGO}
                    alt="K. K.'s Café"
                    className="w-full h-full object-cover"
                  />
                </div>
                {isHolidayTheme && (
                  <span className="absolute -top-2.5 -right-1.5 text-xl select-none">🎅</span>
                )}
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-stone-900 font-display text-balance">
                {isHolidayTheme ? 'Holiday Treat Crafter' : 'Little Treat Crafter'}
              </h1>
              <p className="text-xs sm:text-sm text-stone-600 max-w-lg leading-relaxed">
                Catch toppings right onto real donuts, cupcakes, cookies &amp; cakes — or tackle{' '}
                <strong className="text-rose-700">Hard Mode</strong> with{' '}
                <strong className="text-fuchsia-700">🎁 3-Combo Surprises</strong> &amp; scratch
                baking!
              </p>
            </div>

            {/* Difficulty / Age Mode Cards (Easy Mode & Hard Mode with integrated 3-Combo Surprises!) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full text-left">
              <button
                type="button"
                onClick={() => handleSelectDifficulty('easy')}
                className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex flex-col gap-1.5 ${
                  difficulty === 'easy'
                    ? 'bg-emerald-50/90 border-emerald-500 shadow-md ring-2 ring-emerald-200'
                    : 'bg-white border-stone-200 hover:border-emerald-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm sm:text-base font-extrabold text-stone-900 font-display">
                    🌟 Easy Mode · Young Kids
                  </span>
                  {difficulty === 'easy' && (
                    <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </span>
                  )}
                </div>
                <p className="text-xs text-stone-600 leading-snug">
                  Donuts, Cupcakes, Cookies &amp; Cakes sit ready on your stand. Catch{' '}
                  <strong className="text-emerald-800">1 matching topping</strong> to finish each
                  treat!
                </p>
                <div className="text-[11px] font-semibold text-emerald-800 pt-1 mt-auto">
                  🍩 Donuts · 🧁 Cupcakes · 🍪 Cookies · 🎂 Cakes · 5 Hearts
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleSelectDifficulty('hard')}
                className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex flex-col gap-1.5 ${
                  difficulty === 'hard'
                    ? 'bg-rose-50/90 border-rose-500 shadow-md ring-2 ring-rose-200'
                    : 'bg-white border-stone-200 hover:border-rose-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm sm:text-base font-extrabold text-stone-900 font-display">
                    🔥 Hard Mode · Turbo Rush
                  </span>
                  {difficulty === 'hard' && (
                    <span className="w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </span>
                  )}
                </div>
                <p className="text-xs text-stone-600 leading-snug">
                  Starts smooth &amp;{' '}
                  <strong className="text-rose-800">ramps harder as you level up</strong>! Nail{' '}
                  <strong className="text-fuchsia-700">
                    🍰 Cake → 🍦 Icing → 🕯️ Decor
                  </strong>{' '}
                  combos,{' '}
                  <strong className="text-amber-700">⚡ Speed Bonuses</strong> &amp; Scratch Baking!
                </p>
                <div className="text-[11px] font-semibold text-rose-800 pt-1 mt-auto">
                  💖 4 Hearts · 🎁 3x/6x/9x Surprises · 🎯 Perfects · Up to 8× pts
                </div>
              </button>
            </div>

            {/* Treat Type Picker */}
            <div className="w-full bg-white rounded-2xl border border-stone-200 p-3 space-y-2 shadow-2xs">
              <div className="flex items-center justify-between text-xs font-bold text-stone-700 px-1">
                <span>Choose Treats to Craft</span>
                <span className="text-[11px] font-medium text-stone-500">
                  {difficulty === 'easy'
                    ? '1 topping per treat'
                    : '3-Combo (Cake → Icing → Decor) & Scratch Bake'}
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                {(
                  [
                    { id: 'all', label: '✨ All Treats' },
                    { id: 'cake', label: '🎂 Cakes' },
                    { id: 'cupcake', label: '🧁 Cupcakes' },
                    { id: 'donut', label: '🍩 Donuts' },
                    { id: 'cookie', label: '🍪 Cookies' },
                  ] as { id: TreatFilter; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTreatFilter(opt.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                      treatFilter === opt.id
                        ? isHolidayTheme
                          ? 'bg-emerald-700 text-white shadow-xs'
                          : 'bg-pink-600 text-white shadow-xs'
                        : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Primary Start & Scoreboard CTAs */}
            <div className="w-full space-y-2.5 pt-1">
              <button
                type="button"
                onClick={() => handleStartGame()}
                className={`w-full sm:w-auto px-8 py-3.5 text-white rounded-2xl font-extrabold text-base shadow-lg transition-all hover:scale-103 active:scale-98 cursor-pointer flex items-center justify-center gap-2 mx-auto ${
                  difficulty === 'easy'
                    ? 'bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 shadow-emerald-500/25'
                    : 'bg-gradient-to-r from-rose-600 via-pink-600 to-amber-500 shadow-pink-500/25'
                }`}
              >
                <Play className="w-5 h-5 fill-white" />
                <span>
                  {difficulty === 'easy'
                    ? 'Start Easy Baking'
                    : 'Start Hard Mode (3-Combo & Scratch)'}
                </span>
              </button>

              <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-stone-600 font-medium pt-0.5">
                <span className="inline-flex items-center gap-1 font-bold text-amber-800">
                  <Crown className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                  Record: {highestScore.toLocaleString()} pts ({scoreboard[0]?.bakerName})
                </span>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() =>
                    handleSetItemSize(itemSize === 'jumbo' ? 'standard' : 'jumbo')
                  }
                  className="underline hover:text-stone-900 cursor-pointer font-semibold"
                >
                  Icons: {itemSize === 'jumbo' ? 'Extra Big' : 'Standard'}
                </button>
              </div>

              <p className="text-[11px] font-medium text-stone-400">
                Slide with finger/mouse or use ← / → keys · Press Esc to Pause
              </p>
            </div>
          </div>

          <div className="text-[11px] text-stone-500 font-medium shrink-0">
            Playing as {bakerAvatar} {bakerName} · K. K. Café Studio
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* 2. ACTIVE PLAYFIELD — Top "Next Grab" HUD + Clear Bottom Platter */}
      {/* ================================================================ */}
      <div
        className={`relative w-full flex-1 flex flex-col overflow-hidden ${
          gameState === 'title' ? 'hidden' : 'h-full'
        }`}
      >
        {/* TOP HUD BAR (Unobtrusive, compact, keeps Next Grab clearly at the TOP!) */}
        {gameState === 'playing' && (
          <div
            className={`w-full shrink-0 z-20 border-b px-2.5 sm:px-4 py-2 space-y-2 shadow-xs ${
              isHolidayTheme
                ? 'bg-[#fcfdfb]/98 border-emerald-200'
                : 'bg-[#fffaf4]/98 border-pink-200'
            }`}
          >
            {/* Row 1: Back, Score, Mode/Hearts/Speed, Finish & Pause */}
            <div className="max-w-5xl mx-auto flex items-center justify-between gap-2 flex-wrap">
              {/* Left: Back + Score + Treats Count */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onExit}
                  className="flex items-center gap-1 px-2.5 py-1.5 bg-white hover:bg-stone-50 text-stone-800 rounded-xl font-bold text-xs border border-stone-200 shadow-2xs cursor-pointer"
                  title="Back to Studio"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-pink-600 stroke-[2.5]" />
                  <span className="hidden sm:inline">Exit</span>
                </button>

                <div className="flex items-center gap-2.5 bg-white rounded-xl border border-stone-200 px-3 py-1 shadow-2xs">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-stone-400 block leading-none">
                      Score
                    </span>
                    <span className="text-base sm:text-lg font-extrabold text-stone-900 font-display tabular-nums leading-tight block">
                      {score.toLocaleString()}
                    </span>
                  </div>
                  <div className="border-l border-stone-200 pl-2.5 text-xs font-bold text-pink-700 tabular-nums">
                    {totalTreatsAssembled} {activeOrder.finalReward}
                  </div>
                  {/* Live 3-Combo Surprise Meter (fills 1/3 -> 2/3 -> 🎁 Surprise!) */}
                  <div
                    className={`border-l border-stone-200 pl-2.5 flex items-center gap-1.5 ${
                      combo % 3 === 2 ? 'text-fuchsia-700' : 'text-stone-600'
                    }`}
                    title="Catch 3 right items in a row for a 3-Combo Surprise!"
                  >
                    <div className="flex items-center gap-0.5">
                      {[0, 1, 2].map((slot) => {
                        const mod = combo % 3;
                        const isFilled =
                          (combo > 0 && mod === 0 && Boolean(comboSurpriseBanner)) ||
                          slot < mod;
                        return (
                          <span
                            key={slot}
                            className={`w-2.5 h-2.5 rounded-full transition-all ${
                              isFilled
                                ? 'bg-amber-400 ring-2 ring-amber-200 scale-110'
                                : 'bg-stone-200'
                            }`}
                          />
                        );
                      })}
                    </div>
                    <span className="text-[11px] font-extrabold whitespace-nowrap tabular-nums flex items-center gap-1">
                      <Gift
                        className={`w-3.5 h-3.5 ${
                          combo % 3 === 2
                            ? 'text-fuchsia-600 animate-bounce'
                            : 'text-amber-500'
                        }`}
                      />
                      {combo % 3 === 2 ? (
                        <span className="text-fuchsia-700">Next!</span>
                      ) : combo > 1 ? (
                        <span className="inline-flex items-center gap-0.5 text-amber-600">
                          <Flame className="w-3 h-3 fill-amber-500 text-amber-500" />
                          {combo}x
                        </span>
                      ) : (
                        <span className="text-stone-500">{combo % 3}/3</span>
                      )}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right: Hearts, Mode/Speed, Save Score, Pause, Mute */}
              <div className="flex items-center gap-1.5 sm:gap-2">
                <div className="flex items-center gap-2 bg-white rounded-xl border border-stone-200 px-2.5 py-1.5 shadow-2xs">
                  <span
                    className={`text-[10px] font-extrabold uppercase tracking-wide ${
                      difficulty === 'easy' ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {difficulty === 'easy'
                      ? 'Easy'
                      : `Hard · Lv.${speedLevel} · ${speedMultiplier.toFixed(1)}x`}
                  </span>

                  <div className="flex items-center gap-0.5 border-l border-stone-200 pl-2">
                    {Array.from({ length: maxLives }).map((_, idx) => (
                      <Heart
                        key={idx}
                        className={`w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform ${
                          idx < lives
                            ? 'fill-rose-500 text-rose-500 scale-100'
                            : 'fill-stone-200 text-stone-300 scale-90'
                        }`}
                      />
                    ))}
                  </div>

                  <span className="hidden md:inline-flex items-center gap-1 text-[11px] font-bold text-stone-500 border-l border-stone-200 pl-2 tabular-nums">
                    <Timer className="w-3 h-3" />
                    {formatDuration(elapsedTime)}
                  </span>
                </div>

                {score > 0 && (
                  <button
                    type="button"
                    onClick={handleFinishAndSave}
                    className="flex items-center gap-1 px-2.5 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 rounded-xl text-xs font-bold shadow-2xs cursor-pointer whitespace-nowrap"
                    title="Finish shift & save score to Scoreboard"
                  >
                    <Flag className="w-3.5 h-3.5 text-amber-600" />
                    <span className="hidden sm:inline">Save Score</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setGameState('paused')}
                  className="p-2 bg-white hover:bg-stone-50 border border-stone-200 rounded-xl text-stone-700 shadow-2xs cursor-pointer"
                  title="Pause (Esc)"
                >
                  <Pause className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setIsMuted(!isMuted)}
                  className="p-2 bg-white hover:bg-stone-50 border border-stone-200 rounded-xl text-stone-700 shadow-2xs cursor-pointer"
                  title={isMuted ? 'Unmute' : 'Mute'}
                >
                  {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Row 2: PROMINENT TOP "NEXT GRAB" NOTIFICATION BAR (Green = Grab · Gold = Bonus · Red = Avoid!) */}
            <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 bg-white rounded-2xl border-2 border-emerald-400 px-3 py-1.5 shadow-sm">
              {/* Left: Active Order & Big Emerald-Matched Next Grab Instruction */}
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="text-2xl shrink-0">{activeOrder.finalReward}</span>
                <div className="min-w-0 text-left space-y-0.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-stone-500">
                    <span>Order #{totalTreatsAssembled + 1}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate font-bold text-stone-800">{activeOrder.name}</span>
                    {difficulty === 'hard' && combo >= 6 && (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-md bg-gradient-to-r from-amber-500 to-rose-500 text-white text-[9px] font-black uppercase tracking-wider shrink-0">
                        <Zap className="w-2.5 h-2.5 fill-white" />
                        Overdrive
                      </span>
                    )}
                  </div>
                  {isCelebratingOrder ? (
                    <div className="text-xs sm:text-sm font-extrabold text-emerald-700">
                      ✨ Delicious! Finished {activeOrder.name}!
                    </div>
                  ) : currentNextStep ? (
                    <div className="flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-stone-900">
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-600 text-white text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wide shrink-0">
                        ✓ Grab
                      </span>
                      <span className="inline-flex items-center justify-center text-lg sm:text-xl leading-none">
                        {currentNextStep.type === 'scratch-bake' ? (
                          <svg viewBox="0 0 28 28" className="w-6 h-6 shrink-0" aria-hidden="true">
                            <rect x="3" y="3" width="22" height="22" rx="4" fill="#f43f5e" stroke="#881337" strokeWidth="2" />
                            <rect x="5" y="5" width="18" height="5" rx="2" fill="#fff1f2" />
                            <circle cx="9" cy="7.5" r="1.3" fill="#334155" />
                            <circle cx="14" cy="7.5" r="1.3" fill="#334155" />
                            <circle cx="19" cy="7.5" r="1.3" fill="#334155" />
                            <rect x="7" y="11" width="14" height="1.8" rx="0.9" fill="#e2e8f0" />
                            <rect x="6" y="14" width="16" height="9" rx="2" fill="#fb923c" stroke="#7c2d12" strokeWidth="1.6" />
                            <line x1="8" y1="20" x2="20" y2="20" stroke="#7c2d12" strokeWidth="1.5" />
                            <path d="M10.5 20 A3.5 3.5 0 0 1 17.5 20 Z" fill="#fef08a" />
                          </svg>
                        ) : currentNextStep.type === 'scratch-pan' ? (
                          <svg viewBox="0 0 28 28" className="w-6 h-6 shrink-0" aria-hidden="true">
                            <path d="M5 13 C2 13 2 18 5 18" fill="none" stroke="#334155" strokeWidth="2.2" strokeLinecap="round" />
                            <path d="M23 13 C26 13 26 18 23 18" fill="none" stroke="#334155" strokeWidth="2.2" strokeLinecap="round" />
                            <path d="M5 12 L7 21 Q14 24 21 21 L23 12 Z" fill="#cbd5e1" stroke="#334155" strokeWidth="2" />
                            <ellipse cx="14" cy="12" rx="9" ry="3.4" fill="#fef3c7" stroke="#475569" strokeWidth="1.8" />
                          </svg>
                        ) : (
                          currentNextStep.emoji
                        )}
                      </span>
                      <span className="text-emerald-800 underline decoration-emerald-400 decoration-2">
                        {currentNextStep.name}
                      </span>
                    </div>
                  ) : null}
                  {difficulty === 'hard' && !isCelebratingOrder && (
                    <div className="flex items-center gap-1.5 pt-0.5">
                      <span className="text-[10px] font-extrabold text-amber-700 inline-flex items-center gap-0.5 shrink-0">
                        <Zap className="w-3 h-3 fill-amber-500 text-amber-600" />
                        Speed Bonus
                      </span>
                      <div className="w-28 sm:w-36 h-1.5 bg-stone-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-100 ${
                            orderSpeedPct > 45
                              ? 'bg-gradient-to-r from-amber-400 to-emerald-500'
                              : orderSpeedPct > 18
                              ? 'bg-amber-500'
                              : 'bg-rose-500'
                          }`}
                          style={{ width: `${orderSpeedPct}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Right: Step-by-Step Sequence + Cohesive Color Cue Key */}
              <div className="flex flex-col sm:items-end gap-1">
                <div className="flex items-center gap-1 flex-wrap justify-center">
                  {activePowerUp && (
                    <span className="text-[11px] font-extrabold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-lg mr-1 tabular-nums">
                      {activePowerUp.type === 'magnet'
                        ? '🧲 Magnet'
                        : activePowerUp.type === 'freeze'
                        ? '❄️ Slow'
                        : '🔥 2X'}{' '}
                      {Math.max(0, activePowerUp.timer).toFixed(0)}s
                    </span>
                  )}
                  {activeOrder.steps.map((step, idx) => {
                    const isDone = idx < completedStepCount;
                    const isCurrent = idx === completedStepCount && !isCelebratingOrder;
                    return (
                      <div
                        key={`${activeOrder.id}-${step.type}-${idx}`}
                        title={`Step ${idx + 1}: ${step.name}`}
                        className={`flex items-center gap-1 px-2 py-1 rounded-xl border text-xs font-bold transition-all ${
                          isDone
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                            : isCurrent
                            ? 'bg-emerald-100 border-emerald-500 text-emerald-950 ring-2 ring-emerald-300 scale-105'
                            : 'bg-stone-50 border-stone-200 text-stone-400'
                        }`}
                      >
                        {isDone ? (
                          <Check className="w-4 h-4 text-emerald-600 stroke-[3]" />
                        ) : step.type === 'scratch-bake' ? (
                          <svg viewBox="0 0 28 28" className="w-4 h-4 shrink-0" aria-hidden="true">
                            <rect x="3" y="3" width="22" height="22" rx="4" fill="#f43f5e" stroke="#881337" strokeWidth="2" />
                            <rect x="5" y="5" width="18" height="5" rx="2" fill="#fff1f2" />
                            <rect x="6" y="13" width="16" height="10" rx="2" fill="#fb923c" stroke="#7c2d12" strokeWidth="1.6" />
                            <path d="M10.5 20 A3.5 3.5 0 0 1 17.5 20 Z" fill="#fef08a" />
                          </svg>
                        ) : step.type === 'scratch-pan' ? (
                          <svg viewBox="0 0 28 28" className="w-4 h-4 shrink-0" aria-hidden="true">
                            <path d="M5 12 L7 21 Q14 24 21 21 L23 12 Z" fill="#cbd5e1" stroke="#334155" strokeWidth="2" />
                            <ellipse cx="14" cy="12" rx="9" ry="3.4" fill="#fef3c7" stroke="#475569" strokeWidth="1.8" />
                          </svg>
                        ) : (
                          <span className="text-base leading-none">{step.emoji}</span>
                        )}
                        {activeOrder.orderStyle === 'combo' && (
                          <span className="text-[11px] font-extrabold leading-none">
                            {step.shortLabel}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
                <div className="flex items-center justify-center sm:justify-end gap-2.5 text-[10px] font-bold text-stone-600">
                  <span className="inline-flex items-center gap-1 text-emerald-700">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
                    Green = Grab
                  </span>
                  {difficulty === 'hard' && (
                    <>
                      <span className="inline-flex items-center gap-1 text-red-600">
                        <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse inline-block" />
                        Red = Dodge!
                      </span>
                      <span className="hidden sm:inline-flex items-center gap-1 text-amber-700">
                        🎯 Center = Perfect!
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PLAYABLE CANVAS AREA — 100% Unobstructed at the Bottom! */}
        <div className="relative flex-1 w-full flex items-center justify-center overflow-hidden">
          <canvas
            ref={canvasRef}
            width={800}
            height={600}
            onPointerMove={handlePointerMove}
            onPointerDown={handlePointerDown}
            className="w-full h-full object-contain cursor-grab active:cursor-grabbing touch-none"
          />

          {/* Transparent Letter-Only 3-COMBO Notification (Zero opaque box so falling obstacles stay 100% visible!) */}
          {gameState === 'playing' && comboSurpriseBanner && (
            <div
              key={comboSurpriseBanner.id}
              className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 z-30 w-[94%] max-w-lg text-center space-y-0.5 bg-transparent opacity-85 animate-in zoom-in-95 fade-in duration-200"
            >
              <div
                className={`text-lg sm:text-2xl font-black uppercase tracking-wide font-display leading-tight flex items-center justify-center gap-1.5 ${comboSurpriseBanner.textClass} [text-shadow:0_2px_0_rgba(255,255,255,0.95),0_-2px_0_rgba(255,255,255,0.95),2px_0_0_rgba(255,255,255,0.95),-2px_0_0_rgba(255,255,255,0.95),0_3px_10px_rgba(0,0,0,0.16)]`}
              >
                <span>{comboSurpriseBanner.emoji}</span>
                <span>{comboSurpriseBanner.headline}</span>
                <span>🎁</span>
              </div>
              <div className="text-xs sm:text-sm font-black text-stone-900 leading-snug [text-shadow:0_1.5px_0_rgba(255,255,255,0.95),0_-1.5px_0_rgba(255,255,255,0.95),1.5px_0_0_rgba(255,255,255,0.95),-1.5px_0_0_rgba(255,255,255,0.95)]">
                {comboSurpriseBanner.sequenceWords}
              </div>
              <div
                className={`text-xs sm:text-sm font-black leading-snug ${comboSurpriseBanner.textClass} [text-shadow:0_1.5px_0_rgba(255,255,255,0.95),0_-1.5px_0_rgba(255,255,255,0.95),1.5px_0_0_rgba(255,255,255,0.95),-1.5px_0_0_rgba(255,255,255,0.95)]`}
              >
                {comboSurpriseBanner.title} · {comboSurpriseBanner.subtitle}
              </div>
            </div>
          )}
        </div>

        {/* ================================================================ */}
        {/* 3. PAUSE MODAL (Viewport-safe & always easy to close/exit)       */}
        {/* ================================================================ */}
        {gameState === 'paused' && (
          <div className="fixed inset-0 z-[9999] bg-stone-900/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
            <div className="w-full max-w-sm max-h-[90dvh] bg-white rounded-3xl shadow-2xl border border-stone-200 flex flex-col overflow-hidden">
              {/* Top Header with Exit X */}
              <div className="flex items-center justify-between px-5 pt-4 pb-2 shrink-0">
                <div className="flex items-center gap-2">
                  <span className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center text-base">
                    ⏸️
                  </span>
                  <h2 className="text-lg font-bold text-stone-900 font-display">Kitchen Paused</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setGameState('playing')}
                  aria-label="Resume game"
                  className="w-9 h-9 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Scrollable Middle */}
              <div className="overflow-y-auto flex-1 min-h-0 px-5 py-2 space-y-3 text-center">
                <p className="text-xs text-stone-600">
                  Mode:{' '}
                  <strong>
                    {difficulty === 'easy'
                      ? 'Easy (Young Kids)'
                      : 'Hard (3-Combo & Scratch Baking)'}
                  </strong>{' '}
                  · Score: <strong>{score.toLocaleString()} pts</strong>
                </p>

                {/* Icon Size Toggle */}
                <div className="p-3 bg-stone-50 rounded-2xl border border-stone-200 space-y-1.5 text-left">
                  <div className="flex items-center justify-between text-xs font-bold text-stone-800">
                    <span>Dropping Icon Size</span>
                    <span className="text-[11px] font-extrabold text-pink-700">
                      {itemSize === 'jumbo' ? 'Extra Big' : 'Large'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => handleSetItemSize('standard')}
                      className={`py-1.5 px-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        itemSize === 'standard'
                          ? 'bg-white border-pink-400 text-stone-900 shadow-2xs'
                          : 'bg-white/60 border-stone-200 text-stone-500'
                      }`}
                    >
                      Large
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSetItemSize('jumbo')}
                      className={`py-1.5 px-2 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${
                        itemSize === 'jumbo'
                          ? 'bg-pink-600 border-pink-600 text-white shadow-xs'
                          : 'bg-white/60 border-stone-200 text-stone-500'
                      }`}
                    >
                      Extra Big
                    </button>
                  </div>
                </div>
              </div>

              {/* Pinned Bottom Actions */}
              <div className="px-5 py-3.5 border-t border-stone-100 space-y-2 shrink-0 bg-white">
                <button
                  type="button"
                  onClick={() => setGameState('playing')}
                  className="w-full py-2.5 bg-pink-600 hover:bg-pink-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer"
                >
                  Resume Baking
                </button>
                {score > 0 && (
                  <button
                    type="button"
                    onClick={handleFinishAndSave}
                    className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
                  >
                    Finish &amp; Save Score
                  </button>
                )}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setGameState('title')}
                    className="py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                  >
                    Switch Mode
                  </button>
                  <button
                    type="button"
                    onClick={onExit}
                    className="py-2 bg-stone-100 hover:bg-rose-50 text-stone-700 hover:text-rose-700 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                  >
                    Exit Game
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* 4. SHIFT COMPLETE / GAME OVER MODAL (Viewport-safe & Always Exitable!) */}
        {/* ================================================================ */}
        {gameState === 'gameover' && (
          <div className="fixed inset-0 z-[9999] bg-stone-900/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
            <div className="w-full max-w-md max-h-[90dvh] bg-white rounded-3xl shadow-2xl border border-stone-200 flex flex-col overflow-hidden">
              {/* Always-visible Top Bar with Prominent Exit X */}
              <div className="flex items-center justify-between gap-2 px-5 pt-4 pb-2 border-b border-stone-100 shrink-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-pink-100 to-amber-100 text-xl flex items-center justify-center shrink-0">
                    {score >= 1500 ? '🏆' : '🧁'}
                  </div>
                  <div className="text-left min-w-0">
                    <h2 className="text-lg font-extrabold text-stone-900 font-display leading-tight truncate">
                      Great Baking, {bakerName}!
                    </h2>
                    <p className="text-[11px] text-stone-500 truncate">
                      {difficulty === 'hard'
                        ? 'Hard Mode (3-Combo & Scratch)'
                        : 'Easy Mode'}{' '}
                      · Round Complete
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onExit}
                  aria-label="Exit to Treat Studio"
                  title="Exit to Treat Studio"
                  className="w-9 h-9 rounded-full bg-stone-100 hover:bg-rose-100 text-stone-700 hover:text-rose-700 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable Middle Recap */}
              <div className="overflow-y-auto flex-1 min-h-0 px-5 py-3 space-y-3 text-center">
                {isNewHighScore ? (
                  <div className="p-2 bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 text-stone-900 rounded-2xl font-black text-xs shadow-xs flex items-center justify-center gap-1.5 border border-amber-300">
                    <Crown className="w-4 h-4 fill-amber-600 text-amber-800 shrink-0" />
                    <span>NEW #1 ALL-TIME BAKERY RECORD!</span>
                    <Sparkles className="w-4 h-4 text-amber-700 shrink-0" />
                  </div>
                ) : lastRunRank ? (
                  <div className="p-2 bg-amber-50 border border-amber-300 text-amber-900 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5">
                    <Trophy className="w-4 h-4 text-amber-600 fill-amber-400 shrink-0" />
                    <span>Saved at Rank #{lastRunRank} on the Scoreboard!</span>
                  </div>
                ) : null}

                {/* Strong Encouragement Banner */}
                <div className="p-3 bg-gradient-to-r from-pink-50 via-amber-50 to-emerald-50 border border-pink-200 rounded-2xl text-xs font-bold text-stone-800 leading-relaxed">
                  {totalTreatsAssembled >= 5 || bestStreak >= 6 ? (
                    <span>
                      🌟 Incredible work, <strong>{bakerName}</strong>! You reached{' '}
                      <strong>Lv.{speedLevel}</strong>, crafted{' '}
                      <strong>{totalTreatsAssembled} treats</strong>, and hit a{' '}
                      <strong>{bestStreak}x streak</strong> — you&apos;re a true K. K.&apos;s Café
                      superstar!
                    </span>
                  ) : totalTreatsAssembled >= 1 || surprisesUnlocked >= 1 ? (
                    <span>
                      💖 Awesome job, <strong>{bakerName}</strong>! You crafted{' '}
                      <strong>{totalTreatsAssembled} delicious treat{totalTreatsAssembled === 1 ? '' : 's'}</strong>{' '}
                      and unlocked <strong>{surprisesUnlocked} surprise{surprisesUnlocked === 1 ? '' : 's'}</strong> — you&apos;re getting faster and stronger every round!
                    </span>
                  ) : (
                    <span>
                      💪 Way to jump in, <strong>{bakerName}</strong>! Every master baker starts
                      right here — you&apos;ve got this! Jump back in and crush your next combo!
                    </span>
                  )}
                </div>

                <div className="bg-stone-50 rounded-2xl border border-stone-200 p-3 grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-stone-400 block">
                      Score
                    </span>
                    <span className="text-base sm:text-lg font-extrabold text-stone-900 font-display tabular-nums">
                      {score.toLocaleString()}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase text-stone-400 block">
                      Treats
                    </span>
                    <span className="text-base sm:text-lg font-extrabold text-pink-600 font-display tabular-nums">
                      {totalTreatsAssembled} 🧁
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase text-stone-400 block">
                      Surprises
                    </span>
                    <span className="text-base sm:text-lg font-extrabold text-fuchsia-600 font-display tabular-nums">
                      {surprisesUnlocked} 🎁
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase text-stone-400 block">
                      {difficulty === 'hard' ? 'Best Streak' : 'Time'}
                    </span>
                    <span className="text-base sm:text-lg font-extrabold text-amber-600 font-display tabular-nums">
                      {difficulty === 'hard' ? `${bestStreak}x 🔥` : formatDuration(elapsedTime)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Always-Visible Pinned Action Buttons */}
              <div className="px-5 py-3.5 border-t border-stone-100 space-y-2 shrink-0 bg-white">
                <button
                  type="button"
                  onClick={() => handleStartGame()}
                  className="w-full py-2.5 bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white rounded-xl text-sm font-extrabold shadow-md transition-colors cursor-pointer"
                >
                  Play Again
                </button>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setShowScoreboard(true)}
                    className="py-2 bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1"
                  >
                    <Trophy className="w-3.5 h-3.5 text-amber-600 fill-amber-400 shrink-0" />
                    <span>Scores</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setGameState('title')}
                    className="py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                  >
                    Modes
                  </button>
                  <button
                    type="button"
                    onClick={onExit}
                    className="py-2 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
                  >
                    Exit
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Shared Hall of Fame Scoreboard Modal */}
      <ScoreboardModal
        isOpen={showScoreboard}
        onClose={() => setShowScoreboard(false)}
        activeBakerName={bakerName}
      />
    </div>
  );
};
