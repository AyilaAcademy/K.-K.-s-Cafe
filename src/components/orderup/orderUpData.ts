export type IngredientId =
  | 'flour'
  | 'eggs'
  | 'milk'
  | 'butter'
  | 'sugar'
  | 'cream'
  | 'honey'
  | 'strawberries'
  | 'tomatoes'
  | 'cheese'
  | 'chocolate'
  | 'apples';

export type CookingStationType = 'pot' | 'stove' | 'oven';
export type KitchenWorld = "Farmer's Kitchen" | "K. K.'s Café";
export type OrderUpMode = 'rush' | 'cozy';

export interface OrderUpIngredient {
  id: IngredientId;
  name: string;
  shortLabel: string;
  emoji: string;
  cardBg: string;
  cardBorder: string;
  pillColor: string;
}

export interface OrderUpDish {
  id: string;
  name: string;
  shortName: string;
  kitchen: KitchenWorld;
  emoji: string;
  station: CookingStationType;
  ingredients: [IngredientId, IngredientId, IngredientId];
  cookVerb: string;
  stationLabel: string;
  basePoints: number;
  accentHex: string;
}

export interface CustomerCharacter {
  id: 'bear' | 'bunny' | 'cat' | 'panda' | 'fox' | 'bee';
  name: string;
  greeting: string;
  happyQuotes: string[];
  shirtColor: string;
}

export interface OrderUpScoreEntry {
  id: string;
  bakerName: string;
  avatar: string;
  ordersCompleted: number;
  score: number;
  bestStreak: number;
  roundReached?: number;
  mode: OrderUpMode;
  date: string;
}

export type KitchenUpgradeId =
  | 'turbo-oven'
  | 'magic-spoon'
  | 'golden-skillet'
  | 'speed-sneakers'
  | 'party-tablecloths';

export interface KitchenUpgradeItem {
  id: KitchenUpgradeId;
  name: string;
  emoji: string;
  cost: number;
  perk: string;
  badgeColor: string;
}

export interface OrderUpShopProgress {
  coins: number;
  unlockedUpgrades: KitchenUpgradeId[];
}

export const ORDER_UP_INGREDIENTS: Record<IngredientId, OrderUpIngredient> = {
  flour: {
    id: 'flour',
    name: 'Farm Flour',
    shortLabel: 'Flour',
    emoji: '🌾',
    cardBg: 'bg-amber-50 hover:bg-amber-100',
    cardBorder: 'border-amber-300',
    pillColor: '#d97706',
  },
  eggs: {
    id: 'eggs',
    name: 'Fresh Eggs',
    shortLabel: 'Eggs',
    emoji: '🥚',
    cardBg: 'bg-orange-50 hover:bg-orange-100',
    cardBorder: 'border-orange-300',
    pillColor: '#ea580c',
  },
  milk: {
    id: 'milk',
    name: 'Meadow Milk',
    shortLabel: 'Milk',
    emoji: '🥛',
    cardBg: 'bg-sky-50 hover:bg-sky-100',
    cardBorder: 'border-sky-300',
    pillColor: '#0284c7',
  },
  butter: {
    id: 'butter',
    name: 'Golden Butter',
    shortLabel: 'Butter',
    emoji: '🧈',
    cardBg: 'bg-yellow-50 hover:bg-yellow-100',
    cardBorder: 'border-yellow-400',
    pillColor: '#ca8a04',
  },
  sugar: {
    id: 'sugar',
    name: 'Sweet Sugar',
    shortLabel: 'Sugar',
    emoji: '🍬',
    cardBg: 'bg-pink-50 hover:bg-pink-100',
    cardBorder: 'border-pink-300',
    pillColor: '#db2777',
  },
  cream: {
    id: 'cream',
    name: 'Whipped Cream',
    shortLabel: 'Cream',
    emoji: '🍦',
    cardBg: 'bg-sky-50/90 hover:bg-sky-100',
    cardBorder: 'border-indigo-300',
    pillColor: '#4f46e5',
  },
  honey: {
    id: 'honey',
    name: 'Clover Honey',
    shortLabel: 'Honey',
    emoji: '🍯',
    cardBg: 'bg-amber-100/75 hover:bg-amber-200/80',
    cardBorder: 'border-amber-400',
    pillColor: '#b45309',
  },
  strawberries: {
    id: 'strawberries',
    name: 'Sweet Berries',
    shortLabel: 'Berries',
    emoji: '🍓',
    cardBg: 'bg-rose-50 hover:bg-rose-100',
    cardBorder: 'border-rose-300',
    pillColor: '#e11d48',
  },
  tomatoes: {
    id: 'tomatoes',
    name: 'Garden Tomato',
    shortLabel: 'Tomato',
    emoji: '🍅',
    cardBg: 'bg-red-50 hover:bg-red-100',
    cardBorder: 'border-red-300',
    pillColor: '#dc2626',
  },
  cheese: {
    id: 'cheese',
    name: 'Farm Cheddar',
    shortLabel: 'Cheese',
    emoji: '🧀',
    cardBg: 'bg-yellow-100/70 hover:bg-yellow-200/75',
    cardBorder: 'border-amber-400',
    pillColor: '#d97706',
  },
  chocolate: {
    id: 'chocolate',
    name: 'Cocoa Chips',
    shortLabel: 'Cocoa',
    emoji: '🍫',
    cardBg: 'bg-stone-100 hover:bg-stone-200',
    cardBorder: 'border-amber-800/40',
    pillColor: '#78350f',
  },
  apples: {
    id: 'apples',
    name: 'Orchard Apple',
    shortLabel: 'Apple',
    emoji: '🍎',
    cardBg: 'bg-emerald-50 hover:bg-emerald-100',
    cardBorder: 'border-emerald-300',
    pillColor: '#059669',
  },
};

