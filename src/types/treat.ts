export type TreatStatus = 'dreaming' | 'planned' | 'ready' | 'baking' | 'baked';

export type Difficulty = 'Super Easy' | 'Fun Challenge' | 'Master Baker';

export type TreatCategory = 
  | 'Holiday Christmas Specials'
  | 'Cookies & Bars'
  | 'Cakes & Cupcakes'
  | 'Pastries & Tarts'
  | 'Chilled & No-Bake'
  | 'Candy & Confections'
  | 'Breads & Buns'
  | 'Little Chefs & Fun';

export type IngredientCategory = 
  | 'Flour & Dry'
  | 'Sugars'
  | 'Dairy & Eggs'
  | 'Mix-ins & Chocolate'
  | 'Flavor & Leavening'
  | 'Decorating'
  | 'Pantry Extras';

export interface Ingredient {
  id: string;
  name: string;
  amount: number;
  unit: string;
  category: IngredientCategory;
  inPantry?: boolean;
}

export interface BakeStep {
  id: string;
  title: string;
  instruction: string;
  durationMin: number;
  isTimerStep: boolean;
  tip?: string;
  isKidTask?: boolean; // Highlighted step specifically safe and fun for little hands!
  completed?: boolean;
  stepIngredients?: { name: string; amount: number; unit: string }[];
}

export interface TasteReview {
  id: string;
  tasterName: string;
  relation: string;
  rating: number; // 1-5
  comment: string;
  badge?: string;
  date: string;
  accountId?: string;
  accountAvatar?: string;
}

export interface BakingReminder {
  enabled: boolean;
  leadTime: 'day_of' | '1_day_before' | '2_days_before';
  timeOfDay: string;
  notes?: string;
}

export interface Treat {
  id: string;
  title: string; // Recipe Name
  description: string;
  image?: string;
  uploadedPhotos?: string[];
  status: TreatStatus;
  category: TreatCategory;
  difficulty: Difficulty;
  targetDate?: string;
  targetTime?: string;
  targetOccasion?: string;
  prepTimeMin: number; // Preparation time
  bakeTimeMin: number; // Cooking / baking time
  chillTimeMin?: number;
  servings: number;
  baseServings: number;
  currentMultiplier: number;
  equipment: string[];
  tags: string[];
  ingredients: Ingredient[];
  steps: BakeStep[];
  chefTip: string;
  daughterNotes?: string;
  bakerNotes?: string; // Chef K.K. & Ashley's secret bakery notes and oven tips
  dietaryBadges?: string[]; // e.g. 'Nut-Free', 'Gluten-Free Option', 'Dairy-Free', 'Eggless', 'Vegan'
  decoratingIdeas?: string;
  reviews: TasteReview[];
  lastBakedDate?: string;
  bakeCount: number;
  reminder?: BakingReminder;
  isFavorite?: boolean;
  isKidFriendly?: boolean; // Flag for super simple recipes designed for young children
  kidAgeRecommendation?: string; // e.g. "Ages 3+", "Ages 5+"
  isOfficial?: boolean;
  createdByAccountId?: string;
  alertDismissed?: boolean;
}

export interface BakeTasterRating {
  id: string;
  tasterName: string;
  tasterAvatar?: string;
  rating: number; // 1-5
  comment?: string;
  badge?: string;
  date: string;
  accountId?: string;
}

export interface CompletedBakeCard {
  id: string;
  treatId: string;
  title: string;
  category: string;
  photo: string;
  allPhotos?: string[];
  bakerId: string;
  bakerName: string;
  bakerAvatar: string;
  bakerRole?: string;
  completedDate: string;
  rating: number;
  ratingsCount?: number;
  tasterRatings?: BakeTasterRating[];
  notes?: string;
  prepTimeMin?: number;
  bakeTimeMin?: number;
  servings?: number;
  difficulty?: string;
  createdAt?: number;
}

