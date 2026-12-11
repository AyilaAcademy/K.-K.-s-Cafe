import {
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  serverTimestamp,
  increment,
  Unsubscribe,
  Timestamp,
} from 'firebase/firestore';
import { User } from 'firebase/auth';
import {
  db,
  OperationType,
  handleFirestoreError,
  isFirebaseAdminUser,
} from '../firebase';
import { Treat, CompletedBakeCard, Difficulty, TreatStatus, TreatCategory } from '../types/treat';
import { ExtraGroceryItem, BakerProfile } from './storage';
import { ScoreboardEntry } from './scoreboard';

const MAX_IMAGE_CHARS = 340000;
const VALID_DIFFICULTIES: Difficulty[] = ['Super Easy', 'Fun Challenge', 'Master Baker'];
const VALID_STATUSES: TreatStatus[] = ['dreaming', 'planned', 'ready', 'baking', 'baked'];

/**
 * Guarantees a Firestore-safe document ID matching ^[a-zA-Z0-9_\-]+$ (1..128 chars).
 */
export function sanitizeFirestoreId(raw: string, fallbackPrefix = 'item'): string {
  const cleaned = String(raw || '')
    .replace(/[^a-zA-Z0-9_\-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 120);
  if (cleaned.length >= 1) return cleaned;
  return `${fallbackPrefix}-${Date.now()}`;
}

function clampString(val: unknown, maxLen: number, fallback = ''): string {
  const str = typeof val === 'string' ? val.trim() : fallback;
  return str.slice(0, maxLen);
}

function clampNumber(val: unknown, min: number, max: number, fallback: number): number {
  const num = typeof val === 'number' && Number.isFinite(val) ? val : fallback;
  return Math.min(max, Math.max(min, num));
}

/**
 * Compresses large base64 image data URLs so they stay comfortably under Firestore's
 * 350,000-char field limit and 1MB document ceiling.
 */
export async function fitImageForFirestore(
  imageStr: string | undefined,
  fallback = ''
): Promise<string> {
  if (!imageStr || typeof imageStr !== 'string') return fallback;
  if (imageStr.length <= MAX_IMAGE_CHARS) return imageStr;

  if (typeof window === 'undefined' || !imageStr.startsWith('data:image/')) {
    return fallback;
  }

  return new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const maxDim = 760;
        const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(fallback);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        for (const quality of [0.76, 0.6, 0.45, 0.3]) {
          const compressed = canvas.toDataURL('image/jpeg', quality);
          if (compressed.length <= MAX_IMAGE_CHARS) {
            resolve(compressed);
            return;
          }
        }
        resolve(fallback);
      } catch {
        resolve(fallback);
      }
    };
    img.onerror = () => resolve(fallback);
    img.src = imageStr;
  });
}

function timestampToMillis(ts: unknown): number {
  if (ts instanceof Timestamp) return ts.toMillis();
  if (typeof ts === 'number') return ts;
  if (ts && typeof ts === 'object' && 'toMillis' in ts && typeof (ts as { toMillis: () => number }).toMillis === 'function') {
    return (ts as { toMillis: () => number }).toMillis();
  }
  return Date.now();
}

