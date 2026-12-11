import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

const getGenAI = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
};

// 1. Baking Assistant Chat Endpoint
app.post('/api/baking-assistant', async (req, res) => {
  try {
    const { message, currentTreat, history, isHolidayTheme, bakerName } = req.body;
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Message is required' });
    }

    const ai = getGenAI();
    if (!ai) {
      return res.status(503).json({
        error: 'Baking Advisor is currently offline because the Gemini API key is not configured on the server.',
      });
    }

    const seasonalTone = isHolidayTheme
      ? 'We are currently in Holiday Baking season, so festive baking ideas are welcome when relevant.'
      : 'We are in Everyday K. K.\'s Café mode—focus on year-round homemade baking favorites (cakes, cupcakes, cookies, donuts, brownies, and family weekend bakes) unless the user specifically asks about holidays.';

    const systemPrompt = `You are Chef Sparkle, a warm, encouraging, knowledgeable culinary baking mentor helping ${bakerName || 'Chef K. K.'} and their family plan and bake delicious homemade treats.
Your tone is enthusiastic, positive, clear, and family-friendly (fun yet culinary-sound).
${seasonalTone}
Provide practical baking tips, ingredient substitution ideas (e.g., replacing eggs, buttermilk, allergy-friendly swaps), frosting decorating advice, temperature conversions, or creative flavor pairings.
Keep your answers concise, structured, and easy to read (max 3 short paragraphs or bullet points).`;

    const recentHistory = Array.isArray(history)
      ? history
          .slice(-8)
          .filter((h: any) => h && typeof h.text === 'string' && (h.sender === 'user' || h.sender === 'chef'))
          .map((h: any) => `${h.sender === 'user' ? 'Baker' : 'Chef Sparkle'}: ${h.text}`)
          .join('\n')
      : '';

    let context = '';
    if (currentTreat) {
      context += `Current treat being planned: "${currentTreat.title}" (${currentTreat.category}, ${currentTreat.servings} servings).\nIngredients: ${currentTreat.ingredients?.map((i: any) => i.name).join(', ')}\n\n`;
    }
    if (recentHistory) {
      context += `Recent conversation:\n${recentHistory}\n\n`;
    }
    context += `Latest question from baker: "${message.trim()}"`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: context,
      config: {
        systemInstruction: systemPrompt,
      },
    });

    const reply = response.text?.trim();
    if (!reply) {
      return res.status(502).json({ error: 'Received an empty reply from Chef Sparkle. Please try again.' });
    }
    res.json({ reply });
  } catch (error: any) {
    console.error('Error in /api/baking-assistant:', error);
    const status = typeof error?.status === 'number' ? error.status : 500;
    res.status(status).json({
      error: error?.message || 'Chef Sparkle had trouble connecting. Please try asking again in a moment.',
    });
  }
});

// 2. Custom Treat Generator Endpoint
app.post('/api/generate-treat', async (req, res) => {
  try {
    const { prompt, occasion, difficulty } = req.body;
    if (!prompt || typeof prompt !== 'string') {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const ai = getGenAI();
    if (!ai) {
      return res.status(503).json({
        error: 'Recipe Generator is currently unavailable because the Gemini API key is not configured on the server.',
      });
    }

    const promptText = `Generate a complete, delicious, family-friendly treat recipe based on this idea: "${prompt.trim()}".
Occasion: "${occasion || 'Family treat'}". Difficulty preference: "${difficulty || 'Fun Challenge'}".
Highlight exact ingredient amounts inside step instructions using **double asterisks** (e.g. **2 cups flour**), and mark fun kid-safe steps with isKidTask: true.
Return structured JSON matching the schema with realistic ingredients, quantities, baking steps, and friendly tips.`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: promptText,
      config: {
        systemInstruction: "You are a professional pastry chef creating delicious, safe, reliable baking recipes for kids and parents. Respond strictly with JSON matching the specified schema.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            category: {
              type: Type.STRING,
              enum: ['Cookies & Bars', 'Cakes & Cupcakes', 'Pastries & Tarts', 'Chilled & No-Bake', 'Candy & Confections', 'Breads & Buns'],
            },
            difficulty: { type: Type.STRING, enum: ['Super Easy', 'Fun Challenge', 'Master Baker'] },
            prepTimeMin: { type: Type.INTEGER },
            bakeTimeMin: { type: Type.INTEGER },
            chillTimeMin: { type: Type.INTEGER },
            servings: { type: Type.INTEGER },
            occasion: { type: Type.STRING },
            tags: { type: Type.ARRAY, items: { type: Type.STRING } },
            equipment: { type: Type.ARRAY, items: { type: Type.STRING } },
            ingredients: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  amount: { type: Type.NUMBER },
                  unit: { type: Type.STRING },
                  category: {
                    type: Type.STRING,
                    enum: ['Flour & Dry', 'Sugars', 'Dairy & Eggs', 'Mix-ins & Chocolate', 'Flavor & Leavening', 'Decorating'],
                  },
                },
                required: ['name', 'amount', 'unit', 'category'],
              },
            },
            steps: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  instruction: { type: Type.STRING },
                  durationMin: { type: Type.INTEGER },
                  isTimerStep: { type: Type.BOOLEAN },
                  isKidTask: { type: Type.BOOLEAN },
                  tip: { type: Type.STRING },
                },
                required: ['title', 'instruction', 'durationMin', 'isTimerStep'],
              },
            },
            chefTip: { type: Type.STRING },
          },
          required: ['title', 'description', 'category', 'difficulty', 'prepTimeMin', 'bakeTimeMin', 'servings', 'ingredients', 'steps', 'chefTip'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    const treat = {
      id: 'gen-' + Date.now(),
      ...parsed,
      ingredients: (parsed.ingredients || []).map((ing: any, idx: number) => ({
        id: `ing-${Date.now()}-${idx}`,
        ...ing,
        inPantry: false,
      })),
      steps: (parsed.steps || []).map((st: any, idx: number) => ({
        id: `step-${Date.now()}-${idx}`,
        ...st,
      })),
      daughterNotes: '',
      reviews: [],
    };

    res.json({ treat });
  } catch (error: any) {
    console.error('Error in /api/generate-treat:', error);
    const status = typeof error?.status === 'number' ? error.status : 500;
    res.status(status).json({ error: error?.message || 'Failed to generate treat recipe.' });
  }
});

