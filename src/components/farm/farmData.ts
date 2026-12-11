export type FarmResourceId =
  | 'cowMilk'
  | 'goatMilk'
  | 'farmCream'
  | 'eggs'
  | 'duckEggs'
  | 'honey'
  | 'rawHoneycomb'
  | 'beeswax'
  | 'herbs'
  | 'wheatBerries'
  | 'strawberries'
  | 'pumpkin'
  | 'sweetCorn'
  | 'apples'
  | 'blueberries'
  | 'sunflowerSeeds'
  | 'lettuce'
  | 'carrots'
  | 'tomatoes'
  | 'sweetPeas'
  | 'pastryFlour'
  | 'wholeWheatFlour'
  | 'wheatBran'
  | 'buttermilk'
  | 'whey'
  | 'butter'
  | 'cowCheese'
  | 'goatCheese'
  | 'whippedCream'
  | 'yogurt'
  | 'ricotta'
  | 'honeyButter'
  | 'biscuitBatter'
  | 'creamCheese'
  | 'sourCream'
  | 'ghee'
  | 'goatIceCream'
  | 'goatMilkFudge'
  | 'honeyPastryTart'
  | 'branHoneyMuffin'
  | 'gheeHoneyShortbread'
  | 'beeswaxFudgeBox'
  | 'starlightGalette';

export type FarmPlayMode = 'toddler' | 'junior';

export type PassiveStationId = 'culturing' | 'simmer' | 'chilling';

export interface PassiveTimerJob {
  stationId: PassiveStationId;
  recipeId: FarmResourceId;
  label: string;
  emoji: string;
  startedAt: number;
  endsAt: number;
  outputQty: number;
}

export interface PassiveStationRecipe {
  id: FarmResourceId;
  stationId: PassiveStationId;
  name: string;
  shortName: string;
  emoji: string;
  inputs: Partial<Record<FarmResourceId, number>>;
  durationSecToddler: number;
  durationSecJunior: number;
  note: string;
}

export interface StorybookBonusTreat {
  id: FarmResourceId;
  name: string;
  emoji: string;
  description: string;
  inputs: Partial<Record<FarmResourceId, number>>;
  requiresStarlightUnlock?: boolean;
  starReward: number;
  accentBg: string;
  accentBorder: string;
}

export interface FarmResourceMeta {
  id: FarmResourceId;
  name: string;
  shortName: string;
  emoji: string;
  category: 'raw' | 'byproduct' | 'crafted' | 'milled' | 'basket' | 'treat';
  sourceHint: string;
}

export interface CraftRecipe {
  id: FarmResourceId;
  name: string;
  actionVerb: string;
  actionInstruction: string;
  emoji: string;
  inputs: Partial<Record<FarmResourceId, number>>;
  outputQty: number;
  byproduct?: { id: FarmResourceId; qty: number; label: string };
  tapsToddler: number;
  tapsJunior: number;
  stages: [string, string, string, string];
  farmFact: string;
  cafeUse: string;
  accentColor: string;
  stationType: 'churn' | 'press' | 'strain' | 'whisk' | 'swirl' | 'simmer' | 'fold';
}

export interface FarmProgressState {
  inventory: Record<FarmResourceId, number>;
  stars: number;
  ordersDelivered: number;
  zeroWasteSaves: number;
  totalChurns: number;
  honeyHarvests: number;
  millGrinds: number;
  basketsRedeemed: number;
  woolRibbonUnlocked: boolean;
  starlightTreatUnlocked: boolean;
  activeTimers: Record<PassiveStationId, PassiveTimerJob | null>;
  activeOrderIndex: number;
  unlockedFactIds: string[];
}

