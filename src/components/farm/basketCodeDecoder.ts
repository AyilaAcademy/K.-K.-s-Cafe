import { FarmResourceId } from './farmData';

export interface BasketSlotOption {
  emoji: string;
  label: string;
  resourceId?: FarmResourceId;
  cosmeticBadge?: 'woolRibbon';
  modifier?: 'morning2x' | 'afternoonHoney' | 'nightStarlight';
  modifierHint?: string;
}

/**
 * Ev's Meadowfarm basket lookup table.
 * Slots 1, 2, and 3 accept ANY of these emojis in ANY order.
 */
export const MEADOWFARM_BASKET_ITEMS: BasketSlotOption[] = [
  { emoji: '🥛', label: 'Fresh Cow Milk', resourceId: 'cowMilk' },
  { emoji: '🥚', label: 'Farm Eggs', resourceId: 'eggs' },
  { emoji: '🦆', label: 'Duck Eggs', resourceId: 'duckEggs' },
  { emoji: '🌾', label: 'Wheat Berries', resourceId: 'wheatBerries' },
  { emoji: '🍓', label: 'Sun-Ripened Strawberries', resourceId: 'strawberries' },
  { emoji: '🍎', label: 'Orchard Apples', resourceId: 'apples' },
  { emoji: '🌽', label: 'Sweet Corn', resourceId: 'sweetCorn' },
  { emoji: '🥬', label: 'Crisp Lettuce', resourceId: 'lettuce' },
  { emoji: '🥕', label: 'Garden Carrots', resourceId: 'carrots' },
  { emoji: '🍅', label: 'Vine Tomatoes', resourceId: 'tomatoes' },
  { emoji: '🎃', label: 'Autumn Pumpkin', resourceId: 'pumpkin' },
  { emoji: '🫛', label: 'Sweet Peas', resourceId: 'sweetPeas' },
  {
    emoji: '🧶',
    label: 'Merino Wool Ribbon',
    cosmeticBadge: 'woolRibbon',
    modifierHint: 'Café Decor & Apron Badge',
  },
];

/**
 * Slot 4 Shift Bonus Modifiers
 */
export const BASKET_SLOT_4_OPTIONS: BasketSlotOption[] = [
  {
    emoji: '☀️',
    label: 'Morning Harvest',
    modifier: 'morning2x',
    modifierHint: '2× Ingredient Yield',
  },
  {
    emoji: '🌤️',
    label: 'Afternoon Harvest',
    modifier: 'afternoonHoney',
    modifierHint: '+1 Bonus Spun Honey',
  },
  {
    emoji: '🌙',
    label: 'Night Harvest',
    modifier: 'nightStarlight',
    modifierHint: 'Unlocks Starlight Treat',
  },
];

export interface DecodedBasketReward {
  resourceId: FarmResourceId;
  emoji: string;
  label: string;
  qty: number;
}

export interface DecodedBasketResult {
  valid: boolean;
  error?: string;
  normalizedCode: string;
  slots: [
    BasketSlotOption | null,
    BasketSlotOption | null,
    BasketSlotOption | null,
    BasketSlotOption | null
  ];
  rewards: DecodedBasketReward[];
  unlocksWoolRibbon: boolean;
  unlocksStarlightTreat: boolean;
  shiftLabel?: string;
  shiftBadge?: string;
}

/**
 * Strips Unicode variation selectors (FE0F) so pasted emojis like ☀ vs ☀️
 * and 🌤 vs 🌤️ decode identically and deterministically on every device.
 */
function normalizeEmojiKey(glyph: string): string {
  return glyph.replace(/\uFE0F/g, '').trim();
}

/**
 * Splits a user-pasted or typed string into clean emoji grapheme clusters,
 * ignoring whitespace so codes like "🥬 🧶 🌽 ☀️" or "🥬🧶🌽☀️" both work.
 */
export function segmentEmojiCode(raw: string): string[] {
  const cleaned = raw.replace(/\s+/g, '');
  if (!cleaned) return [];

  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const SegmenterCtor = (Intl as unknown as {
      Segmenter: new (locale: string, opts: { granularity: 'grapheme' }) => {
        segment: (str: string) => Iterable<{ segment: string }>;
      };
    }).Segmenter;
    const segmenter = new SegmenterCtor('en', { granularity: 'grapheme' });
    return Array.from(segmenter.segment(cleaned), (s) => s.segment).filter(Boolean);
  }

  return Array.from(cleaned.matchAll(/\p{Extended_Pictographic}\uFE0F?/gu), (m) => m[0]);
}

