import { Treat, Ingredient, CompletedBakeCard } from '../types/treat';
import { STARTER_TREATS } from '../data/starterTreats';
import { 
  persistPhotoToVault, 
  getAllVaultPhotos, 
  persistCompletedCardToVault, 
  getAllCompletedCardsFromVault, 
  deleteCompletedCardFromVault 
} from './photoStorage';

const STORAGE_KEY_TREATS = 'sugarcraft_treats_v1';
const STORAGE_KEY_PROFILE = 'sugarcraft_profile_v1';
const STORAGE_KEY_EXTRA_GROCERIES = 'sugarcraft_extra_groceries_v1';
const STORAGE_KEY_ACCOUNTS = 'sugarcraft_accounts_v2';
const STORAGE_KEY_ACTIVE_ACCOUNT_ID = 'sugarcraft_active_account_id_v2';
const STORAGE_KEY_DEVICE_DEFAULT_ACCOUNT_ID = 'sugarcraft_device_default_account_id_v2';

export type BakerRole = 'owner' | 'co-owner' | 'family' | 'guest' | 'friend';

export interface BakerBakeRecord {
  id: string;
  treatId: string;
  treatTitle: string;
  treatImage?: string;
  bakedAt: string; // ISO date YYYY-MM-DD
  rating?: number;
  notes?: string;
  photo?: string;
}

export interface ExtraGroceryItem {
  id: string;
  name: string;
  amount: string;
  checked: boolean;
  category: string;
  inPantry?: boolean;
}

export interface BakerAccount {
  id: string;
  bakerName: string;
  role: BakerRole;
  avatar: string; // Emoji avatar icon, e.g. 👑, 👩‍🍳, 🧁, 🍪, 🍓, 🐻, 🪄, ⭐
  avatarSeed: string;
  tempUnit: 'F' | 'C';
  weeklyBakeGoal: number;
  isOwner?: boolean;
  tagline?: string;
  favoriteTreatIds: string[];
  bakeHistory: BakerBakeRecord[];
  personalGroceryTreatIds: string[];
  extraGroceries: ExtraGroceryItem[];
  createdAt: string;
}

// Active Baker Profile view & edit interface
export interface BakerProfile {
  id?: string;
  bakerName: string;
  avatarSeed: string;
  tempUnit: 'F' | 'C';
  weeklyBakeGoal?: number;
  role?: BakerRole;
  avatar?: string;
  tagline?: string;
  isOwner?: boolean;
}

const DEFAULT_KK_ACCOUNT: BakerAccount = {
  id: 'account-kk',
  bakerName: 'Chef K. K.',
  role: 'owner',
  avatar: '👑',
  avatarSeed: 'chef-kk',
  tempUnit: 'F',
  weeklyBakeGoal: 2,
  isOwner: true,
  tagline: 'Head Chef & Founder of KK Café',
  favoriteTreatIds: ['kk-signature-cupcakes', 'kk-fudge-brownies', 'rainbow-crispy-treats'],
  bakeHistory: [
    {
      id: 'bake-kk-init-1',
      treatId: 'kk-signature-cupcakes',
      treatTitle: "KK's Signature Crown Cherry Cupcakes",
      treatImage: '/treat_confetti_cupcakes_1792273446720.jpg',
      photo: '/treat_confetti_cupcakes_1792273446720.jpg',
      bakedAt: new Date(Date.now() - 2 * 86400000).toISOString().split('T')[0],
      rating: 5,
      notes: 'Super fluffy frosting and gorgeous crown cherries on top!',
    },
    {
      id: 'bake-kk-init-2',
      treatId: 'rainbow-crispy-treats',
      treatTitle: '4-Ingredient Rainbow Star Crispy Treats',
      treatImage: '/treat_rainbow_crispy_treats_1792274637006.jpg',
      photo: '/treat_rainbow_crispy_treats_1792274637006.jpg',
      bakedAt: new Date().toISOString().split('T')[0],
      rating: 5,
      notes: 'Cut into stars with golden sprinkles. Huge family favorite!',
    },
  ],
  personalGroceryTreatIds: ['kk-signature-cupcakes', 'rainbow-crispy-treats'],
  extraGroceries: [
    {
      id: 'extra-kk-1',
      name: 'Cute gold star cupcake toppers',
      amount: '1 pack',
      checked: false,
      category: 'Decorating',
    },
  ],
  createdAt: '2026-10-01',
};