export const INGREDIENT_LIST: OrderUpIngredient[] = Object.values(ORDER_UP_INGREDIENTS);

export const ORDER_UP_DISHES: OrderUpDish[] = [
  // Simmer Pot — Drinks & Soups (6 dishes)
  {
    id: 'hot-chocolate',
    name: 'Classic Hot Chocolate',
    shortName: 'Hot Chocolate',
    kitchen: "K. K.'s Café",
    emoji: '☕',
    station: 'pot',
    ingredients: ['milk', 'chocolate', 'cream'],
    cookVerb: 'Stir in Simmer Pot',
    stationLabel: 'Simmer Pot',
    basePoints: 175,
    accentHex: '#6b3e26',
  },
  {
    id: 'honey-cocoa',
    name: 'Clover Honey Cocoa',
    shortName: 'Honey Cocoa',
    kitchen: "K. K.'s Café",
    emoji: '☕',
    station: 'pot',
    ingredients: ['milk', 'chocolate', 'honey'],
    cookVerb: 'Stir in Simmer Pot',
    stationLabel: 'Simmer Pot',
    basePoints: 155,
    accentHex: '#78350f',
  },
  {
    id: 'apple-cider',
    name: 'Warm Apple Cider',
    shortName: 'Apple Cider',
    kitchen: "Farmer's Kitchen",
    emoji: '🍎',
    station: 'pot',
    ingredients: ['apples', 'honey', 'sugar'],
    cookVerb: 'Stir in Simmer Pot',
    stationLabel: 'Simmer Pot',
    basePoints: 165,
    accentHex: '#dc2626',
  },
  {
    id: 'tomato-soup',
    name: 'Creamy Tomato Soup',
    shortName: 'Tomato Soup',
    kitchen: "Farmer's Kitchen",
    emoji: '🍲',
    station: 'pot',
    ingredients: ['tomatoes', 'butter', 'milk'],
    cookVerb: 'Stir in Simmer Pot',
    stationLabel: 'Simmer Pot',
    basePoints: 150,
    accentHex: '#dc2626',
  },
  {
    id: 'berry-oatmeal',
    name: 'Warm Berry Bowl',
    shortName: 'Berry Bowl',
    kitchen: "Farmer's Kitchen",
    emoji: '🥣',
    station: 'pot',
    ingredients: ['milk', 'strawberries', 'honey'],
    cookVerb: 'Stir in Simmer Pot',
    stationLabel: 'Simmer Pot',
    basePoints: 150,
    accentHex: '#e11d48',
  },
  {
    id: 'cheddar-chowder',
    name: 'Velvet Cheese Soup',
    shortName: 'Cheese Soup',
    kitchen: "Farmer's Kitchen",
    emoji: '🫕',
    station: 'pot',
    ingredients: ['cheese', 'milk', 'butter'],
    cookVerb: 'Stir in Simmer Pot',
    stationLabel: 'Simmer Pot',
    basePoints: 160,
    accentHex: '#d97706',
  },

  // Sizzling Stove — Griddle & Donuts (6 dishes)
  {
    id: 'glazed-donut',
    name: 'Sugar Glazed Donut',
    shortName: 'Glazed Donut',
    kitchen: "K. K.'s Café",
    emoji: '🍩',
    station: 'stove',
    ingredients: ['flour', 'sugar', 'cream'],
    cookVerb: 'Flip on Stove',
    stationLabel: 'Sizzling Stove',
    basePoints: 185,
    accentHex: '#ec4899',
  },
  {
    id: 'choco-donut',
    name: 'Chocolate Ring Donut',
    shortName: 'Choco Donut',
    kitchen: "K. K.'s Café",
    emoji: '🍩',
    station: 'stove',
    ingredients: ['flour', 'chocolate', 'sugar'],
    cookVerb: 'Flip on Stove',
    stationLabel: 'Sizzling Stove',
    basePoints: 185,
    accentHex: '#78350f',
  },
  {
    id: 'berry-waffles',
    name: 'Berry Cream Waffles',
    shortName: 'Berry Waffles',
    kitchen: "K. K.'s Café",
    emoji: '🧇',
    station: 'stove',
    ingredients: ['flour', 'strawberries', 'cream'],
    cookVerb: 'Flip on Stove',
    stationLabel: 'Sizzling Stove',
    basePoints: 180,
    accentHex: '#e11d48',
  },
  {
    id: 'honey-pancakes',
    name: 'Honey Butter Pancakes',
    shortName: 'Pancakes',
    kitchen: "Farmer's Kitchen",
    emoji: '🥞',
    station: 'stove',
    ingredients: ['flour', 'eggs', 'honey'],
    cookVerb: 'Flip on Stove',
    stationLabel: 'Sizzling Stove',
    basePoints: 170,
    accentHex: '#d97706',
  },
  {
    id: 'cheddar-toastie',
    name: 'Cheddar Melt Toastie',
    shortName: 'Cheese Melt',
    kitchen: "Farmer's Kitchen",
    emoji: '🥪',
    station: 'stove',
    ingredients: ['flour', 'butter', 'cheese'],
    cookVerb: 'Flip on Stove',
    stationLabel: 'Sizzling Stove',
    basePoints: 170,
    accentHex: '#ca8a04',
  },
  {
    id: 'apple-crepes',
    name: 'Orchard Apple Crepes',
    shortName: 'Apple Crepes',
    kitchen: "K. K.'s Café",
    emoji: '🥞',
    station: 'stove',
    ingredients: ['flour', 'milk', 'apples'],
    cookVerb: 'Flip on Stove',
    stationLabel: 'Sizzling Stove',
    basePoints: 170,
    accentHex: '#059669',
  },

  // Cozy Brick Oven — Cakes & Bakes (8 dishes)
  {
    id: 'birthday-cake',
    name: 'Celebration Birthday Cake',
    shortName: 'Birthday Cake',
    kitchen: "K. K.'s Café",
    emoji: '🎂',
    station: 'oven',
    ingredients: ['flour', 'eggs', 'sugar'],
    cookVerb: 'Bake in Brick Oven',
    stationLabel: 'Brick Oven',
    basePoints: 210,
    accentHex: '#ec4899',
  },
  {
    id: 'chocolate-cake',
    name: 'Triple Chocolate Cake',
    shortName: 'Choco Cake',
    kitchen: "K. K.'s Café",
    emoji: '🍰',
    station: 'oven',
    ingredients: ['flour', 'eggs', 'chocolate'],
    cookVerb: 'Bake in Brick Oven',
    stationLabel: 'Brick Oven',
    basePoints: 210,
    accentHex: '#78350f',
  },
  {
    id: 'strawberry-cake',
    name: 'Strawberry Shortcake',
    shortName: 'Berry Cake',
    kitchen: "K. K.'s Café",
    emoji: '🍰',
    station: 'oven',
    ingredients: ['flour', 'strawberries', 'sugar'],
    cookVerb: 'Bake in Brick Oven',
    stationLabel: 'Brick Oven',
    basePoints: 200,
    accentHex: '#e11d48',
  },
  {
    id: 'cinnamon-rolls',
    name: 'Sweet Cinnamon Rolls',
    shortName: 'Sugar Rolls',
    kitchen: "K. K.'s Café",
    emoji: '🥐',
    station: 'oven',
    ingredients: ['flour', 'butter', 'sugar'],
    cookVerb: 'Bake in Brick Oven',
    stationLabel: 'Brick Oven',
    basePoints: 190,
    accentHex: '#b45309',
  },
  {
    id: 'strawberry-cupcake',
    name: 'Strawberry Cupcake',
    shortName: 'Cupcake',
    kitchen: "K. K.'s Café",
    emoji: '🧁',
    station: 'oven',
    ingredients: ['flour', 'eggs', 'strawberries'],
    cookVerb: 'Bake in Brick Oven',
    stationLabel: 'Brick Oven',
    basePoints: 180,
    accentHex: '#db2777',
  },
  {
    id: 'choco-cookies',
    name: 'Choco Chip Cookies',
    shortName: 'Cookies',
    kitchen: "K. K.'s Café",
    emoji: '🍪',
    station: 'oven',
    ingredients: ['flour', 'butter', 'chocolate'],
    cookVerb: 'Bake in Brick Oven',
    stationLabel: 'Brick Oven',
    basePoints: 180,
    accentHex: '#92400e',
  },
  {
    id: 'apple-pie',
    name: 'Cinnamon Apple Pie',
    shortName: 'Apple Pie',
    kitchen: "K. K.'s Café",
    emoji: '🥧',
    station: 'oven',
    ingredients: ['flour', 'apples', 'honey'],
    cookVerb: 'Bake in Brick Oven',
    stationLabel: 'Brick Oven',
    basePoints: 190,
    accentHex: '#b45309',
  },
  {
    id: 'farm-biscuits',
    name: 'Golden Farm Biscuits',
    shortName: 'Biscuits',
    kitchen: "Farmer's Kitchen",
    emoji: '🥐',
    station: 'oven',
    ingredients: ['flour', 'butter', 'milk'],
    cookVerb: 'Bake in Brick Oven',
    stationLabel: 'Brick Oven',
    basePoints: 180,
    accentHex: '#d97706',
  },
];