// =========================================================================
// CROSS-DEVICE SHARED DATA SYNC API
// Ensures C.J., Ashley, Chef K. K., and any other device stay 100% in sync
// =========================================================================
const DATA_DIR = path.resolve(__dirname, 'server-data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const ACCOUNTS_FILE = path.join(DATA_DIR, 'accounts.json');
const SCOREBOARD_FILE = path.join(DATA_DIR, 'scoreboard.json');
const COMPLETED_CARDS_FILE = path.join(DATA_DIR, 'completed_cards.json');
const RECIPE_PHOTOS_FILE = path.join(DATA_DIR, 'recipe_photos.json');
const GUEST_MESSAGES_FILE = path.join(DATA_DIR, 'guest_messages.json');
const COMMUNITY_MESSAGES_FILE = path.join(DATA_DIR, 'community_messages.json');
const SUPPLIES_FILE = path.join(DATA_DIR, 'supplies.json');
const ORDER_UP_SCORES_FILE = path.join(DATA_DIR, 'order_up_scores.json');

const SERVER_DEFAULT_SUPPLIES = [
  { id: 'sup-1', name: 'Parchment Paper Sheets', amount: '1 roll / pack', inStock: true, category: 'Liners & Wraps' },
  { id: 'sup-2', name: 'Cupcake Paper Liners', amount: '50-100 count', inStock: true, category: 'Liners & Wraps' },
  { id: 'sup-3', name: 'Star Cookie Cutters', amount: '1 set', inStock: true, category: 'Cutters & Molds' },
  { id: 'sup-4', name: 'Disposable Piping Bags & Tips', amount: '1 box (12")', inStock: false, category: 'Decorating Tools' },
  { id: 'sup-5', name: 'Silicone Frosting Spatula', amount: '2 count', inStock: true, category: 'Utensils' },
  { id: 'sup-6', name: '12-Cup Muffin Pan', amount: '1 pan', inStock: true, category: 'Bakeware' },
  { id: 'sup-7', name: 'Gold Star Treat Boxes / Ribbons', amount: '1 pack', inStock: false, category: 'Packaging' },
];

const readJson = <T>(filePath: string, fallback: T): T => {
  try {
    if (fs.existsSync(filePath)) {
      const data = fs.readFileSync(filePath, 'utf-8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.error(`Error reading ${filePath}:`, err);
  }
  return fallback;
};

const writeJson = (filePath: string, data: any): void => {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error(`Error writing ${filePath}:`, err);
  }
};

const SERVER_DEFAULT_ACCOUNTS = [
  {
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
        bakedAt: '2026-10-20',
        rating: 5,
        notes: 'Super fluffy frosting and gorgeous crown cherries on top!',
      },
      {
        id: 'bake-kk-init-2',
        treatId: 'rainbow-crispy-treats',
        treatTitle: '4-Ingredient Rainbow Star Crispy Treats',
        treatImage: '/treat_rainbow_crispy_treats_1792274637006.jpg',
        photo: '/treat_rainbow_crispy_treats_1792274637006.jpg',
        bakedAt: '2026-10-21',
        rating: 5,
        notes: 'Cut into stars with golden sprinkles. Huge family favorite!',
      },
    ],
    personalGroceryTreatIds: ['kk-signature-cupcakes', 'rainbow-crispy-treats'],
    extraGroceries: [],
    createdAt: '2026-10-01',
  },
  {
    id: 'account-ashley',
    bakerName: 'Ashley',
    role: 'co-owner',
    avatar: '👩‍🍳',
    avatarSeed: 'ashley-baker',
    tempUnit: 'F',
    weeklyBakeGoal: 3,
    isOwner: false,
    tagline: 'Studio Co-Owner & Pastry Partner (Me)',
    favoriteTreatIds: ['kk-signature-cupcakes', 'kk-fudge-brownies'],
    bakeHistory: [
      {
        id: 'bake-ashley-1',
        treatId: 'kk-fudge-brownies',
        treatTitle: 'Triple Fudge Chocolate Brownies',
        treatImage: '/treat_fudge_brownies_1792273446850.jpg',
        photo: '/treat_fudge_brownies_1792273446850.jpg',
        bakedAt: '2026-10-18',
        rating: 5,
        notes: 'Frosted together with K. K.! Tasted bakery-fresh and looked magical.',
      },
    ],
    personalGroceryTreatIds: ['kk-signature-cupcakes'],
    extraGroceries: [],
    createdAt: '2026-10-01',
  },
  {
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
  },
  {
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
    createdAt: '2026-10-01',
  },
];