export const FARM_RESOURCES: Record<FarmResourceId, FarmResourceMeta> = {
  cowMilk: {
    id: 'cowMilk',
    name: 'Fresh Cow Milk',
    shortName: 'Cow Milk',
    emoji: '🥛',
    category: 'raw',
    sourceHint: "Unpack chilled milk from Ev's Meadowfarm Delivery Porch",
  },
  goatMilk: {
    id: 'goatMilk',
    name: 'Fresh Goat Milk',
    shortName: 'Goat Milk',
    emoji: '🐐',
    category: 'raw',
    sourceHint: "Unpack Daisy's milk from Ev's Meadowfarm Delivery Porch",
  },
  farmCream: {
    id: 'farmCream',
    name: 'Farm Cream',
    shortName: 'Farm Cream',
    emoji: '🧈',
    category: 'raw',
    sourceHint: "Unpack chilled cream from Ev's Meadowfarm Porch or Farm Basket",
  },
  eggs: {
    id: 'eggs',
    name: 'Farm Eggs',
    shortName: 'Eggs',
    emoji: '🥚',
    category: 'raw',
    sourceHint: "Unpack fresh eggs from Ev's Meadowfarm Delivery Porch",
  },
  duckEggs: {
    id: 'duckEggs',
    name: 'Duck Eggs',
    shortName: 'Duck Eggs',
    emoji: '🦆',
    category: 'basket',
    sourceHint: "Redeem a 4-emoji Farm Basket code with 🦆",
  },
  honey: {
    id: 'honey',
    name: 'Spun Golden Honey',
    shortName: 'Golden Honey',
    emoji: '🍯',
    category: 'raw',
    sourceHint: "Harvest golden clover honey at K. K.'s Café Beehives",
  },
  rawHoneycomb: {
    id: 'rawHoneycomb',
    name: 'Raw Honeycomb',
    shortName: 'Honeycomb',
    emoji: '🐝',
    category: 'raw',
    sourceHint: "Lift fresh comb frames from K. K.'s Café Beehives",
  },
  beeswax: {
    id: 'beeswax',
    name: 'Golden Beeswax',
    shortName: 'Beeswax',
    emoji: '🕯️',
    category: 'byproduct',
    sourceHint: "Saved automatically when spinning golden honey frames!",
  },
  herbs: {
    id: 'herbs',
    name: 'Garden Herbs',
    shortName: 'Herbs',
    emoji: '🌿',
    category: 'raw',
    sourceHint: "Snip from K. K.'s Pollinator Herb Garden",
  },
  wheatBerries: {
    id: 'wheatBerries',
    name: 'Meadowfarm Wheat Berries',
    shortName: 'Wheat Berries',
    emoji: '🌾',
    category: 'raw',
    sourceHint: "Unpack grain sacks on Ev's Meadowfarm Porch or redeem 🌾",
  },
  strawberries: {
    id: 'strawberries',
    name: 'Sun-Ripened Strawberries',
    shortName: 'Strawberries',
    emoji: '🍓',
    category: 'basket',
    sourceHint: "Redeem a 4-emoji Farm Basket code with 🍓",
  },
  pumpkin: {
    id: 'pumpkin',
    name: 'Autumn Pumpkin',
    shortName: 'Pumpkin',
    emoji: '🎃',
    category: 'basket',
    sourceHint: "Redeem a 4-emoji Farm Basket code with 🎃",
  },
  sweetCorn: {
    id: 'sweetCorn',
    name: 'Sweet Corn',
    shortName: 'Sweet Corn',
    emoji: '🌽',
    category: 'basket',
    sourceHint: "Redeem a 4-emoji Farm Basket code with 🌽",
  },
  apples: {
    id: 'apples',
    name: 'Orchard Apples',
    shortName: 'Apples',
    emoji: '🍎',
    category: 'basket',
    sourceHint: "Redeem a 4-emoji Farm Basket code with 🍎",
  },
  blueberries: {
    id: 'blueberries',
    name: 'Wild Blueberries',
    shortName: 'Blueberries',
    emoji: '🫐',
    category: 'basket',
    sourceHint: "Redeem a 4-emoji Farm Basket code with 🫐",
  },
  sunflowerSeeds: {
    id: 'sunflowerSeeds',
    name: 'Sunflower Seeds',
    shortName: 'Sunflower Seeds',
    emoji: '🌻',
    category: 'basket',
    sourceHint: "Redeem a 4-emoji Farm Basket code with 🌻",
  },
  lettuce: {
    id: 'lettuce',
    name: 'Crisp Lettuce',
    shortName: 'Crisp Lettuce',
    emoji: '🥬',
    category: 'basket',
    sourceHint: "Redeem a 4-emoji Farm Basket code with 🥬",
  },
  carrots: {
    id: 'carrots',
    name: 'Garden Carrots',
    shortName: 'Carrots',
    emoji: '🥕',
    category: 'basket',
    sourceHint: "Redeem a 4-emoji Farm Basket code with 🥕",
  },
  tomatoes: {
    id: 'tomatoes',
    name: 'Vine Tomatoes',
    shortName: 'Tomatoes',
    emoji: '🍅',
    category: 'basket',
    sourceHint: "Redeem a 4-emoji Farm Basket code with 🍅",
  },
  sweetPeas: {
    id: 'sweetPeas',
    name: 'Sweet Peas',
    shortName: 'Sweet Peas',
    emoji: '🫛',
    category: 'basket',
    sourceHint: "Redeem a 4-emoji Farm Basket code with 🫛",
  },
  pastryFlour: {
    id: 'pastryFlour',
    name: 'Stone-Ground Pastry Flour',
    shortName: 'Pastry Flour',
    emoji: '🧁',
    category: 'milled',
    sourceHint: 'Fine-grind Meadowfarm Wheat Berries in the Stone Mill',
  },
  wholeWheatFlour: {
    id: 'wholeWheatFlour',
    name: 'Whole Wheat Flour',
    shortName: 'Whole Wheat',
    emoji: '🥖',
    category: 'milled',
    sourceHint: 'Stone-grind Meadowfarm Wheat Berries in the Stone Mill',
  },
  wheatBran: {
    id: 'wheatBran',
    name: 'Toasted Wheat Bran',
    shortName: 'Wheat Bran',
    emoji: '🥣',
    category: 'byproduct',
    sourceHint: 'Sifted and saved automatically when milling wheat!',
  },
  buttermilk: {
    id: 'buttermilk',
    name: 'Tangy Buttermilk',
    shortName: 'Buttermilk',
    emoji: '🫙',
    category: 'byproduct',
    sourceHint: 'Saved automatically when churning butter!',
  },
  whey: {
    id: 'whey',
    name: 'Sweet Farm Whey',
    shortName: 'Sweet Whey',
    emoji: '🥣',
    category: 'byproduct',
    sourceHint: 'Saved automatically when making cheese!',
  },
  butter: {
    id: 'butter',
    name: 'Farmhouse Butter',
    shortName: 'Butter',
    emoji: '🧈',
    category: 'crafted',
    sourceHint: 'Churn Fresh Cow Milk',
  },
  cowCheese: {
    id: 'cowCheese',
    name: 'Farmhouse Cow Cheese',
    shortName: 'Cow Cheese',
    emoji: '🧀',
    category: 'crafted',
    sourceHint: 'Press Fresh Cow Milk curds',
  },
  goatCheese: {
    id: 'goatCheese',
    name: 'Creamy Herb Goat Cheese',
    shortName: 'Goat Cheese',
    emoji: '🍥',
    category: 'crafted',
    sourceHint: 'Strain Fresh Goat Milk & Herbs',
  },
  whippedCream: {
    id: 'whippedCream',
    name: 'Fluffy Whipped Cream',
    shortName: 'Whipped Cream',
    emoji: '🍦',
    category: 'crafted',
    sourceHint: 'Whisk chilled Cow Milk cream',
  },
  yogurt: {
    id: 'yogurt',
    name: 'Honey Farm Yogurt',
    shortName: 'Yogurt',
    emoji: '🍨',
    category: 'crafted',
    sourceHint: 'Swirl Goat Milk with Clover Honey',
  },
  ricotta: {
    id: 'ricotta',
    name: 'Zero-Waste Ricotta',
    shortName: 'Ricotta',
    emoji: '🍲',
    category: 'crafted',
    sourceHint: 'Simmer leftover Sweet Whey',
  },
  honeyButter: {
    id: 'honeyButter',
    name: 'Whipped Honey Butter',
    shortName: 'Honey Butter',
    emoji: '✨',
    category: 'crafted',
    sourceHint: 'Fold Farmhouse Butter with Honey',
  },
  biscuitBatter: {
    id: 'biscuitBatter',
    name: 'Buttermilk Pancake Batter',
    shortName: 'Biscuit Batter',
    emoji: '🥞',
    category: 'crafted',
    sourceHint: 'Mix saved Buttermilk with Fresh Eggs',
  },
  creamCheese: {
    id: 'creamCheese',
    name: 'Cultured Cream Cheese',
    shortName: 'Cream Cheese',
    emoji: '🫙',
    category: 'crafted',
    sourceHint: 'Culture Cow Milk & Farm Cream in the sunlit jars',
  },
  sourCream: {
    id: 'sourCream',
    name: 'Velvety Sour Cream',
    shortName: 'Sour Cream',
    emoji: '🥄',
    category: 'crafted',
    sourceHint: 'Culture Farm Cream in the sunlit culturing jars',
  },
  ghee: {
    id: 'ghee',
    name: 'Clarified Butter (Ghee)',
    shortName: 'Golden Ghee',
    emoji: '🫕',
    category: 'crafted',
    sourceHint: 'Gently simmer Farm Cream or Butter in the copper pot',
  },
  goatIceCream: {
    id: 'goatIceCream',
    name: 'Goat Milk Ice Cream',
    shortName: 'Goat Ice Cream',
    emoji: '🍨',
    category: 'crafted',
    sourceHint: 'Chill Goat Milk & Honey in the frosty stoneware bowl',
  },
  goatMilkFudge: {
    id: 'goatMilkFudge',
    name: 'Goat Milk Fudge',
    shortName: 'Goat Fudge',
    emoji: '🍫',
    category: 'crafted',
    sourceHint: 'Chill Goat Milk & Farm Cream in the frosty stoneware bowl',
  },
  honeyPastryTart: {
    id: 'honeyPastryTart',
    name: 'Honey-Glazed Pastry Tart',
    shortName: 'Honey Tart',
    emoji: '🥧',
    category: 'treat',
    sourceHint: 'Craft with Pastry Flour, Farmhouse Butter & Spun Golden Honey',
  },
  branHoneyMuffin: {
    id: 'branHoneyMuffin',
    name: 'Bran & Clover Honey Muffin',
    shortName: 'Bran Muffin',
    emoji: '🧁',
    category: 'treat',
    sourceHint: 'Craft with Whole Wheat Flour, Wheat Bran & Golden Honey',
  },
  gheeHoneyShortbread: {
    id: 'gheeHoneyShortbread',
    name: 'Honeycomb Butter Shortbread',
    shortName: 'Honey Shortbread',
    emoji: '🍪',
    category: 'treat',
    sourceHint: 'Craft with Pastry Flour, Farmhouse Butter & Raw Honeycomb',
  },
  beeswaxFudgeBox: {
    id: 'beeswaxFudgeBox',
    name: 'Beeswax Honey Box',
    shortName: 'Beeswax Box',
    emoji: '🎁',
    category: 'treat',
    sourceHint: 'Wrap Golden Honey & Butter treats in Golden Beeswax',
  },
  starlightGalette: {
    id: 'starlightGalette',
    name: 'Starlight Storybook Galette',
    shortName: 'Starlight Galette',
    emoji: '🌙',
    category: 'treat',
    sourceHint: 'Unlock with a 🌙 Night Harvest Farm Basket code!',
  },
};