export const ORDER_UP_CUSTOMERS: CustomerCharacter[] = [
  {
    id: 'bear',
    name: 'Barnaby Bear',
    greeting: 'My tummy is rumbling!',
    happyQuotes: ['YUM!! Best treat ever!', 'Honey-sweet perfection!', 'Thank you, Chef!'],
    shirtColor: '#e11d48',
  },
  {
    id: 'bunny',
    name: 'Sunny Bunny',
    greeting: 'Ooh, everything smells good!',
    happyQuotes: ['Hop-hop hooray!!', 'So warm and delicious!', 'Five bunny stars!'],
    shirtColor: '#ec4899',
  },
  {
    id: 'cat',
    name: 'Coco Cat',
    greeting: 'Can I order a favorite?',
    happyQuotes: ['Purr-fectly cooked!!', 'Meow-velous café treat!', 'I love K. K. Café!'],
    shirtColor: '#7c3aed',
  },
  {
    id: 'panda',
    name: 'Pippa Panda',
    greeting: 'Yay! Kitchen time!',
    happyQuotes: ['Super yummy!!', 'You cooked that so fast!', 'My favorite kitchen!'],
    shirtColor: '#059669',
  },
  {
    id: 'fox',
    name: 'Farmer Fox',
    greeting: 'Fresh from the meadow!',
    happyQuotes: ['Top-notch farm cooking!', 'Delicious and cozy!', 'Order Up champion!'],
    shirtColor: '#ea580c',
  },
  {
    id: 'bee',
    name: 'Honey Bee',
    greeting: 'Buzzing by for a bite!',
    happyQuotes: ['Buzzz-tastic flavor!!', 'Sweetest kitchen in town!', 'Bravo, little chef!'],
    shirtColor: '#d97706',
  },
];