// ─── 1. USER PROFILE (/users/{userId}) ───
export async function ensureUserProfile(
  user: User,
  profile: BakerProfile,
  favoriteTreatIds: string[],
  selectedGroceryTreatIds: string[]
): Promise<void> {
  if (!user.emailVerified) return;
  const uid = sanitizeFirestoreId(user.uid, 'user');
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);

  const safeDisplayName = clampString(
    user.displayName || profile.bakerName || 'Family Baker',
    80,
    'Family Baker'
  );
  const safeAvatar = clampString(profile.avatar || '🧁', 16, '🧁');
  const safeTempUnit: 'F' | 'C' = profile.tempUnit === 'C' ? 'C' : 'F';
  const safeGoal = clampNumber(profile.weeklyBakeGoal, 1, 20, 2);
  const safeFavs = (favoriteTreatIds || [])
    .filter((id): id is string => typeof id === 'string')
    .slice(0, 100);
  const safeSelected = (selectedGroceryTreatIds || [])
    .filter((id): id is string => typeof id === 'string')
    .slice(0, 100);

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      const role = isFirebaseAdminUser(user) ? 'owner' : 'family';
      await setDoc(ref, {
        uid,
        displayName: safeDisplayName,
        avatar: safeAvatar,
        role,
        tempUnit: safeTempUnit,
        weeklyBakeGoal: safeGoal,
        favoriteTreatIds: safeFavs,
        selectedGroceryTreatIds: safeSelected,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        displayName: safeDisplayName,
        avatar: safeAvatar,
        tempUnit: safeTempUnit,
        weeklyBakeGoal: safeGoal,
        favoriteTreatIds: safeFavs,
        selectedGroceryTreatIds: safeSelected,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

// ─── 2. TREATS & CALENDAR (/treats/{treatId}) ───
function sanitizeIngredients(ingredients: Treat['ingredients']): Record<string, unknown>[] {
  return (ingredients || []).slice(0, 60).map((ing, idx) => ({
    id: sanitizeFirestoreId(ing.id || `ing-${idx}`, 'ing'),
    name: clampString(ing.name, 100, 'Ingredient'),
    amount: clampNumber(ing.amount, 0, 10000, 1),
    unit: clampString(ing.unit, 40, ''),
    category: clampString(ing.category, 50, 'Pantry Extras'),
    inPantry: Boolean(ing.inPantry),
  }));
}

function sanitizeSteps(steps: Treat['steps']): Record<string, unknown>[] {
  return (steps || []).slice(0, 40).map((st, idx) => ({
    id: sanitizeFirestoreId(st.id || `step-${idx}`, 'step'),
    title: clampString(st.title, 100, `Step ${idx + 1}`),
    instruction: clampString(st.instruction, 800, ''),
    durationMin: clampNumber(st.durationMin, 0, 1440, 5),
    isTimerStep: Boolean(st.isTimerStep),
    isKidTask: Boolean(st.isKidTask),
    tip: clampString(st.tip || '', 300, ''),
  }));
}

export async function upsertCloudTreat(treat: Treat, user: User): Promise<void> {
  if (!user.emailVerified) return;
  const treatId = sanitizeFirestoreId(treat.id, 'treat');
  const path = `treats/${treatId}`;
  const ref = doc(db, 'treats', treatId);

  const safeDifficulty: Difficulty = VALID_DIFFICULTIES.includes(treat.difficulty)
    ? treat.difficulty
    : 'Super Easy';
  const safeStatus: TreatStatus = VALID_STATUSES.includes(treat.status)
    ? treat.status
    : 'planned';
  const safeImage = await fitImageForFirestore(treat.image, '');
  const safeIngredients = sanitizeIngredients(treat.ingredients);
  const safeSteps = sanitizeSteps(treat.steps);
  const safeEquipment = (treat.equipment || [])
    .filter((e): e is string => typeof e === 'string')
    .map((e) => e.slice(0, 80))
    .slice(0, 40);
  const safeTags = (treat.tags || [])
    .filter((t): t is string => typeof t === 'string')
    .map((t) => t.slice(0, 40))
    .slice(0, 20);

  const targetDate = clampString(treat.targetDate || '', 30);
  const targetTime = clampString(treat.targetTime || '', 30);
  const targetOccasion = clampString(treat.targetOccasion || '', 120);

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        id: treatId,
        ownerUid: user.uid,
        title: clampString(treat.title, 120, 'Untitled Treat'),
        description: clampString(treat.description, 1000, ''),
        category: clampString(treat.category, 60, 'Cookies & Bars'),
        difficulty: safeDifficulty,
        status: safeStatus,
        targetDate,
        targetTime,
        targetOccasion,
        prepTimeMin: clampNumber(treat.prepTimeMin, 0, 1440, 15),
        bakeTimeMin: clampNumber(treat.bakeTimeMin, 0, 1440, 20),
        servings: clampNumber(treat.servings, 1, 200, 12),
        baseServings: clampNumber(treat.baseServings, 1, 200, 12),
        currentMultiplier: clampNumber(treat.currentMultiplier, 0.25, 10, 1),
        chefTip: clampString(treat.chefTip || '', 1000, ''),
        image: safeImage,
        bakeCount: clampNumber(treat.bakeCount, 0, 10000, 0),
        isOfficial: Boolean(treat.isOfficial && isFirebaseAdminUser(user)),
        visibility: 'family',
        ingredients: safeIngredients,
        steps: safeSteps,
        equipment: safeEquipment,
        tags: safeTags,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const existingData = snap.data();
      const canFullEdit =
        existingData.ownerUid === user.uid || isFirebaseAdminUser(user);

      if (canFullEdit) {
        await updateDoc(ref, {
          title: clampString(treat.title, 120, 'Untitled Treat'),
          description: clampString(treat.description, 1000, ''),
          category: clampString(treat.category, 60, 'Cookies & Bars'),
          difficulty: safeDifficulty,
          status: safeStatus,
          targetDate,
          targetTime,
          targetOccasion,
          prepTimeMin: clampNumber(treat.prepTimeMin, 0, 1440, 15),
          bakeTimeMin: clampNumber(treat.bakeTimeMin, 0, 1440, 20),
          servings: clampNumber(treat.servings, 1, 200, 12),
          baseServings: clampNumber(treat.baseServings, 1, 200, 12),
          currentMultiplier: clampNumber(treat.currentMultiplier, 0.25, 10, 1),
          chefTip: clampString(treat.chefTip || '', 1000, ''),
          image: safeImage,
          bakeCount: clampNumber(treat.bakeCount, 0, 10000, 0),
          ingredients: safeIngredients,
          steps: safeSteps,
          equipment: safeEquipment,
          tags: safeTags,
          updatedAt: serverTimestamp(),
        });
      } else {
        await updateDoc(ref, {
          status: safeStatus,
          targetDate,
          targetTime,
          targetOccasion,
          servings: clampNumber(treat.servings, 1, 200, 12),
          currentMultiplier: clampNumber(treat.currentMultiplier, 0.25, 10, 1),
          bakeCount: clampNumber(treat.bakeCount, 0, 10000, 0),
          ingredients: safeIngredients,
          image: safeImage,
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteCloudTreat(treatId: string): Promise<void> {
  const safeId = sanitizeFirestoreId(treatId, 'treat');
  const path = `treats/${safeId}`;
  try {
    await deleteDoc(doc(db, 'treats', safeId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export function subscribeCloudTreats(
  onUpdate: (treats: Treat[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'treats'),
    where('visibility', '==', 'family')
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const cloudTreats: Treat[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: String(d.id || docSnap.id),
          title: String(d.title || 'Untitled Treat'),
          description: String(d.description || ''),
          category: (d.category || 'Cookies & Bars') as TreatCategory,
          difficulty: (VALID_DIFFICULTIES.includes(d.difficulty)
            ? d.difficulty
            : 'Super Easy') as Difficulty,
          status: (VALID_STATUSES.includes(d.status)
            ? d.status
            : 'planned') as TreatStatus,
          targetDate: d.targetDate ? String(d.targetDate) : undefined,
          targetTime: d.targetTime ? String(d.targetTime) : undefined,
          targetOccasion: d.targetOccasion ? String(d.targetOccasion) : undefined,
          prepTimeMin: Number(d.prepTimeMin) || 15,
          bakeTimeMin: Number(d.bakeTimeMin) || 20,
          servings: Number(d.servings) || 12,
          baseServings: Number(d.baseServings) || 12,
          currentMultiplier: Number(d.currentMultiplier) || 1,
          chefTip: String(d.chefTip || ''),
          image: d.image ? String(d.image) : undefined,
          bakeCount: Number(d.bakeCount) || 0,
          isOfficial: Boolean(d.isOfficial),
          ingredients: Array.isArray(d.ingredients) ? d.ingredients : [],
          steps: Array.isArray(d.steps) ? d.steps : [],
          equipment: Array.isArray(d.equipment) ? d.equipment : [],
          tags: Array.isArray(d.tags) ? d.tags : [],
          reviews: [],
        };
      });
      onUpdate(cloudTreats);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'treats');
    }
  );
}

// ─── 3. COMPLETED TREAT CARDS (/completedBakeCards/{cardId}) ───
export async function upsertCloudBakeCard(
  card: CompletedBakeCard,
  user: User
): Promise<void> {
  if (!user.emailVerified) return;
  const cardId = sanitizeFirestoreId(card.id, 'bake-card');
  const path = `completedBakeCards/${cardId}`;
  const ref = doc(db, 'completedBakeCards', cardId);

  const safePhoto = await fitImageForFirestore(card.photo, '');
  const safeTitle = clampString(card.title, 120, 'Baked Treat');
  const safeCategory = clampString(card.category, 60, 'Cakes & Cupcakes');
  const safeRating = clampNumber(card.rating, 1, 5, 5);
  const safeNotes = clampString(card.notes || '', 1000, '');

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        id: cardId,
        ownerUid: user.uid,
        treatId: clampString(card.treatId, 128, 'custom'),
        title: safeTitle,
        category: safeCategory,
        photo: safePhoto,
        bakerId: clampString(card.bakerId || user.uid, 128, user.uid),
        bakerName: clampString(card.bakerName || 'Chef K. K.', 80, 'Chef K. K.'),
        bakerAvatar: clampString(card.bakerAvatar || '👑', 16, '👑'),
        completedDate: clampString(
          card.completedDate || new Date().toISOString().split('T')[0],
          40,
          new Date().toISOString().split('T')[0]
        ),
        rating: safeRating,
        notes: safeNotes,
        visibility: 'family',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const existingData = snap.data();
      if (existingData.ownerUid === user.uid || isFirebaseAdminUser(user)) {
        await updateDoc(ref, {
          title: safeTitle,
          category: safeCategory,
          photo: safePhoto,
          rating: safeRating,
          notes: safeNotes,
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteCloudBakeCard(cardId: string): Promise<void> {
  const safeId = sanitizeFirestoreId(cardId, 'bake-card');
  const path = `completedBakeCards/${safeId}`;
  try {
    await deleteDoc(doc(db, 'completedBakeCards', safeId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export function subscribeCloudBakeCards(
  onUpdate: (cards: CompletedBakeCard[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'completedBakeCards'),
    where('visibility', '==', 'family')
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const cards: CompletedBakeCard[] = snapshot.docs
        .map((docSnap) => {
          const d = docSnap.data();
          return {
            id: String(d.id || docSnap.id),
            treatId: String(d.treatId || 'custom'),
            title: String(d.title || 'Baked Treat'),
            category: String(d.category || 'Cakes & Cupcakes'),
            photo: String(d.photo || ''),
            bakerId: String(d.bakerId || 'account-kk'),
            bakerName: String(d.bakerName || 'Chef K. K.'),
            bakerAvatar: String(d.bakerAvatar || '👑'),
            completedDate: String(d.completedDate || ''),
            rating: Number(d.rating) || 5,
            notes: d.notes ? String(d.notes) : undefined,
            createdAt: timestampToMillis(d.createdAt),
          };
        })
        .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      onUpdate(cards);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'completedBakeCards');
    }
  );
}

// ─── 4. EXTRA GROCERY & PANTRY ITEMS (/groceryItems/{itemId}) ───
export async function upsertCloudGroceryItem(
  item: ExtraGroceryItem,
  user: User
): Promise<void> {
  if (!user.emailVerified) return;
  const itemId = sanitizeFirestoreId(item.id, 'ex');
  const path = `groceryItems/${itemId}`;
  const ref = doc(db, 'groceryItems', itemId);

  const safeName = clampString(item.name, 120, 'Grocery Item');
  const safeAmount = clampString(item.amount || '', 60, '');
  const safeCategory = clampString(item.category || 'Pantry Extras', 60, 'Pantry Extras');
  const safeChecked = Boolean(item.checked);
  const safeInPantry = Boolean(item.inPantry);

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        id: itemId,
        ownerUid: user.uid,
        name: safeName,
        amount: safeAmount,
        category: safeCategory,
        checked: safeChecked,
        inPantry: safeInPantry,
        visibility: 'family',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const existingData = snap.data();
      if (existingData.ownerUid === user.uid || isFirebaseAdminUser(user)) {
        await updateDoc(ref, {
          name: safeName,
          amount: safeAmount,
          category: safeCategory,
          checked: safeChecked,
          inPantry: safeInPantry,
          updatedAt: serverTimestamp(),
        });
      } else {
        await updateDoc(ref, {
          checked: safeChecked,
          inPantry: safeInPantry,
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteCloudGroceryItem(itemId: string): Promise<void> {
  const safeId = sanitizeFirestoreId(itemId, 'ex');
  const path = `groceryItems/${safeId}`;
  try {
    await deleteDoc(doc(db, 'groceryItems', safeId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export function subscribeCloudGroceryItems(
  onUpdate: (items: ExtraGroceryItem[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'groceryItems'),
    where('visibility', '==', 'family')
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items: ExtraGroceryItem[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: String(d.id || docSnap.id),
          name: String(d.name || ''),
          amount: String(d.amount || ''),
          category: String(d.category || 'Pantry Extras'),
          checked: Boolean(d.checked),
          inPantry: Boolean(d.inPantry),
        };
      });
      onUpdate(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'groceryItems');
    }
  );
}

// ─── 5. MINI-GAME SCOREBOARD (/scoreboard/{entryId}) ───
export async function submitCloudScore(
  entry: ScoreboardEntry,
  user: User
): Promise<void> {
  if (!user.emailVerified) return;
  const entryId = sanitizeFirestoreId(entry.id, 'score');
  const path = `scoreboard/${entryId}`;
  const ref = doc(db, 'scoreboard', entryId);

  try {
    await setDoc(ref, {
      id: entryId,
      ownerUid: user.uid,
      bakerName: clampString(entry.bakerName, 80, 'Chef K. K.'),
      avatar: clampString(entry.avatar, 16, '👑'),
      score: clampNumber(entry.score, 0, 10000000, 0),
      treatsAssembled: clampNumber(entry.treatsAssembled, 0, 10000, 0),
      stars: clampNumber(entry.stars, 1, 3, 1),
      mode: entry.mode === 'hard' ? 'hard' : 'easy',
      date: clampString(
        entry.date ||
          new Date().toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          }),
        40,
        'Today'
      ),
      visibility: 'family',
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export function subscribeCloudScoreboard(
  onUpdate: (entries: ScoreboardEntry[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'scoreboard'),
    where('visibility', '==', 'family')
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const entries: ScoreboardEntry[] = snapshot.docs
        .map((docSnap) => {
          const d = docSnap.data();
          const mode: 'easy' | 'hard' = d.mode === 'hard' ? 'hard' : 'easy';
          const score = Number(d.score) || 0;
          const baseBadge =
            score >= 3000
              ? '👑 Master Pastry Chef'
              : score >= 2000
              ? '🧁 Cupcake Champion'
              : score >= 1000
              ? '⭐ Star Artisan'
              : '🍪 Cookie Crafter';
          return {
            id: String(d.id || docSnap.id),
            bakerName: String(d.bakerName || 'Chef K. K.'),
            avatar: String(d.avatar || '👑'),
            score,
            treatsAssembled: Number(d.treatsAssembled) || 0,
            stars: Number(d.stars) || 1,
            mode,
            date: String(d.date || ''),
            badge: `${mode === 'hard' ? '🔥 Hard · ' : '🌟 Easy · '}${baseBadge}`,
          };
        })
        .sort((a, b) => b.score - a.score);
      onUpdate(entries);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'scoreboard');
    }
  );
}

// ─── 6. COMMUNITY BOARD POSTS (/communityPosts/{postId}) ───
export interface CloudCommunityPost {
  id: string;
  ownerUid: string;
  authorName: string;
  authorAvatar: string;
  authorRole: string;
  category: 'general' | 'announcement' | 'recipe-request' | 'cheer';
  message: string;
  likes: number;
  createdAtMs: number;
}

export async function createCloudCommunityPost(
  params: {
    id: string;
    authorName: string;
    authorAvatar: string;
    authorRole: string;
    category: 'general' | 'announcement' | 'recipe-request' | 'cheer';
    message: string;
  },
  user: User
): Promise<void> {
  if (!user.emailVerified) return;
  const postId = sanitizeFirestoreId(params.id, 'post');
  const path = `communityPosts/${postId}`;
  const ref = doc(db, 'communityPosts', postId);

  try {
    await setDoc(ref, {
      id: postId,
      ownerUid: user.uid,
      authorName: clampString(params.authorName, 80, 'Family Baker'),
      authorAvatar: clampString(params.authorAvatar, 16, '🧁'),
      authorRole: clampString(params.authorRole, 30, 'family'),
      category: clampString(params.category, 40, 'general'),
      message: clampString(params.message, 1000, 'Hello!'),
      likes: 0,
      visibility: 'family',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function likeCloudCommunityPost(postId: string): Promise<void> {
  const safeId = sanitizeFirestoreId(postId, 'post');
  const path = `communityPosts/${safeId}`;
  try {
    await updateDoc(doc(db, 'communityPosts', safeId), {
      likes: increment(1),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteCloudCommunityPost(postId: string): Promise<void> {
  const safeId = sanitizeFirestoreId(postId, 'post');
  const path = `communityPosts/${safeId}`;
  try {
    await deleteDoc(doc(db, 'communityPosts', safeId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export function subscribeCloudCommunityPosts(
  onUpdate: (posts: CloudCommunityPost[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'communityPosts'),
    where('visibility', '==', 'family')
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const posts: CloudCommunityPost[] = snapshot.docs
        .map((docSnap) => {
          const d = docSnap.data();
          const cat = ['general', 'announcement', 'recipe-request', 'cheer'].includes(d.category)
            ? (d.category as CloudCommunityPost['category'])
            : 'general';
          return {
            id: String(d.id || docSnap.id),
            ownerUid: String(d.ownerUid || ''),
            authorName: String(d.authorName || 'Family Baker'),
            authorAvatar: String(d.authorAvatar || '🧁'),
            authorRole: String(d.authorRole || 'family'),
            category: cat,
            message: String(d.message || ''),
            likes: Number(d.likes) || 0,
            createdAtMs: timestampToMillis(d.createdAt),
          };
        })
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      onUpdate(posts);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'communityPosts');
    }
  );
}