const DEFAULT_ASHLEY_ACCOUNT: BakerAccount = {
  id: 'account-ashley',
  bakerName: 'Ashley',
  role: 'co-owner',
  avatar: '👩‍🍳',
  avatarSeed: 'ashley-baker',
  tempUnit: 'F',
  weeklyBakeGoal: 3,
  isOwner: false,
  tagline: 'Studio Co-Owner & Pastry Partner (Me)',
  favoriteTreatIds: ['kk-crown-cupcakes', 'kk-lemon-sunshine-tart'],
  bakeHistory: [
    {
      id: 'bake-ashley-1',
      treatId: 'kk-crown-cupcakes',
      treatTitle: "KK's Signature Crown Cherry Cupcakes",
      bakedAt: '2026-10-18',
      rating: 5,
      notes: 'Frosted together with K. K.! Tasted bakery-fresh and looked magical.',
    },
  ],
  personalGroceryTreatIds: ['kk-crown-cupcakes'],
  extraGroceries: [],
  createdAt: '2026-10-01',
};

export const DEFAULT_CJ_ACCOUNT: BakerAccount = {
  id: 'account-cj',
  bakerName: 'C.J.',
  role: 'family',
  avatar: '🍪',
  avatarSeed: 'cj-baker',
  tempUnit: 'F',
  weeklyBakeGoal: 3,
  isOwner: false,
  tagline: 'Little Treat Crafter & Junior Master Baker',
  favoriteTreatIds: ['kk-signature-cupcakes', 'rainbow-crispy-treats', 'chocolate-fruit-skewers'],
  bakeHistory: [
    {
      id: 'bake-cj-1',
      treatId: 'rainbow-crispy-treats',
      treatTitle: '4-Ingredient Rainbow Star Crispy Treats',
      treatImage: '/treat_rainbow_crispy_treats_1792274637006.jpg',
      photo: '/treat_rainbow_crispy_treats_1792274637006.jpg',
      bakedAt: '2026-10-22',
      rating: 5,
      notes: 'Made with K. K. and Ashley! Perfect crispy stars.',
    },
  ],
  personalGroceryTreatIds: ['rainbow-crispy-treats'],
  extraGroceries: [],
  createdAt: '2026-10-01',
};

const DEFAULT_GUEST_ACCOUNT: BakerAccount = {
  id: 'account-guest',
  bakerName: 'Visiting Baker',
  role: 'guest',
  avatar: '🧁',
  avatarSeed: 'guest-baker',
  tempUnit: 'F',
  weeklyBakeGoal: 2,
  isOwner: false,
  tagline: 'Visiting KK Café Studio · Guest Baker',
  favoriteTreatIds: [],
  bakeHistory: [],
  personalGroceryTreatIds: [],
  extraGroceries: [],
  createdAt: new Date().toISOString().split('T')[0],
};

export const DEFAULT_ACCOUNTS: BakerAccount[] = [
  DEFAULT_KK_ACCOUNT,
  DEFAULT_ASHLEY_ACCOUNT,
  DEFAULT_CJ_ACCOUNT,
  DEFAULT_GUEST_ACCOUNT,
];

export const loadAccounts = (): BakerAccount[] => {
  if (typeof window === 'undefined') return DEFAULT_ACCOUNTS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_ACCOUNTS);
    if (!raw) {
      // Check if there was an existing v1 profile to migrate
      const oldProfileRaw = localStorage.getItem(STORAGE_KEY_PROFILE);
      let migratedKk = { ...DEFAULT_KK_ACCOUNT };
      if (oldProfileRaw) {
        try {
          const oldProf = JSON.parse(oldProfileRaw);
          if (oldProf.bakerName) migratedKk.bakerName = oldProf.bakerName;
          if (oldProf.tempUnit) migratedKk.tempUnit = oldProf.tempUnit;
          if (oldProf.weeklyBakeGoal) migratedKk.weeklyBakeGoal = oldProf.weeklyBakeGoal;
        } catch {
          // ignore
        }
      }
      const initial = [migratedKk, DEFAULT_ASHLEY_ACCOUNT, DEFAULT_CJ_ACCOUNT, DEFAULT_GUEST_ACCOUNT];
      saveAccounts(initial);
      return initial;
    }

    const parsed: BakerAccount[] = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      // Ensure Chef K. K. always exists
      const hasKk = parsed.some((a) => a.id === 'account-kk' || a.isOwner);
      if (!hasKk) {
        parsed.unshift(DEFAULT_KK_ACCOUNT);
      }
      // Ensure Ashley (Co-owner) exists
      const hasAshley = parsed.some((a) => a.id === 'account-ashley' || a.role === 'co-owner');
      if (!hasAshley) {
        parsed.splice(1, 0, DEFAULT_ASHLEY_ACCOUNT);
      }
      // Ensure C.J. (Family / Junior Master Baker) exists on all devices
      const hasCj = parsed.some(
        (a) => a.id === 'account-cj' || a.bakerName?.toLowerCase().replace(/[\.\s]/g, '') === 'cj'
      );
      if (!hasCj) {
        parsed.splice(2, 0, DEFAULT_CJ_ACCOUNT);
      }
      // Ensure Guest account exists
      const hasGuest = parsed.some((a) => a.id === 'account-guest' || a.role === 'guest');
      if (!hasGuest) {
        parsed.push(DEFAULT_GUEST_ACCOUNT);
      }
      saveAccounts(parsed);
      return parsed;
    }
    return DEFAULT_ACCOUNTS;
  } catch (e) {
    console.error('Failed to load accounts from storage', e);
    return DEFAULT_ACCOUNTS;
  }
};