function matchOption(glyph: string | undefined, options: BasketSlotOption[]): BasketSlotOption | null {
  if (!glyph) return null;
  const key = normalizeEmojiKey(glyph);
  return options.find((opt) => normalizeEmojiKey(opt.emoji) === key) || null;
}

/**
 * Deterministically decodes a 4-emoji Ev's Meadowfarm Basket Code on the client side:
 * - Slots 1, 2, and 3 accept ANY of the 14 Meadowfarm items in ANY order.
 * - Slot 4 decodes the Shift Bonus Modifier (☀️, 🌤️, or 🌙).
 */
export function decodeFarmBasketCode(rawInput: string): DecodedBasketResult {
  const glyphs = segmentEmojiCode(rawInput);

  const s1 = matchOption(glyphs[0], MEADOWFARM_BASKET_ITEMS);
  const s2 = matchOption(glyphs[1], MEADOWFARM_BASKET_ITEMS);
  const s3 = matchOption(glyphs[2], MEADOWFARM_BASKET_ITEMS);
  const s4 = matchOption(glyphs[3], BASKET_SLOT_4_OPTIONS);

  const slots: [
    BasketSlotOption | null,
    BasketSlotOption | null,
    BasketSlotOption | null,
    BasketSlotOption | null
  ] = [s1, s2, s3, s4];

  if (glyphs.length === 0) {
    return {
      valid: false,
      normalizedCode: '',
      slots,
      rewards: [],
      unlocksWoolRibbon: false,
      unlocksStarlightTreat: false,
    };
  }

  if (glyphs.length !== 4) {
    return {
      valid: false,
      error: `Enter exactly 4 basket emojis (you have ${glyphs.length}).`,
      normalizedCode: glyphs.join(''),
      slots,
      rewards: [],
      unlocksWoolRibbon: false,
      unlocksStarlightTreat: false,
    };
  }

  const itemSlots = [s1, s2, s3];
  for (let i = 0; i < itemSlots.length; i++) {
    if (!itemSlots[i]) {
      return {
        valid: false,
        error: `Slot ${i + 1} needs one of the Meadowfarm emojis (🥛🥚🦆🌾🍓🍎🌽🥬🥕🍅🎃🫛🧶).`,
        normalizedCode: glyphs.join(''),
        slots,
        rewards: [],
        unlocksWoolRibbon: false,
        unlocksStarlightTreat: false,
      };
    }
  }

  if (!s4) {
    return {
      valid: false,
      error: 'Slot 4 needs a Harvest Shift emoji: ☀️ (Morning), 🌤️ (Afternoon), or 🌙 (Night).',
      normalizedCode: glyphs.join(''),
      slots,
      rewards: [],
      unlocksWoolRibbon: false,
      unlocksStarlightTreat: false,
    };
  }

  const multiplier = s4.modifier === 'morning2x' ? 2 : 1;
  const rewardMap = new Map<FarmResourceId, DecodedBasketReward>();
  let unlocksWoolRibbon = false;

  const addReward = (resourceId: FarmResourceId, emoji: string, label: string, qty: number) => {
    const existing = rewardMap.get(resourceId);
    if (existing) {
      existing.qty += qty;
    } else {
      rewardMap.set(resourceId, { resourceId, emoji, label, qty });
    }
  };

  [s1, s2, s3].forEach((slot) => {
    if (!slot) return;
    if (slot.cosmeticBadge === 'woolRibbon') {
      unlocksWoolRibbon = true;
    }
    if (slot.resourceId) {
      addReward(slot.resourceId, slot.emoji, slot.label, 1 * multiplier);
    }
  });

  if (s4.modifier === 'afternoonHoney') {
    addReward('honey', '🍯', 'Bonus Spun Honey', 1);
  }

  return {
    valid: true,
    normalizedCode: `${s1!.emoji}${s2!.emoji}${s3!.emoji}${s4.emoji}`,
    slots,
    rewards: Array.from(rewardMap.values()),
    unlocksWoolRibbon,
    unlocksStarlightTreat: s4.modifier === 'nightStarlight',
    shiftLabel: s4.label,
    shiftBadge: s4.modifierHint,
  };
}