const ORDER_UP_SCORES_KEY = 'kk_order_up_scores_v1';

export const DEFAULT_ORDER_UP_SCORES: OrderUpScoreEntry[] = [
  {
    id: 'orderup-kk-4000',
    bakerName: 'Chef K. K.',
    avatar: '👑',
    ordersCompleted: 12,
    score: 4000,
    bestStreak: 6,
    roundReached: 3,
    mode: 'rush',
    date: 'Oct 18',
  },
  {
    id: 'orderup-ashley-seed',
    bakerName: 'Ashley',
    avatar: '👩‍🍳',
    ordersCompleted: 8,
    score: 2650,
    bestStreak: 4,
    roundReached: 2,
    mode: 'rush',
    date: 'Oct 19',
  },
  {
    id: 'orderup-cj-seed',
    bakerName: 'C.J.',
    avatar: '🍪',
    ordersCompleted: 7,
    score: 2240,
    bestStreak: 4,
    roundReached: 2,
    mode: 'cozy',
    date: 'Oct 22',
  },
];

function ensureOrderUpDefaults(list: OrderUpScoreEntry[]): { entries: OrderUpScoreEntry[]; changed: boolean } {
  let changed = false;
  let updated = [...list];
  const isKk = (name?: string) => {
    const norm = (name || '').toLowerCase().replace(/[\.\s]/g, '');
    return norm === 'chefkk' || norm === 'kk';
  };
  const hasKk4000 = updated.some((s) => isKk(s.bakerName) && s.score >= 4000);
  if (!hasKk4000) {
    updated.push(DEFAULT_ORDER_UP_SCORES[0]);
    changed = true;
  }
  if (changed) {
    updated = updated.sort((a, b) => (b.score !== a.score ? b.score - a.score : b.ordersCompleted - a.ordersCompleted));
  }
  return { entries: updated, changed };
}