export const saveAccounts = (accounts: BakerAccount[]): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY_ACCOUNTS, JSON.stringify(accounts));
  } catch (e: any) {
    console.warn('saveAccounts localStorage write warning', e);
  }
};

/**
 * When app is opened for the very first time on a fresh device,
 * profile defaults to 'account-guest'.
 * Once the user selects, switches to, or creates a profile on their device,
 * their chosen profile is permanently remembered and restored upon refreshing.
 */
export const loadActiveAccountId = (): string => {
  if (typeof window === 'undefined') return 'account-guest';
  try {
    // 1. Check if user already has an active profile on this device
    const activeSaved = localStorage.getItem(STORAGE_KEY_ACTIVE_ACCOUNT_ID);
    if (activeSaved && activeSaved.trim() !== '') {
      return activeSaved;
    }
    // 2. Check if device has an explicit default account
    const deviceDefault = localStorage.getItem(STORAGE_KEY_DEVICE_DEFAULT_ACCOUNT_ID);
    if (deviceDefault && deviceDefault.trim() !== '') {
      return deviceDefault;
    }
    // 3. Otherwise initial brand-new visit defaults to 'account-guest'
    return 'account-guest';
  } catch {
    return 'account-guest';
  }
};

export const saveActiveAccountId = (id: string): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY_ACTIVE_ACCOUNT_ID, id);
    // Also remember as device default so refreshes permanently keep the user's profile
    localStorage.setItem(STORAGE_KEY_DEVICE_DEFAULT_ACCOUNT_ID, id);
  } catch (e) {
    console.error('Failed to save active account ID', e);
  }
};

export const getDeviceDefaultAccountId = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(STORAGE_KEY_DEVICE_DEFAULT_ACCOUNT_ID);
};

export const setDeviceDefaultAccountId = (id: string): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY_DEVICE_DEFAULT_ACCOUNT_ID, id);
    localStorage.setItem(STORAGE_KEY_ACTIVE_ACCOUNT_ID, id);
  } catch (e) {
    console.error('Failed to set device default account ID', e);
  }
};

export const hasDeviceDefaultAccount = (): boolean => {
  if (typeof window === 'undefined') return false;
  return !!localStorage.getItem(STORAGE_KEY_DEVICE_DEFAULT_ACCOUNT_ID);
};

export const clearDeviceDefaultAccount = (): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_KEY_DEVICE_DEFAULT_ACCOUNT_ID);
    localStorage.setItem(STORAGE_KEY_ACTIVE_ACCOUNT_ID, 'account-guest');
  } catch (e) {
    console.error('Failed to clear default account', e);
  }
};

const STORAGE_KEY_DISMISSED_ALERTS = 'sugarcraft_dismissed_alerts_v1';

export const loadDismissedAlertIds = (): string[] => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY_DISMISSED_ALERTS);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
};

export const saveDismissedAlertIds = (ids: string[]): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY_DISMISSED_ALERTS, JSON.stringify(ids));
  } catch (e) {
    console.error('Failed to save dismissed alerts', e);
  }
};

export const dismissAlertId = (id: string): string[] => {
  const current = loadDismissedAlertIds();
  if (!current.includes(id)) {
    const next = [...current, id];
    saveDismissedAlertIds(next);
    return next;
  }
  return current;
};