export const CRAFT_RECIPES: CraftRecipe[] = [
  {
    id: 'butter',
    name: 'Farmhouse Butter',
    actionVerb: 'Churn Butter',
    actionInstruction: 'First put Fresh Cow Milk into the wooden churn, then pump up and down until golden butter forms!',
    emoji: '🧈',
    inputs: { cowMilk: 1 },
    outputQty: 1,
    byproduct: {
      id: 'buttermilk',
      qty: 1,
      label: '+1 Tangy Buttermilk saved (Zero Waste!)',
    },
    tapsToddler: 6,
    tapsJunior: 12,
    stages: [
      'Fresh Cow Milk',
      'Thickening Ripples',
      'Golden Butter Clumps',
      'Fresh Butter + Buttermilk!',
    ],
    farmFact:
      'When you churn milk into golden butter, the liquid left behind is real buttermilk—bakers save every drop to make extra-fluffy pancakes and biscuits!',
    cafeUse: 'Rich cakes, flaky pie crusts, and honey butter toast',
    accentColor: '#d97706',
    stationType: 'churn',
  },
  {
    id: 'honeyButter',
    name: 'Whipped Honey Butter',
    actionVerb: 'Fold Honey Butter',
    actionInstruction: 'Put your fresh Farmhouse Butter and Golden Honey into the bowl, then swirl them together!',
    emoji: '✨',
    inputs: { butter: 1, honey: 1 },
    outputQty: 1,
    tapsToddler: 4,
    tapsJunior: 8,
    stages: [
      'Soft Farmhouse Butter',
      'Golden Honey Swirl',
      'Silky Ribbon Fold',
      'Café Honey Butter!',
    ],
    farmFact:
      'Mixing fresh farm butter with K. K.\'s clover honey turns simple warm bread, muffins, and scones into a bakery favorite!',
    cafeUse: 'Warm café biscuits, cornbread, and cinnamon rolls',
    accentColor: '#ea580c',
    stationType: 'fold',
  },
  {
    id: 'biscuitBatter',
    name: 'Buttermilk Pancake Batter',
    actionVerb: 'Mix Batter',
    actionInstruction: 'Put your saved Buttermilk and Farm Eggs into the bowl, then whisk smoothly so nothing goes to waste!',
    emoji: '🥞',
    inputs: { buttermilk: 1, eggs: 1 },
    outputQty: 1,
    tapsToddler: 4,
    tapsJunior: 8,
    stages: [
      'Saved Buttermilk',
      'Fresh Farm Eggs',
      'Velvety Whisking',
      'Ready for the Griddle!',
    ],
    farmFact:
      'Using leftover buttermilk from churning butter gives pancakes and cakes extra fluffiness without wasting a single drop!',
    cafeUse: 'Sunday buttermilk pancakes, golden waffles, and fluffy biscuits',
    accentColor: '#b45309',
    stationType: 'swirl',
  },
  {
    id: 'cowCheese',
    name: 'Farmhouse Cow Cheese',
    actionVerb: 'Press Cheese',
    actionInstruction: 'Put 2 bottles of Fresh Cow Milk into the press, then turn the wheel to shape a golden wheel of cheese!',
    emoji: '🧀',
    inputs: { cowMilk: 2 },
    outputQty: 1,
    tapsToddler: 5,
    tapsJunior: 10,
    stages: [
      'Warming Cow Milk',
      'Soft Curds Forming',
      'Pressing Cheese Wheel',
      'Golden Farmhouse Cheese!',
    ],
    farmFact:
      'Pressing warm milk curds squeezes out extra moisture and shapes a firm, golden wheel of farmhouse cheese.',
    cafeUse: 'Savory café scones, cheese biscuits, and warm brunch plates',
    accentColor: '#ca8a04',
    stationType: 'press',
  },
];