export function loadOrderUpScores(): OrderUpScoreEntry[] {
  if (typeof window === 'undefined') return DEFAULT_ORDER_UP_SCORES;
  try {
    const raw = localStorage.getItem(ORDER_UP_SCORES_KEY);
    if (!raw) {
      localStorage.setItem(ORDER_UP_SCORES_KEY, JSON.stringify(DEFAULT_ORDER_UP_SCORES));
      return DEFAULT_ORDER_UP_SCORES;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.setItem(ORDER_UP_SCORES_KEY, JSON.stringify(DEFAULT_ORDER_UP_SCORES));
      return DEFAULT_ORDER_UP_SCORES;
    }
    const { entries, changed } = ensureOrderUpDefaults(parsed);
    if (changed) {
      localStorage.setItem(ORDER_UP_SCORES_KEY, JSON.stringify(entries));
    }
    return entries;
  } catch {
    return DEFAULT_ORDER_UP_SCORES;
  }
}

export async function fetchSharedOrderUpScores(): Promise<OrderUpScoreEntry[] | null> {
  try {
    const res = await fetch('/api/order-up-scores');
    if (!res.ok) return null;
    const data = await res.json();
    if (Array.isArray(data.entries) && data.entries.length > 0) {
      const local = loadOrderUpScores();
      const map = new Map<string, OrderUpScoreEntry>();
      local.forEach((s) => map.set(s.id, s));
      data.entries.forEach((s: OrderUpScoreEntry) => map.set(s.id, s));
      const { entries } = ensureOrderUpDefaults(
        Array.from(map.values()).sort((a, b) =>
          b.score !== a.score ? b.score - a.score : b.ordersCompleted - a.ordersCompleted
        )
      );
      localStorage.setItem(ORDER_UP_SCORES_KEY, JSON.stringify(entries.slice(0, 25)));
      return entries.slice(0, 25);
    }
  } catch {
    // network sync optional
  }
  return null;
}