/**
 * Permissions:
 * - K.K. and Co-Owner (Ashley / "me") can make changes to Chef K.K.'s account.
 * - Each baker can make changes to their OWN account.
 * - Others CANNOT mess with other bakers' accounts.
 */
export const canEditTargetAccount = (
  targetAccount: BakerAccount,
  currentAccount?: BakerAccount | null
): boolean => {
  if (!currentAccount) return false;
  // Always allowed to edit your own account
  if (targetAccount.id === currentAccount.id) return true;

  // Chef K. K.'s account can ONLY be edited by Chef K.K. and Co-Owner (Ashley / "me")
  const isTargetKk = targetAccount.id === 'account-kk' || targetAccount.isOwner;
  if (isTargetKk) {
    return (
      currentAccount.isOwner === true ||
      currentAccount.role === 'co-owner' ||
      currentAccount.id === 'account-kk' ||
      currentAccount.id === 'account-ashley'
    );
  }

  // Other bakers' accounts cannot be edited by guests or other visitors
  return (
    currentAccount.isOwner === true ||
    currentAccount.role === 'co-owner'
  );
};

export const canDeleteTargetAccount = (
  targetAccount: BakerAccount,
  currentAccount?: BakerAccount | null
): boolean => {
  if (!currentAccount) return false;
  // Chef K. K. and the Guest template cannot be deleted
  if (targetAccount.id === 'account-kk' || targetAccount.isOwner || targetAccount.id === 'account-guest') {
    return false;
  }
  // User can delete their own account
  if (targetAccount.id === currentAccount.id) return true;
  // Co-owner or owner can manage custom accounts
  return currentAccount.isOwner === true || currentAccount.role === 'co-owner';
};

export const canEditBakeryRecipe = (
  recipe: Treat,
  currentAccount?: BakerAccount | null
): boolean => {
  if (!currentAccount) return false;
  // Official starter recipes: only Chef K.K. and Co-Owner can modify ingredients/steps
  const isOfficial = !!recipe.isOfficial || recipe.id.startsWith('kk-') || STARTER_TREATS.some((s) => s.id === recipe.id);
  if (isOfficial) {
    return (
      currentAccount.isOwner === true ||
      currentAccount.role === 'co-owner' ||
      currentAccount.id === 'account-kk' ||
      currentAccount.id === 'account-ashley'
    );
  }
  // Custom user-created recipes can be modified
  return true;
};

export const loadTreats = (): Treat[] => {
  if (typeof window === 'undefined') return STARTER_TREATS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_TREATS);
    if (!raw) {
      saveTreats(STARTER_TREATS);
      return STARTER_TREATS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      const starterMap = new Map(STARTER_TREATS.map((s) => [s.id, s]));
      const existingIds = new Set(parsed.map((p: any) => p.id));
      const missing = STARTER_TREATS.filter((s) => !existingIds.has(s.id));

      // Merge updated steps for official recipes to guarantee exact amounts are loaded
      const synchronized = parsed.map((treat: Treat) => {
        const official = starterMap.get(treat.id);
        let img = treat.image;
        if (img && img.startsWith('/src/assets/images/')) {
          img = img.replace('/src/assets/images/', '/');
        }
        if (treat.id === 'magic-peanut-butter-cookies' && (!img || img.includes('magic_butter_cookies') || img.startsWith('/src/assets/'))) {
          img = '/treat_magic_butter_cookies_1792274637344.jpg';
        }
        if (official) {
          return {
            ...treat,
            image: img || official.image,
            steps: official.steps,
            ingredients: treat.ingredients && treat.ingredients.length > 0 ? treat.ingredients : official.ingredients,
            dietaryBadges: treat.dietaryBadges && treat.dietaryBadges.length > 0 ? treat.dietaryBadges : official.dietaryBadges,
            bakerNotes: treat.bakerNotes || official.bakerNotes,
          };
        }
        return {
          ...treat,
          image: img,
        };
      });

      const merged = missing.length > 0 ? [...missing, ...synchronized] : synchronized;
      const fullyNormalized = merged.map((t) => {
        let img = t.image;
        if (img && img.startsWith('/src/assets/images/')) {
          img = img.replace('/src/assets/images/', '/');
        }
        if (t.id === 'magic-peanut-butter-cookies') {
          img = '/treat_magic_butter_cookies_1792274637344.jpg';
        }
        return { ...t, image: img };
      });
      saveTreats(fullyNormalized);
      return fullyNormalized;
    }
    return STARTER_TREATS;
  } catch (e) {
    console.error('Failed to parse treats from localStorage', e);
    return STARTER_TREATS;
  }
};