export const PASSIVE_STATION_RECIPES: PassiveStationRecipe[] = [];

export const STORYBOOK_BONUS_TREATS: StorybookBonusTreat[] = [
  {
    id: 'honeyPastryTart',
    name: 'Honey-Glazed Pastry Tart',
    emoji: '🥧',
    description: 'Flaky stone-milled pastry baked with Farmhouse Butter & K. K.\'s spun clover honey.',
    inputs: { pastryFlour: 1, butter: 1, honey: 1 },
    starReward: 3,
    accentBg: 'bg-[#fef2d0]',
    accentBorder: 'border-[#dfb862]',
  },
  {
    id: 'branHoneyMuffin',
    name: 'Bran & Honey Morning Muffin',
    emoji: '🧁',
    description: 'Zero-waste toasted wheat bran & whole wheat flour glazed with golden honey.',
    inputs: { wholeWheatFlour: 1, wheatBran: 1, honey: 1 },
    starReward: 3,
    accentBg: 'bg-[#e3f2e6]',
    accentBorder: 'border-[#96bf9d]',
  },
  {
    id: 'gheeHoneyShortbread',
    name: 'Honeycomb Butter Shortbread',
    emoji: '🍪',
    description: 'Rich butter shortbread made with pastry flour and crowned with raw honeycomb.',
    inputs: { pastryFlour: 1, butter: 1, rawHoneycomb: 1 },
    starReward: 4,
    accentBg: 'bg-[#fde9cf]',
    accentBorder: 'border-[#e0ad6b]',
  },
  {
    id: 'starlightGalette',
    name: 'Starlight Storybook Galette',
    emoji: '🌙',
    description: 'Secret Night-Harvest pastry swirled with Whipped Honey Butter, pastry flour & farm eggs!',
    inputs: { pastryFlour: 1, honeyButter: 1, eggs: 1 },
    requiresStarlightUnlock: true,
    starReward: 6,
    accentBg: 'bg-[#ede9fe]',
    accentBorder: 'border-[#b9a7e6]',
  },
];