export const ORDER_UP_UPGRADES: KitchenUpgradeItem[] = [
  {
    id: 'speed-sneakers',
    name: 'Speedy Chef Sneakers',
    emoji: '👟',
    cost: 100,
    perk: 'Chef zips 35% faster between tables, kitchen & pantry!',
    badgeColor: 'bg-sky-100 text-sky-900 border-sky-300',
  },
  {
    id: 'party-tablecloths',
    name: 'Party Café Tablecloths',
    emoji: '🌸',
    cost: 110,
    perk: 'Gives guests +18s extra patience at every meal table!',
    badgeColor: 'bg-pink-100 text-pink-900 border-pink-300',
  },
  {
    id: 'turbo-oven',
    name: 'Turbo Brick Oven',
    emoji: '🔥',
    cost: 120,
    perk: 'Cakes, cupcakes & rolls bake 50% faster in the oven!',
    badgeColor: 'bg-rose-100 text-rose-900 border-rose-300',
  },
  {
    id: 'magic-spoon',
    name: 'Auto-Stir Magic Spoon',
    emoji: '🪄',
    cost: 140,
    perk: 'Simmer Pot brews hot chocolate & soups 2x faster automatically!',
    badgeColor: 'bg-purple-100 text-purple-900 border-purple-300',
  },
  {
    id: 'golden-skillet',
    name: 'Golden Star Skillet',
    emoji: '🍳',
    cost: 150,
    perk: 'Wider ⭐ Flip zone + +35 bonus points on every skillet dish!',
    badgeColor: 'bg-amber-100 text-amber-950 border-amber-300',
  },
];

const ORDER_UP_SHOP_KEY = 'kk_order_up_shop_v1';
const DEFAULT_SHOP_PROGRESS: OrderUpShopProgress = {
  coins: 250,
  unlockedUpgrades: [],
};

export function loadOrderUpShopProgress(): OrderUpShopProgress {
  if (typeof window === 'undefined') return DEFAULT_SHOP_PROGRESS;
  try {
    const raw = localStorage.getItem(ORDER_UP_SHOP_KEY);
    if (!raw) {
      localStorage.setItem(ORDER_UP_SHOP_KEY, JSON.stringify(DEFAULT_SHOP_PROGRESS));
      return DEFAULT_SHOP_PROGRESS;
    }
    const parsed = JSON.parse(raw);
    if (typeof parsed?.coins === 'number' && Array.isArray(parsed?.unlockedUpgrades)) {
      return {
        coins: Math.max(0, parsed.coins),
        unlockedUpgrades: parsed.unlockedUpgrades,
      };
    }
  } catch {
    // ignore
  }
  return DEFAULT_SHOP_PROGRESS;
}

export function saveOrderUpShopProgress(next: OrderUpShopProgress): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(ORDER_UP_SHOP_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota
  }
}

export function saveOrderUpScore(
  entry: Omit<OrderUpScoreEntry, 'id' | 'date'> & { id?: string }
): { entries: OrderUpScoreEntry[]; isBestOrders: boolean; savedEntry: OrderUpScoreEntry } {
  const current = loadOrderUpScores();
  const prevBestOrders = current.reduce(
    (max, item) => Math.max(max, item.ordersCompleted),
    0
  );
  const entryId = entry.id || `orderup-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const savedEntry: OrderUpScoreEntry = {
    id: entryId,
    bakerName: entry.bakerName || 'Chef K. K.',
    avatar: entry.avatar || '👑',
    ordersCompleted: entry.ordersCompleted,
    score: entry.score,
    bestStreak: entry.bestStreak,
    roundReached: entry.roundReached || 1,
    mode: entry.mode,
    date: new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    }),
  };

  const withoutSameRun = current.filter((item) => item.id !== entryId);
  const { entries: withDefaults } = ensureOrderUpDefaults([savedEntry, ...withoutSameRun]);
  const updated = withDefaults
    .sort((a, b) =>
      b.score !== a.score
        ? b.score - a.score
        : b.ordersCompleted - a.ordersCompleted
    )
    .slice(0, 25);
  try {
    localStorage.setItem(ORDER_UP_SCORES_KEY, JSON.stringify(updated));
    fetch('/api/order-up-scores', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ entry: savedEntry }),
    }).catch(() => {});
  } catch {
    // ignore storage quota
  }
  return {
    entries: updated,
    isBestOrders: entry.ordersCompleted > 0 && entry.ordersCompleted >= prevBestOrders,
    savedEntry,
  };
}