export const saveTreats = (treats: Treat[]): void => {
  if (typeof window === 'undefined') return;

  // 1. Asynchronously persist all custom images to IndexedDB Photo Vault (high capacity)
  try {
    for (const t of treats) {
      if (t.image && (t.image.startsWith('data:') || (t.uploadedPhotos && t.uploadedPhotos.length > 0))) {
        persistPhotoToVault(t.id, t.image, t.uploadedPhotos);
      }
    }
  } catch (err) {
    console.warn('Vault persist error:', err);
  }

  // 2. Persist to localStorage with safety
  try {
    localStorage.setItem(STORAGE_KEY_TREATS, JSON.stringify(treats));
  } catch (e: any) {
    console.warn('saveTreats hit localStorage quota limit, relying on IndexedDB vault', e);
  }
};

const STORAGE_KEY_COMPLETED_BAKE_CARDS = 'sugarcraft_completed_bake_cards_v2';

export const DEFAULT_COMPLETED_BAKE_CARDS: CompletedBakeCard[] = [
  {
    id: 'bake-card-kk-1',
    treatId: 'kk-signature-cupcakes',
    title: "KK's Signature Crown Cherry Cupcakes",
    category: 'Cakes & Cupcakes',
    photo: '/treat_confetti_cupcakes_1792273446720.jpg',
    allPhotos: ['/treat_confetti_cupcakes_1792273446720.jpg'],
    bakerId: 'account-kk',
    bakerName: 'Chef K. K.',
    bakerAvatar: '👑',
    bakerRole: 'Head Chef & Founder',
    completedDate: new Date(Date.now() - 2 * 86400000).toISOString().split('T')[0],
    rating: 5,
    ratingsCount: 2,
    tasterRatings: [
      {
        id: 'rate-ashley-1',
        tasterName: 'Ashley',
        tasterAvatar: '👩‍🍳',
        rating: 5,
        comment: 'Frosted together with K. K.! Tasted bakery-fresh and looked magical.',
        badge: '👑 Masterpiece',
        date: new Date(Date.now() - 2 * 86400000).toISOString().split('T')[0],
        accountId: 'account-ashley',
      },
      {
        id: 'rate-fam-1',
        tasterName: 'Family Taster',
        tasterAvatar: '🧁',
        rating: 5,
        comment: 'Super fluffy frosting and gorgeous crown cherries on top!',
        badge: '😋 10/10 Flavor',
        date: new Date(Date.now() - 2 * 86400000).toISOString().split('T')[0],
        accountId: 'account-guest',
      },
    ],
    notes: 'Super fluffy frosting and gorgeous crown cherries on top! Bakery perfection.',
    prepTimeMin: 25,
    bakeTimeMin: 18,
    servings: 12,
    difficulty: 'Fun Challenge',
    createdAt: Date.now() - 2 * 86400000,
  },
  {
    id: 'bake-card-kk-2',
    treatId: 'rainbow-crispy-treats',
    title: '4-Ingredient Rainbow Star Crispy Treats',
    category: 'Little Chefs & Fun',
    photo: '/treat_rainbow_crispy_treats_1792274637006.jpg',
    allPhotos: ['/treat_rainbow_crispy_treats_1792274637006.jpg'],
    bakerId: 'account-kk',
    bakerName: 'Chef K. K.',
    bakerAvatar: '👑',
    bakerRole: 'Head Chef & Founder',
    completedDate: new Date(Date.now() - 86400000).toISOString().split('T')[0],
    rating: 5,
    ratingsCount: 1,
    tasterRatings: [
      {
        id: 'rate-ashley-2',
        tasterName: 'Ashley',
        tasterAvatar: '👩‍🍳',
        rating: 5,
        comment: 'Cut into stars with golden sprinkles. Huge family favorite!',
        badge: '⭐ Star Baker',
        date: new Date(Date.now() - 86400000).toISOString().split('T')[0],
        accountId: 'account-ashley',
      },
    ],
    notes: 'Cut into stars with golden sprinkles. Huge family favorite!',
    prepTimeMin: 10,
    bakeTimeMin: 0,
    servings: 12,
    difficulty: 'Super Easy',
    createdAt: Date.now() - 86400000,
  },
  {
    id: 'bake-card-ashley-1',
    treatId: 'kk-fudge-brownies',
    title: 'Triple Fudge Chocolate Brownies',
    category: 'Cookies & Bars',
    photo: '/treat_fudge_brownies_1792273446850.jpg',
    allPhotos: ['/treat_fudge_brownies_1792273446850.jpg'],
    bakerId: 'account-ashley',
    bakerName: 'Ashley',
    bakerAvatar: '👩‍🍳',
    bakerRole: 'Co-Owner',
    completedDate: new Date().toISOString().split('T')[0],
    rating: 5,
    ratingsCount: 1,
    tasterRatings: [
      {
        id: 'rate-kk-1',
        tasterName: 'Chef K. K.',
        tasterAvatar: '👑',
        rating: 5,
        comment: 'Fudgy, rich, and crackly top! Best brownies ever.',
        badge: '🍫 Best Chocolate',
        date: new Date().toISOString().split('T')[0],
        accountId: 'account-kk',
      },
    ],
    notes: 'Fudgy, rich, and crackly top! Frosted together with K. K.',
    prepTimeMin: 15,
    bakeTimeMin: 25,
    servings: 16,
    difficulty: 'Easy',
    createdAt: Date.now(),
  },
];