const SERVER_DEFAULT_SCOREBOARD = [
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

const SERVER_DEFAULT_COMPLETED_CARDS = [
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
    completedDate: '2026-10-20',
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
        date: '2026-10-20',
        accountId: 'account-ashley',
      },
      {
        id: 'rate-cj-1',
        tasterName: 'C.J.',
        tasterAvatar: '🍪',
        rating: 5,
        comment: 'Best cupcakes ever! 10/10 sweet cherries.',
        badge: '😋 10/10 Flavor',
        date: '2026-10-21',
        accountId: 'account-cj',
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
    id: 'bake-card-cj-1',
    treatId: 'rainbow-crispy-treats',
    title: '4-Ingredient Rainbow Star Crispy Treats',
    category: 'Little Chefs & Fun',
    photo: '/treat_rainbow_crispy_treats_1792274637006.jpg',
    allPhotos: ['/treat_rainbow_crispy_treats_1792274637006.jpg'],
    bakerId: 'account-cj',
    bakerName: 'C.J.',
    bakerAvatar: '🍪',
    bakerRole: 'Family Baker',
    completedDate: '2026-10-22',
    rating: 5,
    ratingsCount: 2,
    tasterRatings: [
      {
        id: 'rate-kk-cj-1',
        tasterName: 'Chef K. K.',
        tasterAvatar: '👑',
        rating: 5,
        comment: 'C.J. cut the star shapes perfectly! Crisp and gooey.',
        badge: '⭐ Star Baker',
        date: '2026-10-22',
        accountId: 'account-kk',
      },
    ],
    notes: 'Made with K. K. and Ashley! Perfect crispy rainbow stars.',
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
    completedDate: '2026-10-18',
    rating: 5,
    ratingsCount: 1,
    tasterRatings: [
      {
        id: 'rate-kk-ashley',
        tasterName: 'Chef K. K.',
        tasterAvatar: '👑',
        rating: 5,
        comment: 'Fudgy, rich, and crackly top! Best brownies ever.',
        badge: '🍫 Best Chocolate',
        date: '2026-10-18',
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

// --- 1. Accounts Endpoints ---
app.get('/api/accounts', (req, res) => {
  const current = readJson(ACCOUNTS_FILE, SERVER_DEFAULT_ACCOUNTS);
  // Ensure C.J., Ashley, Chef K. K. are always present
  let updated = [...current];
  const hasCj = updated.some((a) => a.id === 'account-cj' || a.bakerName?.toLowerCase().replace(/[\.\s]/g, '') === 'cj');
  if (!hasCj) {
    updated.splice(2, 0, SERVER_DEFAULT_ACCOUNTS[2]);
    writeJson(ACCOUNTS_FILE, updated);
  }
  res.json({ accounts: updated });
});

app.post('/api/accounts', (req, res) => {
  try {
    const { accounts } = req.body;
    if (!Array.isArray(accounts)) {
      return res.status(400).json({ error: 'accounts must be an array' });
    }
    const current = readJson(ACCOUNTS_FILE, SERVER_DEFAULT_ACCOUNTS);
    // Merge by id and name so no accounts are wiped out
    const mergedMap = new Map();
    // 1. Add existing
    current.forEach((a: any) => {
      const key = a.id || a.bakerName?.toLowerCase();
      mergedMap.set(key, a);
    });
    // 2. Upsert incoming
    accounts.forEach((a: any) => {
      const key = a.id || a.bakerName?.toLowerCase();
      const existing = mergedMap.get(key) || {};
      mergedMap.set(key, { ...existing, ...a });
    });

    const merged = Array.from(mergedMap.values());
    // Ensure C.J. is in the list
    const hasCj = merged.some((a: any) => a.id === 'account-cj' || a.bakerName?.toLowerCase().replace(/[\.\s]/g, '') === 'cj');
    if (!hasCj) {
      merged.splice(2, 0, SERVER_DEFAULT_ACCOUNTS[2]);
    }
    writeJson(ACCOUNTS_FILE, merged);
    res.json({ accounts: merged });
  } catch (err: any) {
    console.error('Error in POST /api/accounts:', err);
    res.status(500).json({ error: 'Failed to save accounts' });
  }
});

app.post('/api/accounts/single', (req, res) => {
  try {
    const { account } = req.body;
    if (!account || !account.bakerName) {
      return res.status(400).json({ error: 'Valid account is required' });
    }
    const current = readJson(ACCOUNTS_FILE, SERVER_DEFAULT_ACCOUNTS);
    const targetId = account.id || `account-${Date.now()}`;
    const accountWithId = { ...account, id: targetId };

    const existingIdx = current.findIndex((a: any) => a.id === targetId);

    let updated = [...current];
    if (existingIdx >= 0) {
      updated[existingIdx] = { ...updated[existingIdx], ...accountWithId };
    } else {
      updated.push(accountWithId);
    }
    writeJson(ACCOUNTS_FILE, updated);
    res.json({ account: accountWithId, accounts: updated });
  } catch (err: any) {
    console.error('Error in POST /api/accounts/single:', err);
    res.status(500).json({ error: 'Failed to update account' });
  }
});

// --- 2. Scoreboard Endpoints ---
const ensureServerScoreboardIntegrity = (entries: any[]): { list: any[]; changed: boolean } => {
  let changed = false;
  let updated = Array.isArray(entries) ? [...entries] : [];
  const isKk = (name?: string) => {
    const norm = (name || '').toLowerCase().replace(/[\.\s]/g, '');
    return norm === 'chefkk' || norm === 'kk';
  };
  const hasKk4000 = updated.some((s: any) => isKk(s.bakerName) && Number(s.score) >= 4000);
  if (!hasKk4000) {
    const oldIdx = updated.findIndex((s: any) => s.id === 'score-kk-1');
    if (oldIdx >= 0) {
      updated[oldIdx] = {
        ...updated[oldIdx],
        score: 4000,
        treatsAssembled: Math.max(10, Number(updated[oldIdx].treatsAssembled) || 10),
      };
    } else {
      updated.push(SERVER_DEFAULT_SCOREBOARD[0]);
    }
    changed = true;
  }
  const hasCj = updated.some((s: any) => s.bakerName?.toLowerCase().replace(/[\.\s]/g, '') === 'cj');
  if (!hasCj) {
    updated.push(SERVER_DEFAULT_SCOREBOARD[1]);
    changed = true;
  }
  if (changed) {
    updated = updated.sort((a: any, b: any) => b.score - a.score);
  }
  return { list: updated, changed };
};

app.get('/api/scoreboard', (req, res) => {
  const raw = readJson(SCOREBOARD_FILE, SERVER_DEFAULT_SCOREBOARD);
  const { list: entries, changed } = ensureServerScoreboardIntegrity(raw);
  if (changed) {
    writeJson(SCOREBOARD_FILE, entries);
  }
  res.json({ entries });
});

app.post('/api/scoreboard', (req, res) => {
  try {
    const { scoreEntry } = req.body;
    if (!scoreEntry || typeof scoreEntry.score !== 'number') {
      return res.status(400).json({ error: 'Valid scoreEntry is required' });
    }
    const current = readJson(SCOREBOARD_FILE, SERVER_DEFAULT_SCOREBOARD);
    
    // Add new entry
    const newEntry = {
      id: scoreEntry.id || `score-${Date.now()}`,
      bakerName: scoreEntry.bakerName || 'Visiting Baker',
      avatar: scoreEntry.avatar || '🍪',
      score: scoreEntry.score,
      treatsAssembled: scoreEntry.treatsAssembled || 0,
      stars: scoreEntry.stars || (scoreEntry.score > 2000 ? 3 : scoreEntry.score > 1000 ? 2 : 1),
      date: scoreEntry.date || new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      badge: scoreEntry.badge || (scoreEntry.score >= 3000 ? '👑 Master Pastry Chef' : '🧁 Cupcake Champion'),
      mode: scoreEntry.mode,
      isRecent: true,
    };

    // Filter out previous recent flags and upsert if matching id
    const cleaned = current
      .filter((e: any) => e.id !== newEntry.id)
      .map((e: any) => ({ ...e, isRecent: false }));
    const combined = [newEntry, ...cleaned];
    // Sort descending by score
    combined.sort((a: any, b: any) => b.score - a.score);
    const { list: safeguarded } = ensureServerScoreboardIntegrity(combined);
    const trimmed = safeguarded.slice(0, 50);

    const rank = trimmed.findIndex((e: any) => e.id === newEntry.id) + 1;
    const isNewHighScore = rank === 1;

    writeJson(SCOREBOARD_FILE, trimmed);
    res.json({ entries: trimmed, rank, isNewHighScore });
  } catch (err: any) {
    console.error('Error in POST /api/scoreboard:', err);
    res.status(500).json({ error: 'Failed to record score' });
  }
});

app.post('/api/scoreboard/reset', (req, res) => {
  writeJson(SCOREBOARD_FILE, SERVER_DEFAULT_SCOREBOARD);
  res.json({ entries: SERVER_DEFAULT_SCOREBOARD });
});

// --- 2b. Order Up! Persistent Round & Kitchen Champions Scores ---
const SERVER_DEFAULT_ORDER_UP_SCORES = [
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

app.get('/api/order-up-scores', (req, res) => {
  const entries = readJson(ORDER_UP_SCORES_FILE, SERVER_DEFAULT_ORDER_UP_SCORES);
  res.json({ entries });
});

app.post('/api/order-up-scores', (req, res) => {
  try {
    const { entry } = req.body;
    if (!entry || typeof entry.score !== 'number') {
      return res.status(400).json({ error: 'Valid Order Up entry is required' });
    }
    const current = readJson<any[]>(ORDER_UP_SCORES_FILE, SERVER_DEFAULT_ORDER_UP_SCORES);
    const entryId = entry.id || `orderup-${Date.now()}`;
    const normalized = {
      id: entryId,
      bakerName: String(entry.bakerName || 'Chef K. K.').slice(0, 60),
      avatar: String(entry.avatar || '👑').slice(0, 12),
      ordersCompleted: Math.max(0, Number(entry.ordersCompleted) || 0),
      score: Math.max(0, Number(entry.score) || 0),
      bestStreak: Math.max(0, Number(entry.bestStreak) || 0),
      roundReached: Math.max(1, Number(entry.roundReached) || 1),
      mode: entry.mode === 'cozy' ? 'cozy' : 'rush',
      date: entry.date || new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    };

    const filtered = current.filter((item: any) => item.id !== entryId);
    const updated = [normalized, ...filtered]
      .sort((a: any, b: any) => (b.score !== a.score ? b.score - a.score : b.ordersCompleted - a.ordersCompleted))
      .slice(0, 25);

    writeJson(ORDER_UP_SCORES_FILE, updated);
    res.json({ entries: updated });
  } catch (err: any) {
    console.error('Error in POST /api/order-up-scores:', err);
    res.status(500).json({ error: 'Failed to save Order Up score' });
  }
});

// --- 3. Completed Bake Cards Endpoints ---
app.get('/api/completed-bake-cards', (req, res) => {
  const cards = readJson(COMPLETED_CARDS_FILE, SERVER_DEFAULT_COMPLETED_CARDS);
  res.json({ cards });
});

app.post('/api/completed-bake-cards', (req, res) => {
  try {
    const { cards } = req.body;
    if (!Array.isArray(cards)) {
      return res.status(400).json({ error: 'cards must be an array' });
    }
    const current = readJson(COMPLETED_CARDS_FILE, SERVER_DEFAULT_COMPLETED_CARDS);
    const map = new Map();
    current.forEach((c: any) => map.set(c.id, c));
    cards.forEach((c: any) => {
      const existing = map.get(c.id) || {};
      map.set(c.id, { ...existing, ...c });
    });
    const merged = Array.from(map.values());
    writeJson(COMPLETED_CARDS_FILE, merged);
    res.json({ cards: merged });
  } catch (err: any) {
    console.error('Error in POST /api/completed-bake-cards:', err);
    res.status(500).json({ error: 'Failed to sync completed bake cards' });
  }
});

app.post('/api/completed-bake-cards/single', (req, res) => {
  try {
    const { card } = req.body;
    if (!card || !card.id) {
      return res.status(400).json({ error: 'Valid card with id is required' });
    }
    const current = readJson(COMPLETED_CARDS_FILE, SERVER_DEFAULT_COMPLETED_CARDS);
    const existingIdx = current.findIndex((c: any) => c.id === card.id);
    let updated = [...current];
    if (existingIdx >= 0) {
      updated[existingIdx] = { ...updated[existingIdx], ...card };
    } else {
      updated.unshift(card);
    }
    writeJson(COMPLETED_CARDS_FILE, updated);
    res.json({ card, cards: updated });
  } catch (err: any) {
    console.error('Error in POST /api/completed-bake-cards/single:', err);
    res.status(500).json({ error: 'Failed to sync card' });
  }
});

app.delete('/api/completed-bake-cards/:id', (req, res) => {
  try {
    const { id } = req.params;
    const current = readJson(COMPLETED_CARDS_FILE, SERVER_DEFAULT_COMPLETED_CARDS);
    const filtered = current.filter((c: any) => c.id !== id);
    writeJson(COMPLETED_CARDS_FILE, filtered);
    res.json({ cards: filtered });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to delete card' });
  }
});

// --- 4. Recipe Photos Endpoints (Cross-Device Photo Sync) ---
app.get('/api/recipes/photos', (req, res) => {
  const photos = readJson<Record<string, { coverPhoto: string; uploadedPhotos?: string[] }>>(
    RECIPE_PHOTOS_FILE,
    {}
  );
  res.json({ photos });
});

app.post('/api/recipes/photos', (req, res) => {
  try {
    const { treatId, coverPhoto, uploadedPhotos } = req.body;
    if (!treatId || !coverPhoto) {
      return res.status(400).json({ error: 'treatId and coverPhoto are required' });
    }
    const current = readJson<Record<string, { coverPhoto: string; uploadedPhotos?: string[] }>>(
      RECIPE_PHOTOS_FILE,
      {}
    );
    const existing = current[treatId] || { coverPhoto, uploadedPhotos: [] };
    const mergedPhotos = Array.from(
      new Set([...(existing.uploadedPhotos || []), ...(uploadedPhotos || [coverPhoto])])
    );
    current[treatId] = {
      coverPhoto,
      uploadedPhotos: mergedPhotos,
    };
    writeJson(RECIPE_PHOTOS_FILE, current);
    res.json({ success: true, record: current[treatId] });
  } catch (err: any) {
    console.error('Error in POST /api/recipes/photos:', err);
    res.status(500).json({ error: 'Failed to sync recipe photo' });
  }
});

app.post('/api/recipes/photos/batch', (req, res) => {
  try {
    const { photos } = req.body;
    if (!photos || typeof photos !== 'object') {
      return res.status(400).json({ error: 'photos object is required' });
    }
    const current = readJson<Record<string, { coverPhoto: string; uploadedPhotos?: string[] }>>(
      RECIPE_PHOTOS_FILE,
      {}
    );
    let changed = false;
    for (const [treatId, photoData] of Object.entries(photos)) {
      const p = photoData as { coverPhoto: string; uploadedPhotos?: string[] };
      if (!p || !p.coverPhoto) continue;
      const existing = current[treatId] || { coverPhoto: p.coverPhoto, uploadedPhotos: [] };
      const mergedPhotos = Array.from(
        new Set([...(existing.uploadedPhotos || []), ...(p.uploadedPhotos || [p.coverPhoto])])
      );
      current[treatId] = {
        coverPhoto: p.coverPhoto,
        uploadedPhotos: mergedPhotos,
      };
      changed = true;
    }
    if (changed) {
      writeJson(RECIPE_PHOTOS_FILE, current);
    }
    res.json({ success: true, photos: current });
  } catch (err: any) {
    console.error('Error in POST /api/recipes/photos/batch:', err);
    res.status(500).json({ error: 'Failed to batch sync recipe photos' });
  }
});

// --- 5. Guest Contact Messages Endpoints ---
const SERVER_DEFAULT_GUEST_MESSAGES = [
  {
    id: 'msg-guest-welcome-1',
    name: 'Visiting Grandma',
    emailOrContact: '',
    message: 'Chef K. K. and Ashley, your cupcakes look so beautiful and fluffy! We are planning a tea party soon.',
    favoriteTreat: "KK's Signature Crown Cherry Cupcakes",
    date: '2026-10-22',
    timestamp: 1792620000000,
    emoji: '🌸',
    status: 'new'
  }
];

app.get('/api/guest-messages', (req, res) => {
  const messages = readJson(GUEST_MESSAGES_FILE, SERVER_DEFAULT_GUEST_MESSAGES);
  res.json({ messages });
});

app.post('/api/guest-messages', (req, res) => {
  try {
    const { name, message, favoriteTreat, emailOrContact, emoji } = req.body;
    if (!name || !message) {
      return res.status(400).json({ error: 'Name and message are required' });
    }
    const current = readJson(GUEST_MESSAGES_FILE, SERVER_DEFAULT_GUEST_MESSAGES);
    const newMsg = {
      id: `msg-${Date.now()}`,
      name: String(name).trim().slice(0, 50),
      emailOrContact: String(emailOrContact || '').trim().slice(0, 100),
      message: String(message).trim().slice(0, 800),
      favoriteTreat: String(favoriteTreat || '').trim().slice(0, 80),
      emoji: emoji || '💌',
      date: new Date().toISOString().split('T')[0],
      timestamp: Date.now(),
      status: 'new',
    };
    const updated = [newMsg, ...current];
    writeJson(GUEST_MESSAGES_FILE, updated);
    res.json({ success: true, message: newMsg, messages: updated });
  } catch (err: any) {
    console.error('Error in POST /api/guest-messages:', err);
    res.status(500).json({ error: 'Failed to submit guest message' });
  }
});

app.delete('/api/guest-messages/:id', (req, res) => {
  try {
    const { id } = req.params;
    const current = readJson(GUEST_MESSAGES_FILE, SERVER_DEFAULT_GUEST_MESSAGES);
    const filtered = current.filter((m: any) => m.id !== id);
    writeJson(GUEST_MESSAGES_FILE, filtered);
    res.json({ success: true, messages: filtered });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to delete message' });
  }
});

// --- 6. Profilers Communication Board Endpoints ---
const SERVER_DEFAULT_COMMUNITY_POSTS = [
  {
    id: 'comm-post-1',
    authorId: 'account-kk',
    authorName: 'Chef K. K.',
    authorAvatar: '👑',
    authorRole: 'owner',
    content: 'Welcome to the KK Café Communication Board! Leave notes here about what we should bake this weekend or your favorite flavor combos! 🧁✨',
    pinned: true,
    likes: 4,
    likedBy: ['account-ashley', 'account-cj'],
    date: '2026-10-20',
    timestamp: 1792500000000,
    category: 'announcement',
  },
  {
    id: 'comm-post-2',
    authorId: 'account-ashley',
    authorName: 'Ashley',
    authorAvatar: '👩‍🍳',
    authorRole: 'co-owner',
    content: 'The fudgy brownies turned out amazing! Next up: C.J. and K.K. requested strawberry swirl tarts! Let me know if anyone needs ingredients added to the grocery list.',
    pinned: false,
    likes: 3,
    likedBy: ['account-kk', 'account-cj'],
    date: '2026-10-23',
    timestamp: 1792710000000,
    category: 'general',
  },
  {
    id: 'comm-post-3',
    authorId: 'account-cj',
    authorName: 'C.J.',
    authorAvatar: '🍪',
    authorRole: 'family',
    content: 'I practiced the star cookie cutters on the rainbow crispy treats! Can we make chocolate drip cake on Sunday? 🎂',
    treatTag: 'KK Café Triple Chocolate Fudge Cake',
    bakerTag: 'Chef K. K.',
    bakerTagAvatar: '👑',
    targetBakerId: 'account-kk',
    pinned: false,
    likes: 2,
    likedBy: ['account-kk', 'account-ashley'],
    date: '2026-10-23',
    timestamp: 1792715000000,
    category: 'recipe-request',
  }
];

// Initialize persistent server data files if not yet created on disk
if (!fs.existsSync(ACCOUNTS_FILE)) {
  writeJson(ACCOUNTS_FILE, SERVER_DEFAULT_ACCOUNTS);
}
if (!fs.existsSync(SCOREBOARD_FILE)) {
  writeJson(SCOREBOARD_FILE, SERVER_DEFAULT_SCOREBOARD);
}
if (!fs.existsSync(COMPLETED_CARDS_FILE)) {
  writeJson(COMPLETED_CARDS_FILE, SERVER_DEFAULT_COMPLETED_CARDS);
}
if (!fs.existsSync(RECIPE_PHOTOS_FILE)) {
  writeJson(RECIPE_PHOTOS_FILE, {});
}
if (!fs.existsSync(SUPPLIES_FILE)) {
  writeJson(SUPPLIES_FILE, SERVER_DEFAULT_SUPPLIES);
}
if (!fs.existsSync(GUEST_MESSAGES_FILE)) {
  writeJson(GUEST_MESSAGES_FILE, SERVER_DEFAULT_GUEST_MESSAGES);
}
if (!fs.existsSync(COMMUNITY_MESSAGES_FILE)) {
  writeJson(COMMUNITY_MESSAGES_FILE, SERVER_DEFAULT_COMMUNITY_POSTS);
}
if (!fs.existsSync(ORDER_UP_SCORES_FILE)) {
  writeJson(ORDER_UP_SCORES_FILE, SERVER_DEFAULT_ORDER_UP_SCORES);
}

app.get('/api/communication-board', (req, res) => {
  const posts = readJson(COMMUNITY_MESSAGES_FILE, SERVER_DEFAULT_COMMUNITY_POSTS);
  res.json({ posts });
});

app.post('/api/communication-board', (req, res) => {
  try {
    const { 
      authorId, 
      authorName, 
      authorAvatar, 
      authorRole, 
      content, 
      category, 
      treatTag,
      bakerTag,
      bakerTagAvatar,
      targetBakerId,
      bakerTags,
      bakerTagAvatars,
      targetBakerIds,
    } = req.body;
    if (!content || !authorName) {
      return res.status(400).json({ error: 'Author name and content are required' });
    }
    const current = readJson(COMMUNITY_MESSAGES_FILE, SERVER_DEFAULT_COMMUNITY_POSTS);

    // Multi-baker array normalization
    let resolvedBakerTags: string[] = [];
    if (Array.isArray(bakerTags) && bakerTags.length > 0) {
      resolvedBakerTags = bakerTags.map((t: any) => String(t).trim().slice(0, 50)).filter(Boolean);
    } else if (bakerTag) {
      resolvedBakerTags = [String(bakerTag).trim().slice(0, 50)];
    }

    let resolvedBakerAvatars: string[] = [];
    if (Array.isArray(bakerTagAvatars) && bakerTagAvatars.length > 0) {
      resolvedBakerAvatars = bakerTagAvatars.map((a: any) => String(a).trim().slice(0, 10)).filter(Boolean);
    } else if (bakerTagAvatar) {
      resolvedBakerAvatars = [String(bakerTagAvatar).trim().slice(0, 10)];
    }

    let resolvedTargetIds: string[] = [];
    if (Array.isArray(targetBakerIds) && targetBakerIds.length > 0) {
      resolvedTargetIds = targetBakerIds.map((id: any) => String(id).trim().slice(0, 60)).filter(Boolean);
    } else if (targetBakerId) {
      resolvedTargetIds = [String(targetBakerId).trim().slice(0, 60)];
    }

    const newPost = {
      id: `post-${Date.now()}`,
      authorId: authorId || 'account-visitor',
      authorName: String(authorName).trim().slice(0, 40),
      authorAvatar: authorAvatar || '🧁',
      authorRole: authorRole || 'family',
      content: String(content).trim().slice(0, 600),
      category: category || 'general',
      treatTag: treatTag ? String(treatTag).trim().slice(0, 60) : undefined,
      bakerTag: resolvedBakerTags.length > 0 ? resolvedBakerTags.join(', ') : undefined,
      bakerTagAvatar: resolvedBakerAvatars.length > 0 ? resolvedBakerAvatars[0] : undefined,
      targetBakerId: resolvedTargetIds.length > 0 ? resolvedTargetIds[0] : undefined,
      bakerTags: resolvedBakerTags.length > 0 ? resolvedBakerTags : undefined,
      bakerTagAvatars: resolvedBakerAvatars.length > 0 ? resolvedBakerAvatars : undefined,
      targetBakerIds: resolvedTargetIds.length > 0 ? resolvedTargetIds : undefined,
      pinned: false,
      likes: 1,
      likedBy: [authorId || 'account-visitor'],
      date: new Date().toISOString().split('T')[0],
      timestamp: Date.now(),
    };
    const updated = [newPost, ...current];
    writeJson(COMMUNITY_MESSAGES_FILE, updated);
    res.json({ success: true, post: newPost, posts: updated });
  } catch (err: any) {
    console.error('Error in POST /api/communication-board:', err);
    res.status(500).json({ error: 'Failed to create community post' });
  }
});

app.post('/api/communication-board/like', (req, res) => {
  try {
    const { postId, accountId } = req.body;
    if (!postId || !accountId) {
      return res.status(400).json({ error: 'postId and accountId are required' });
    }
    const current = readJson(COMMUNITY_MESSAGES_FILE, SERVER_DEFAULT_COMMUNITY_POSTS);
    const updated = current.map((p: any) => {
      if (p.id === postId) {
        const likedBy = Array.isArray(p.likedBy) ? p.likedBy : [];
        const isLiked = likedBy.includes(accountId);
        const newLikedBy = isLiked
          ? likedBy.filter((id: string) => id !== accountId)
          : [...likedBy, accountId];
        return {
          ...p,
          likedBy: newLikedBy,
          likes: newLikedBy.length,
        };
      }
      return p;
    });
    writeJson(COMMUNITY_MESSAGES_FILE, updated);
    res.json({ success: true, posts: updated });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to toggle like' });
  }
});

app.delete('/api/communication-board/:id', (req, res) => {
  try {
    const { id } = req.params;
    const current = readJson(COMMUNITY_MESSAGES_FILE, SERVER_DEFAULT_COMMUNITY_POSTS);
    const filtered = current.filter((p: any) => p.id !== id);
    writeJson(COMMUNITY_MESSAGES_FILE, filtered);
    res.json({ success: true, posts: filtered });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to delete post' });
  }
});

// --- 7. Baking Supplies & Kitchen Tools Endpoints (Cross-Device Shared Supplies) ---
app.get('/api/supplies', (req, res) => {
  const supplies = readJson(SUPPLIES_FILE, SERVER_DEFAULT_SUPPLIES);
  res.json({ supplies });
});

app.post('/api/supplies', (req, res) => {
  try {
    const { supplies } = req.body;
    if (!Array.isArray(supplies)) {
      return res.status(400).json({ error: 'supplies must be an array' });
    }
    writeJson(SUPPLIES_FILE, supplies);
    res.json({ success: true, supplies });
  } catch (err: any) {
    console.error('Error in POST /api/supplies:', err);
    res.status(500).json({ error: 'Failed to save supplies' });
  }
});

app.post('/api/supplies/single', (req, res) => {
  try {
    const { supply } = req.body;
    if (!supply || !supply.name) {
      return res.status(400).json({ error: 'Valid supply is required' });
    }
    const current = readJson<any[]>(SUPPLIES_FILE, SERVER_DEFAULT_SUPPLIES);
    const targetId = supply.id || `sup-${Date.now()}`;
    const supplyWithId = { ...supply, id: targetId };

    const existingIdx = current.findIndex((s: any) => s.id === targetId);
    let updated = [...current];
    if (existingIdx >= 0) {
      updated[existingIdx] = { ...updated[existingIdx], ...supplyWithId };
    } else {
      updated.unshift(supplyWithId);
    }
    writeJson(SUPPLIES_FILE, updated);
    res.json({ success: true, supply: supplyWithId, supplies: updated });
  } catch (err: any) {
    console.error('Error in POST /api/supplies/single:', err);
    res.status(500).json({ error: 'Failed to update supply' });
  }
});

app.delete('/api/supplies/:id', (req, res) => {
  try {
    const { id } = req.params;
    const current = readJson<any[]>(SUPPLIES_FILE, SERVER_DEFAULT_SUPPLIES);
    const filtered = current.filter((s: any) => s.id !== id);
    writeJson(SUPPLIES_FILE, filtered);
    res.json({ success: true, supplies: filtered });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to delete supply' });
  }
});

// Serve static assets from public directory
app.use(express.static(path.resolve(__dirname, 'public')));

// Production or Dev static / middleware serving
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.resolve(__dirname, 'dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
  });
} else {
  const { createServer } = await import('vite');
  const vite = await createServer({
    server: { 
      middlewareMode: true,
      allowedHosts: true,
      hmr: false,
      ws: false,
    },
    plugins: [
      {
        name: 'disable-vite-client-ws',
        enforce: 'post',
        transform(code, id) {
          if (id.includes('vite/dist/client/client.mjs') || id.endsWith('/@vite/client')) {
            return code.replace(
              /const transport = normalizeModuleRunnerTransport\(\(\(\) => \{[\s\S]*?\}\)\(\)\);/,
              'const transport = normalizeModuleRunnerTransport({ connect() {}, disconnect() {}, send() {} });'
            );
          }
        },
      },
    ],
    appType: 'spa',
  });
  app.use(vite.middlewares);
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`SugarCraft server listening on http://0.0.0.0:${PORT}`);
});