export const INITIAL_PASSIVE_TIMERS: Record<PassiveStationId, PassiveTimerJob | null> = {
  culturing: null,
  simmer: null,
  chilling: null,
};

export const INITIAL_FARM_INVENTORY: Record<FarmResourceId, number> = {
  cowMilk: 2,
  goatMilk: 0,
  farmCream: 0,
  eggs: 2,
  duckEggs: 0,
  honey: 2,
  rawHoneycomb: 1,
  beeswax: 0,
  herbs: 0,
  wheatBerries: 2,
  strawberries: 0,
  pumpkin: 0,
  sweetCorn: 0,
  apples: 0,
  blueberries: 0,
  sunflowerSeeds: 0,
  lettuce: 0,
  carrots: 0,
  tomatoes: 0,
  sweetPeas: 0,
  pastryFlour: 0,
  wholeWheatFlour: 0,
  wheatBran: 0,
  buttermilk: 0,
  whey: 0,
  butter: 0,
  cowCheese: 0,
  goatCheese: 0,
  whippedCream: 0,
  yogurt: 0,
  ricotta: 0,
  honeyButter: 0,
  biscuitBatter: 0,
  creamCheese: 0,
  sourCream: 0,
  ghee: 0,
  goatIceCream: 0,
  goatMilkFudge: 0,
  honeyPastryTart: 0,
  branHoneyMuffin: 0,
  gheeHoneyShortbread: 0,
  beeswaxFudgeBox: 0,
  starlightGalette: 0,
};