export const loadCompletedBakeCards = (): CompletedBakeCard[] => {
  if (typeof window === 'undefined') return DEFAULT_COMPLETED_BAKE_CARDS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_COMPLETED_BAKE_CARDS);
    if (!raw) {
      saveCompletedBakeCards(DEFAULT_COMPLETED_BAKE_CARDS);
      return DEFAULT_COMPLETED_BAKE_CARDS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      // Normalize cards: ensure valid photo, tasterRatings, ratingsCount
      const normalized: CompletedBakeCard[] = parsed.map((card: CompletedBakeCard) => {
        let photo = card.photo;
        // Fix missing, broken, or empty photo
        if (!photo || photo === '' || photo.length < 5) {
          if (card.title?.toLowerCase().includes('cupcake')) {
            photo = '/treat_confetti_cupcakes_1792273446720.jpg';
          } else if (card.title?.toLowerCase().includes('crispy') || card.title?.toLowerCase().includes('rainbow')) {
            photo = '/treat_rainbow_crispy_treats_1792274637006.jpg';
          } else if (card.title?.toLowerCase().includes('brownie')) {
            photo = '/treat_fudge_brownies_1792273446850.jpg';
          } else {
            photo = '/kkc12.jpg';
          }
        } else if (photo.startsWith('/src/assets/images/')) {
          // Normalise /src/assets/images/ to / for direct static serving
          photo = photo.replace('/src/assets/images/', '/');
        }

        const tasterRatings = Array.isArray(card.tasterRatings) ? card.tasterRatings : [];
        const ratingsCount = card.ratingsCount || (tasterRatings.length > 0 ? tasterRatings.length : 1);
        const rating = card.rating || 5;

        return {
          ...card,
          photo,
          tasterRatings,
          ratingsCount,
          rating,
        };
      });

      // Ensure Chef K. K.'s cards are present so her completed bakes with photos are always visible
      const hasKkCard = normalized.some((c) => c.bakerId === 'account-kk' || c.bakerName.toLowerCase().includes('k. k.'));
      if (!hasKkCard) {
        normalized.unshift(DEFAULT_COMPLETED_BAKE_CARDS[0], DEFAULT_COMPLETED_BAKE_CARDS[1]);
      }

      return normalized;
    }
    return DEFAULT_COMPLETED_BAKE_CARDS;
  } catch (e) {
    console.error('Failed to parse completed bake cards from localStorage', e);
    return DEFAULT_COMPLETED_BAKE_CARDS;
  }
};

export const saveCompletedBakeCards = (cards: CompletedBakeCard[]): void => {
  if (typeof window === 'undefined') return;

  // 1. Immediately persist every card to IndexedDB vault (full high-res photo)
  try {
    for (const c of cards) {
      persistCompletedCardToVault(c);
    }
  } catch (err) {
    console.warn('Error persisting completed cards to IndexedDB vault:', err);
  }

  // 2. Persist to localStorage
  try {
    localStorage.setItem(STORAGE_KEY_COMPLETED_BAKE_CARDS, JSON.stringify(cards));
  } catch (e) {
    console.warn('saveCompletedBakeCards hit localStorage quota limit, relying on IndexedDB vault', e);
  }
};

export const syncCompletedBakeCardsWithVault = async (
  currentCards: CompletedBakeCard[]
): Promise<CompletedBakeCard[]> => {
  if (typeof window === 'undefined') return currentCards;
  try {
    const vaultCards = await getAllCompletedCardsFromVault();
    if (!vaultCards || vaultCards.length === 0) {
      // Seed vault with current cards
      for (const c of currentCards) {
        await persistCompletedCardToVault(c);
      }
      return currentCards;
    }

    const currentMap = new Map(currentCards.map((c) => [c.id, c]));
    let hasChanges = false;

    for (const vCard of vaultCards) {
      const existing = currentMap.get(vCard.id);
      if (!existing) {
        currentMap.set(vCard.id, vCard);
        hasChanges = true;
      } else if (vCard.photo && (!existing.photo || existing.photo.length < vCard.photo.length)) {
        currentMap.set(vCard.id, {
          ...existing,
          photo: vCard.photo,
          allPhotos: vCard.allPhotos || existing.allPhotos,
        });
        hasChanges = true;
      }
    }

    const merged = Array.from(currentMap.values()).sort(
      (a, b) => (b.createdAt || 0) - (a.createdAt || 0)
    );

    if (hasChanges) {
      try {
        localStorage.setItem(STORAGE_KEY_COMPLETED_BAKE_CARDS, JSON.stringify(merged));
      } catch {
        // vault has it
      }
      return merged;
    }
    return currentCards;
  } catch (err) {
    console.warn('Error syncing completed cards with vault:', err);
    return currentCards;
  }
};

/**
 * Hydrates treats with custom photos stored in IndexedDB Photo Vault.
 * Ensures KK's photos and all completed bakes are permanently restored even if localStorage was pruned.
 */
export const syncTreatsWithVault = async (currentTreats: Treat[]): Promise<Treat[]> => {
  if (typeof window === 'undefined') return currentTreats;
  try {
    const vaultMap = await getAllVaultPhotos();
    if (!vaultMap || Object.keys(vaultMap).length === 0) {
      return currentTreats;
    }

    let hasChanges = false;
    const synced = currentTreats.map((treat) => {
      const savedInVault = vaultMap[treat.id];
      if (savedInVault && savedInVault.coverPhoto) {
        const coverMatches = treat.image === savedInVault.coverPhoto;
        const uploadedCountMatches = (treat.uploadedPhotos || []).length === (savedInVault.uploadedPhotos || []).length;
        if (!coverMatches || !uploadedCountMatches) {
          hasChanges = true;
          return {
            ...treat,
            image: savedInVault.coverPhoto,
            uploadedPhotos: Array.from(new Set([...(treat.uploadedPhotos || []), ...(savedInVault.uploadedPhotos || [savedInVault.coverPhoto])])),
          };
        }
      }
      return treat;
    });

    return hasChanges ? synced : currentTreats;
  } catch (err) {
    console.warn('Error syncing treats with vault:', err);
    return currentTreats;
  }
};

// Helper to load current active baker profile
export const loadProfile = (): BakerProfile => {
  const accounts = loadAccounts();
  const activeId = loadActiveAccountId();
  const active = accounts.find((a) => a.id === activeId) || accounts[0] || DEFAULT_KK_ACCOUNT;
  return {
    id: active.id,
    bakerName: active.bakerName,
    avatarSeed: active.avatarSeed,
    tempUnit: active.tempUnit,
    weeklyBakeGoal: active.weeklyBakeGoal,
    role: active.role,
    avatar: active.avatar,
    tagline: active.tagline,
    isOwner: active.isOwner,
  };
};

export const saveProfile = (profile: BakerProfile): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY_PROFILE, JSON.stringify(profile));
    const accounts = loadAccounts();
    const targetId = profile.id || loadActiveAccountId();
    const updated = accounts.map((acc) => {
      if (acc.id === targetId) {
        return {
          ...acc,
          bakerName: profile.bakerName,
          tempUnit: profile.tempUnit,
          weeklyBakeGoal: profile.weeklyBakeGoal || acc.weeklyBakeGoal,
          avatar: profile.avatar || acc.avatar,
          role: profile.role || acc.role,
          tagline: profile.tagline !== undefined ? profile.tagline : acc.tagline,
        };
      }
      return acc;
    });
    saveAccounts(updated);
  } catch (e) {
    console.error('Failed to save profile', e);
  }
};