export const INITIAL_FARM_STATE: FarmProgressState = {
  inventory: { ...INITIAL_FARM_INVENTORY },
  stars: 0,
  ordersDelivered: 0,
  zeroWasteSaves: 0,
  totalChurns: 0,
  honeyHarvests: 0,
  millGrinds: 0,
  basketsRedeemed: 0,
  woolRibbonUnlocked: false,
  starlightTreatUnlocked: false,
  activeTimers: { ...INITIAL_PASSIVE_TIMERS },
  activeOrderIndex: 0,
  unlockedFactIds: [],
};

const STORAGE_PREFIX = 'kk_farmers_kitchen_v1_';

export function loadFarmProgress(accountId: string): FarmProgressState {
  if (typeof window === 'undefined') {
    return {
      ...INITIAL_FARM_STATE,
      inventory: { ...INITIAL_FARM_INVENTORY },
      activeTimers: { ...INITIAL_PASSIVE_TIMERS },
    };
  }
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${accountId || 'default'}`);
    if (!raw) {
      return {
        ...INITIAL_FARM_STATE,
        inventory: { ...INITIAL_FARM_INVENTORY },
        activeTimers: { ...INITIAL_PASSIVE_TIMERS },
      };
    }
    const parsed = JSON.parse(raw);
    return {
      ...INITIAL_FARM_STATE,
      ...parsed,
      inventory: {
        ...INITIAL_FARM_INVENTORY,
        ...(parsed.inventory || {}),
      },
      activeTimers: {
        ...INITIAL_PASSIVE_TIMERS,
        ...(parsed.activeTimers || {}),
      },
      unlockedFactIds: Array.isArray(parsed.unlockedFactIds) ? parsed.unlockedFactIds : [],
    };
  } catch {
    return {
      ...INITIAL_FARM_STATE,
      inventory: { ...INITIAL_FARM_INVENTORY },
      activeTimers: { ...INITIAL_PASSIVE_TIMERS },
    };
  }
}

export function saveFarmProgress(accountId: string, state: FarmProgressState): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${accountId || 'default'}`, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues gracefully
  }
}