export const updateBakerAccount = (updated: BakerAccount): BakerAccount[] => {
  const accounts = loadAccounts();
  const newAccounts = accounts.map((a) => (a.id === updated.id ? updated : a));
  saveAccounts(newAccounts);
  return newAccounts;
};

export const loadExtraGroceries = (): ExtraGroceryItem[] => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY_EXTRA_GROCERIES);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const saveExtraGroceries = (items: ExtraGroceryItem[]): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY_EXTRA_GROCERIES, JSON.stringify(items));
  } catch (e) {
    console.error('Failed to save extra groceries', e);
  }
};

// Friendly fraction formatting for scaled quantities
export const formatAmount = (num: number): string => {
  if (num === 0) return '0';
  
  const tolerance = 0.04;
  const whole = Math.floor(num);
  const frac = num - whole;

  let fracStr = '';
  if (Math.abs(frac - 0.25) < tolerance) fracStr = '¼';
  else if (Math.abs(frac - 0.33) < tolerance || Math.abs(frac - 0.333) < tolerance) fracStr = '⅓';
  else if (Math.abs(frac - 0.5) < tolerance) fracStr = '½';
  else if (Math.abs(frac - 0.66) < tolerance || Math.abs(frac - 0.666) < tolerance) fracStr = '⅔';
  else if (Math.abs(frac - 0.75) < tolerance) fracStr = '¾';
  else if (Math.abs(frac - 0.125) < tolerance) fracStr = '⅛';
  else if (frac >= 0.95) return `${whole + 1}`;
  else if (frac <= 0.05) return whole > 0 ? `${whole}` : '0';
  else fracStr = frac.toFixed(1).replace(/^0\./, '.');

  if (whole === 0) return fracStr;
  return `${whole} ${fracStr}`;
};

export const scaleIngredient = (ing: Ingredient, multiplier: number): Ingredient => {
  return {
    ...ing,
    amount: ing.amount * multiplier,
  };
};

/**
 * Reset all studio data back to fresh bakery defaults:
 * - Restores all official KK Café starter treats & original recipes
 * - Restores Chef K. K. and Guest accounts to initial state
 * - Cleans up extra groceries and custom drafts
 * - Resets mini-game progress to Round 1
 */
export const resetStudioToBakeryDefaults = () => {
  if (typeof window === 'undefined') {
    return {
      treats: STARTER_TREATS,
      accounts: [DEFAULT_KK_ACCOUNT, DEFAULT_GUEST_ACCOUNT],
      activeAccountId: 'account-kk',
    };
  }

  try {
    localStorage.removeItem(STORAGE_KEY_TREATS);
    localStorage.removeItem(STORAGE_KEY_PROFILE);
    localStorage.removeItem(STORAGE_KEY_EXTRA_GROCERIES);
    localStorage.removeItem(STORAGE_KEY_ACCOUNTS);
    localStorage.removeItem(STORAGE_KEY_ACTIVE_ACCOUNT_ID);
    localStorage.removeItem('sugarcraft_treat_crafter_state_v1');
    localStorage.removeItem('sugarcraft_treat_crafter_high_score');

    saveTreats(STARTER_TREATS);
    saveAccounts([DEFAULT_KK_ACCOUNT, DEFAULT_GUEST_ACCOUNT]);
    saveActiveAccountId('account-kk');
  } catch (e) {
    console.error('Failed to reset studio to bakery defaults', e);
  }

  return {
    treats: STARTER_TREATS,
    accounts: [DEFAULT_KK_ACCOUNT, DEFAULT_GUEST_ACCOUNT],
    activeAccountId: 'account-kk',
  };
};

/**
 * Resets only the active account's bakes, favorites, and groceries,
 * while preserving the shared recipe collection and other accounts.
 */
export const resetActiveAccountData = (accountId: string): BakerAccount[] => {
  const accounts = loadAccounts();
  const updated = accounts.map((acc) => {
    if (acc.id === accountId) {
      if (acc.id === 'account-kk' || acc.isOwner) {
        return {
          ...DEFAULT_KK_ACCOUNT,
          bakerName: acc.bakerName || DEFAULT_KK_ACCOUNT.bakerName,
          tempUnit: acc.tempUnit || 'F',
          weeklyBakeGoal: acc.weeklyBakeGoal || 2,
        };
      }
      return {
        ...acc,
        favoriteTreatIds: [],
        bakeHistory: [],
        personalGroceryTreatIds: [],
        extraGroceries: [],
      };
    }
    return acc;
  });

  saveAccounts(updated);
  return updated;
};

