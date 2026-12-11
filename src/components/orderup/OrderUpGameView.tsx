import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Volume2,
  VolumeX,
  Pause,
  Play,
  RotateCcw,
  Trophy,
  Sparkles,
  Flame,
  Check,
  Bell,
  Clock,
  Lightbulb,
  Trash2,
  Award,
  ChefHat,
  ArrowRight,
  Flag,
  Hand,
  BookOpen,
  ShoppingBag,
  Coins,
  X,
} from 'lucide-react';
import orderUpHeroImg from '../../assets/images/order_up_kitchen_hero_1796629311001.jpg';
import {
  CookingStationType,
  CustomerCharacter,
  INGREDIENT_LIST,
  IngredientId,
  KitchenUpgradeId,
  ORDER_UP_CUSTOMERS,
  ORDER_UP_DISHES,
  ORDER_UP_INGREDIENTS,
  ORDER_UP_UPGRADES,
  OrderUpDish,
  OrderUpMode,
  OrderUpScoreEntry,
  OrderUpShopProgress,
  fetchSharedOrderUpScores,
  loadOrderUpScores,
  loadOrderUpShopProgress,
  saveOrderUpScore,
  saveOrderUpShopProgress,
} from './orderUpData';
import { addScoreboardScore } from '../../utils/scoreboard';
import {
  BrickOvenSprite,
  CustomerAvatarSprite,
  PrepMixingBowlSprite,
  SimmerPotSprite,
  StoveSkilletSprite,
  WalkableChefSprite,
} from './OrderUpSprites';

type GameState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'ROUND_COMPLETE' | 'ROUND_SUMMARY';

interface CustomerOrderTicket {
  ticketId: string;
  customer: CustomerCharacter;
  dish: OrderUpDish;
  patience: number;
  maxPatienceSec: number;
  state: 'waiting' | 'served';
  quote?: string;
  isVip?: boolean;
}

type CarryingItem =
  | { kind: 'ingredient'; ingredientId: IngredientId }
  | { kind: 'bowl'; dish: OrderUpDish; ticketId: string }
  | { kind: 'dish'; dish: OrderUpDish; station: CookingStationType; bonusPoints: number };

interface StationSlotState {
  status: 'idle' | 'cooking' | 'ready';
  dish: OrderUpDish | null;
  progress: number;
  stirCount: number;
  flipped: boolean;
  perfectBonus: number;
}

interface FloatingBanner {
  id: number;
  text: string;
  tone: 'good' | 'perfect' | 'oops';
}

type QueuedWalkAction =
  | { type: 'pickIngredient'; ingredientId: IngredientId }
  | { type: 'bowl' }
  | { type: 'station'; station: CookingStationType }
  | { type: 'customer'; ticketId: string };

interface OrderUpGameViewProps {
  bakerName: string;
  bakerAvatar: string;
  isHolidayTheme?: boolean;
}

const INITIAL_STATIONS: Record<CookingStationType, StationSlotState> = {
  pot: { status: 'idle', dish: null, progress: 0, stirCount: 0, flipped: false, perfectBonus: 0 },
  stove: { status: 'idle', dish: null, progress: 0, stirCount: 0, flipped: false, perfectBonus: 0 },
  oven: { status: 'idle', dish: null, progress: 0, stirCount: 0, flipped: false, perfectBonus: 0 },
};

interface RoundConfig {
  round: number;
  title: string;
  goalOrders: number;
  durationSec: number;
  patienceSec: number;
  clearBonusPts: number;
}

function getRoundConfig(round: number): RoundConfig {
  const presets: Omit<RoundConfig, 'round'>[] = [
    { title: 'Morning Opening', goalOrders: 3, durationSec: 120, patienceSec: 95, clearBonusPts: 250 },
    { title: 'Brunch Café Crowd', goalOrders: 4, durationSec: 115, patienceSec: 85, clearBonusPts: 400 },
    { title: 'Golden Pastry Hour', goalOrders: 5, durationSec: 110, patienceSec: 75, clearBonusPts: 550 },
    { title: 'Dinner Table Rush', goalOrders: 6, durationSec: 105, patienceSec: 68, clearBonusPts: 750 },
  ];
  if (round >= 1 && round <= presets.length) {
    return { round, ...presets[round - 1] };
  }
  return {
    round,
    title: `Master Chef Round ${round}`,
    goalOrders: Math.min(9, 2 + round),
    durationSec: 105,
    patienceSec: 62,
    clearBonusPts: 200 * round,
  };
}

function formatClock(totalSeconds: number): string {
  const secs = Math.max(0, Math.ceil(totalSeconds));
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

// Spatial Anchor Coordinates inside Kitchen Arena (percentages matching 3-5-4 col grid)
const ZONE_ANCHORS = {
  bowl: { x: 46, y: 26 },
  pot: { x: 32, y: 74 },
  stove: { x: 46, y: 74 },
  oven: { x: 60, y: 74 },
  customerSlots: [
    { x: 74, y: 25 },
    { x: 74, y: 52 },
    { x: 74, y: 78 },
  ],
};

function getIngredientAnchor(idx: number): { x: number; y: number } {
  const col = idx % 2;
  const row = Math.floor(idx / 2);
  return {
    x: col === 0 ? 18 : 25,
    y: 17 + row * 12.5,
  };
}

export const OrderUpGameView: React.FC<OrderUpGameViewProps> = ({
  bakerName,
  bakerAvatar,
  isHolidayTheme = true,
}) => {
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [mode, setMode] = useState<OrderUpMode>('rush');
  const [hintsEnabled, setHintsEnabled] = useState<boolean>(true);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [heroLoaded, setHeroLoaded] = useState<boolean>(true);

  // Active Shift State
  const [tickets, setTickets] = useState<CustomerOrderTicket[]>([]);
  const [selectedTicketId, setSelectedTicketId] = useState<string>('');
  const [bowlIngredients, setBowlIngredients] = useState<IngredientId[]>([]);
  const [bowlDish, setBowlDish] = useState<OrderUpDish | null>(null);
  const [bowlTicketId, setBowlTicketId] = useState<string>('');
  const [bowlWobble, setBowlWobble] = useState<boolean>(false);

  const [stations, setStations] = useState<Record<CookingStationType, StationSlotState>>(
    INITIAL_STATIONS
  );
  const [carrying, setCarrying] = useState<CarryingItem | null>(null);

  // Walkable Second-Person Chef State (in Kitchen Room %)
  const [chefFacing, setChefFacing] = useState<'left' | 'right'>('right');
  const [chefIsMoving, setChefIsMoving] = useState<boolean>(false);
  const [fingerRing, setFingerRing] = useState<{ x: number; y: number; active: boolean }>({
    x: 49,
    y: 52,
    active: false,
  });

  // Metrics, Rounds & Scoreboard
  const [round, setRound] = useState<number>(1);
  const [roundOrders, setRoundOrders] = useState<number>(0);
  const [lastRoundSummary, setLastRoundSummary] = useState<{
    clearedRound: number;
    roundTitle: string;
    roundBonus: number;
    timeBonus: number;
    servedInRound: number;
  } | null>(null);
  const [ordersCompleted, setOrdersCompleted] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [bestStreak, setBestStreak] = useState<number>(0);
  const [perfectDishes, setPerfectDishes] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(getRoundConfig(1).durationSec);
  const [feedback, setFeedback] = useState<FloatingBanner | null>(null);
  const [scores, setScores] = useState<OrderUpScoreEntry[]>(() => loadOrderUpScores());
  const [isNewBestOrders, setIsNewBestOrders] = useState<boolean>(false);
  const [shopProgress, setShopProgress] = useState<OrderUpShopProgress>(() =>
    loadOrderUpShopProgress()
  );
  const [showRecipeBook, setShowRecipeBook] = useState<boolean>(false);
  const [showShop, setShowShop] = useState<boolean>(false);

  const shopRef = useRef<OrderUpShopProgress>(shopProgress);
  shopRef.current = shopProgress;

  const hasUpgrade = useCallback(
    (id: KitchenUpgradeId) => shopRef.current.unlockedUpgrades.includes(id),
    []
  );

  const awardCoins = useCallback((amount: number) => {
    setShopProgress((prev) => {
      const next: OrderUpShopProgress = {
        ...prev,
        coins: prev.coins + amount,
      };
      shopRef.current = next;
      saveOrderUpShopProgress(next);
      return next;
    });
  }, []);

  const kitchenArenaRef = useRef<HTMLDivElement | null>(null);
  const chefNodeRef = useRef<HTMLDivElement | null>(null);
  const chefPosRef = useRef<{ x: number; y: number }>({ x: 49, y: 52 });
  const chefFacingRef = useRef<'left' | 'right'>('right');
  const chefIsMovingRef = useRef<boolean>(false);
  const targetPosRef = useRef<{ x: number; y: number }>({ x: 49, y: 52 });
  const actionQueueRef = useRef<Array<{ anchor: { x: number; y: number }; action: QueuedWalkAction }>>([]);
  const keysRef = useRef<{ left: boolean; right: boolean; up: boolean; down: boolean }>({
    left: false,
    right: false,
    up: false,
    down: false,
  });
  const isPointerDownRef = useRef<boolean>(false);
  const proximityCooldownRef = useRef<number>(0);

  // Synchronous state refs so chained taps & drops never see stale closures
  const carryingRef = useRef<CarryingItem | null>(null);
  const bowlIngredientsRef = useRef<IngredientId[]>([]);
  const bowlDishRef = useRef<OrderUpDish>(ORDER_UP_DISHES[0]);
  const bowlTicketIdRef = useRef<string>('');
  const stationsRef = useRef<Record<CookingStationType, StationSlotState>>(INITIAL_STATIONS);
  const ticketsRef = useRef<CustomerOrderTicket[]>([]);
  const streakRef = useRef<number>(0);
  const bestStreakRef = useRef<number>(0);
  const scoreRef = useRef<number>(0);
  const ordersCompletedRef = useRef<number>(0);
  const roundRef = useRef<number>(1);
  const roundOrdersRef = useRef<number>(0);
  const timeLeftRef = useRef<number>(getRoundConfig(1).durationSec);
  const shiftEndedRef = useRef<boolean>(false);
  const runIdRef = useRef<string>('');

  // Unified drag payload + touch/pointer drag tracking
  const dragPayloadRef = useRef<
    | { kind: 'ingredient'; ingredientId: IngredientId }
    | { kind: 'bowl' }
    | { kind: 'dish'; station: CookingStationType }
    | null
  >(null);
  const pointerDragRef = useRef<{
    payload:
      | { kind: 'ingredient'; ingredientId: IngredientId }
      | { kind: 'bowl' }
      | { kind: 'dish'; station: CookingStationType };
    startX: number;
    startY: number;
    active: boolean;
  } | null>(null);
  const suppressClickUntilRef = useRef<number>(0);
  const [pointerDragBadge, setPointerDragBadge] = useState<{
    emoji: string;
    label: string;
    x: number;
    y: number;
  } | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const ticketCounterRef = useRef<number>(1);
  const ovenDingedRef = useRef<boolean>(false);
  const lastFrameRef = useRef<number>(0);

  // Synced setters
  const setCarryingSync = useCallback((next: CarryingItem | null) => {
    carryingRef.current = next;
    setCarrying(next);
  }, []);

  const setBowlIngredientsSync = useCallback((next: IngredientId[]) => {
    bowlIngredientsRef.current = next;
    setBowlIngredients(next);
  }, []);

  const setBowlDishSync = useCallback((dish: OrderUpDish, ticketId: string) => {
    bowlDishRef.current = dish;
    bowlTicketIdRef.current = ticketId;
    setBowlDish(dish);
    setBowlTicketId(ticketId);
  }, []);

  const setTicketsSync = useCallback(
    (updater: CustomerOrderTicket[] | ((prev: CustomerOrderTicket[]) => CustomerOrderTicket[])) => {
      if (typeof updater === 'function') {
        setTickets((prev) => {
          const next = updater(prev);
          ticketsRef.current = next;
          return next;
        });
      } else {
        ticketsRef.current = updater;
        setTickets(updater);
      }
    },
    []
  );

  const setStationsSync = useCallback(
    (
      updater:
        | Record<CookingStationType, StationSlotState>
        | ((prev: Record<CookingStationType, StationSlotState>) => Record<CookingStationType, StationSlotState>)
    ) => {
      if (typeof updater === 'function') {
        setStations((prev) => {
          const next = updater(prev);
          stationsRef.current = next;
          return next;
        });
      } else {
        stationsRef.current = updater;
        setStations(updater);
      }
    },
    []
  );

  // -------------------------------------------------------------------------
  // Synthesized Kitchen Sound Effects (Web Audio API)
  // -------------------------------------------------------------------------
  const playSound = useCallback(
    (
      kind:
        | 'pickup'
        | 'drop'
        | 'bowlReady'
        | 'oops'
        | 'stir'
        | 'flip'
        | 'perfectFlip'
        | 'ovenDing'
        | 'serve'
        | 'finish'
    ) => {
      if (isMuted || typeof window === 'undefined') return;
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioCtx();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') {
          ctx.resume();
        }
        const now = ctx.currentTime;

        const playTone = (
          freq: number,
          startOffset: number,
          duration: number,
          type: OscillatorType = 'sine',
          gainPeak = 0.14
        ) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = type;
          osc.frequency.setValueAtTime(freq, now + startOffset);
          gain.gain.setValueAtTime(gainPeak, now + startOffset);
          gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + duration);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + startOffset);
          osc.stop(now + startOffset + duration + 0.02);
        };

        if (kind === 'pickup') {
          playTone(520, 0, 0.09, 'triangle', 0.12);
        } else if (kind === 'drop') {
          playTone(440, 0, 0.08, 'sine', 0.14);
          playTone(620, 0.06, 0.1, 'sine', 0.12);
        } else if (kind === 'bowlReady') {
          playTone(523.25, 0, 0.12, 'triangle', 0.14);
          playTone(659.25, 0.09, 0.12, 'triangle', 0.14);
          playTone(783.99, 0.18, 0.18, 'triangle', 0.16);
        } else if (kind === 'oops') {
          playTone(230, 0, 0.14, 'sawtooth', 0.08);
          playTone(185, 0.1, 0.16, 'sawtooth', 0.07);
        } else if (kind === 'stir') {
          playTone(340, 0, 0.08, 'sine', 0.11);
          playTone(460, 0.05, 0.09, 'sine', 0.11);
        } else if (kind === 'flip') {
          playTone(380, 0, 0.09, 'triangle', 0.13);
          playTone(560, 0.07, 0.12, 'triangle', 0.13);
        } else if (kind === 'perfectFlip') {
          playTone(587.33, 0, 0.1, 'triangle', 0.15);
          playTone(880, 0.08, 0.2, 'triangle', 0.16);
        } else if (kind === 'ovenDing') {
          playTone(1046.5, 0, 0.35, 'sine', 0.16);
          playTone(1318.5, 0.08, 0.4, 'sine', 0.12);
        } else if (kind === 'serve') {
          playTone(523.25, 0, 0.1, 'triangle', 0.16);
          playTone(659.25, 0.08, 0.1, 'triangle', 0.16);
          playTone(783.99, 0.16, 0.12, 'triangle', 0.16);
          playTone(1046.5, 0.25, 0.28, 'triangle', 0.18);
        } else if (kind === 'finish') {
          playTone(523.25, 0, 0.14, 'triangle', 0.15);
          playTone(659.25, 0.12, 0.14, 'triangle', 0.15);
          playTone(783.99, 0.24, 0.16, 'triangle', 0.15);
          playTone(1046.5, 0.36, 0.4, 'triangle', 0.18);
        }
      } catch {
        // Audio optional
      }
    },
    [isMuted]
  );

  const showBanner = useCallback((text: string, tone: 'good' | 'perfect' | 'oops' = 'good') => {
    setFeedback({ id: Date.now() + Math.random(), text, tone });
  }, []);

  // Load shared Order Up! champions on mount
  useEffect(() => {
    fetchSharedOrderUpScores().then((entries) => {
      if (entries && entries.length > 0) {
        setScores(entries);
      }
    });
  }, []);

  const persistActiveRunScores = useCallback(
    (alsoUpdateHallOfFame: boolean) => {
      const totalPts = scoreRef.current;
      const totalOrd = ordersCompletedRef.current;
      if (totalPts <= 0 && totalOrd <= 0) return;

      const runKey = runIdRef.current || `orderup-${Date.now()}`;
      runIdRef.current = runKey;

      const saved = saveOrderUpScore({
        id: runKey,
        bakerName: bakerName || 'Chef K. K.',
        avatar: bakerAvatar || '👑',
        ordersCompleted: totalOrd,
        score: totalPts,
        bestStreak: bestStreakRef.current,
        roundReached: roundRef.current,
        mode,
      });
      setScores(saved.entries);
      setIsNewBestOrders(saved.isBestOrders);

      if (alsoUpdateHallOfFame && totalPts > 0) {
        addScoreboardScore({
          id: `hall-${runKey}`,
          bakerName: bakerName || 'Chef K. K.',
          avatar: bakerAvatar || '👑',
          score: totalPts,
          treatsAssembled: totalOrd,
          stars: roundRef.current >= 3 || totalPts >= 2500 ? 3 : totalPts >= 1000 ? 2 : 1,
          mode: mode === 'rush' ? 'hard' : 'easy',
          badgeOverride: `🍳 Order Up R${roundRef.current}`,
        });
      }
    },
    [bakerAvatar, bakerName, mode]
  );

  const createTicket = useCallback(
    (
      avoidDishIds: string[] = [],
      forRound = roundRef.current,
      preferredDishId?: string,
      forceVip?: boolean
    ): CustomerOrderTicket => {
      const preferred = preferredDishId
        ? ORDER_UP_DISHES.find((d) => d.id === preferredDishId)
        : undefined;
      const pool = ORDER_UP_DISHES.filter((d) => !avoidDishIds.includes(d.id));
      const dishPool = pool.length > 0 ? pool : ORDER_UP_DISHES;
      const dish = preferred || dishPool[Math.floor(Math.random() * dishPool.length)];
      const customer = ORDER_UP_CUSTOMERS[Math.floor(Math.random() * ORDER_UP_CUSTOMERS.length)];
      const idNum = ticketCounterRef.current++;
      const cfg = getRoundConfig(forRound);
      const extraPatience = shopRef.current.unlockedUpgrades.includes('party-tablecloths') ? 18 : 0;
      const isVip = forceVip !== undefined ? forceVip : Math.random() < 0.28;
      return {
        ticketId: `tkt-${idNum}-${Date.now()}`,
        customer,
        dish,
        patience: 100,
        maxPatienceSec: cfg.patienceSec + extraPatience,
        state: 'waiting',
        isVip,
      };
    },
    []
  );

  const setupKitchenForRound = useCallback(
    (targetRound: number) => {
      const cfg = getRoundConfig(targetRound);
      roundRef.current = targetRound;
      roundOrdersRef.current = 0;
      timeLeftRef.current = cfg.durationSec;
      shiftEndedRef.current = false;

      setRound(targetRound);
      setRoundOrders(0);
      setTimeLeft(cfg.durationSec);

      const t1 = createTicket(
        [],
        targetRound,
        targetRound === 1 ? 'birthday-cake' : targetRound === 2 ? 'chocolate-cake' : undefined,
        false
      );
      const t2 = createTicket(
        [t1.dish.id],
        targetRound,
        targetRound === 1 ? 'hot-chocolate' : targetRound === 2 ? 'berry-waffles' : undefined,
        true
      );
      const t3 = createTicket(
        [t1.dish.id, t2.dish.id],
        targetRound,
        targetRound === 1 ? 'glazed-donut' : undefined,
        false
      );
      setTicketsSync([t1, t2, t3]);
      setSelectedTicketId(t1.ticketId);
      setBowlIngredientsSync([]);
      setBowlDishSync(t1.dish, t1.ticketId);
      setStationsSync({
        pot: { ...INITIAL_STATIONS.pot },
        stove: { ...INITIAL_STATIONS.stove },
        oven: { ...INITIAL_STATIONS.oven },
      });
      setCarryingSync(null);
      chefPosRef.current = { x: 49, y: 52 };
      targetPosRef.current = { x: 49, y: 52 };
      if (chefNodeRef.current) {
        chefNodeRef.current.style.left = '49%';
        chefNodeRef.current.style.top = '52%';
      }
      chefIsMovingRef.current = false;
      setChefIsMoving(false);
      chefFacingRef.current = 'right';
      setChefFacing('right');
      actionQueueRef.current = [];
      dragPayloadRef.current = null;
      pointerDragRef.current = null;
      setPointerDragBadge(null);
      ovenDingedRef.current = false;

      setFeedback({
        id: Date.now(),
        text: `Round ${targetRound} (${cfg.title}) · Serve ${cfg.goalOrders} Orders!`,
        tone: 'good',
      });
      setGameState('PLAYING');
      playSound('bowlReady');
    },
    [createTicket, playSound, setBowlDishSync, setBowlIngredientsSync, setCarryingSync, setStationsSync, setTicketsSync]
  );

  const startNewShift = useCallback(
    (chosenMode: OrderUpMode) => {
      setMode(chosenMode);
      runIdRef.current = `orderup-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      ordersCompletedRef.current = 0;
      scoreRef.current = 0;
      streakRef.current = 0;
      bestStreakRef.current = 0;

      setOrdersCompleted(0);
      setScore(0);
      setStreak(0);
      setBestStreak(0);
      setPerfectDishes(0);
      setIsNewBestOrders(false);
      setLastRoundSummary(null);

      setupKitchenForRound(1);
    },
    [setupKitchenForRound]
  );

  const advanceToNextRound = useCallback(() => {
    const nextRound = roundRef.current + 1;
    setLastRoundSummary(null);
    setupKitchenForRound(nextRound);
  }, [setupKitchenForRound]);

  const finishShift = useCallback(() => {
    if (shiftEndedRef.current) return;
    shiftEndedRef.current = true;
    setGameState('ROUND_SUMMARY');
    setCarryingSync(null);
    actionQueueRef.current = [];
    dragPayloadRef.current = null;
    pointerDragRef.current = null;
    setPointerDragBadge(null);
    playSound('finish');
    persistActiveRunScores(true);
  }, [persistActiveRunScores, playSound, setCarryingSync]);

  // Derived active ticket
  const activeTicket =
    tickets.find((t) => t.ticketId === selectedTicketId && t.state === 'waiting') ||
    tickets.find((t) => t.state === 'waiting') ||
    tickets[0];

  useEffect(() => {
    if (gameState !== 'PLAYING') return;
    if (bowlIngredientsRef.current.length === 0 && activeTicket) {
      setBowlDishSync(activeTicket.dish, activeTicket.ticketId);
    }
  }, [activeTicket, bowlIngredients.length, gameState, setBowlDishSync]);

  const currentBowlDish = bowlDish || activeTicket?.dish || ORDER_UP_DISHES[0];
  const bowlIsComplete = bowlIngredients.length === 3;
  const expectedNextIngredient: IngredientId | null =
    !bowlIsComplete && currentBowlDish ? currentBowlDish.ingredients[bowlIngredients.length] : null;

  // -------------------------------------------------------------------------
  // Station & Delivery Action Helpers (Ref-safe so back-to-back drops always work)
  // -------------------------------------------------------------------------
  const addIngredientToBowl = useCallback(
    (ingId: IngredientId) => {
      const curList = bowlIngredientsRef.current;
      let targetDish = bowlDishRef.current || ORDER_UP_DISHES[0];
      let targetTicketId = bowlTicketIdRef.current;

      if (curList.length >= 3) {
        showBanner(`Bowl full! Guide Chef to ${targetDish.stationLabel}!`, 'good');
        playSound('oops');
        return;
      }

      // Friendly assist: if bowl is completely empty & ingredient starts a different waiting customer's order, switch automatically!
      if (curList.length === 0 && ingId !== targetDish.ingredients[0]) {
        const matchingTicket = ticketsRef.current.find(
          (t) => t.state === 'waiting' && t.dish.ingredients[0] === ingId
        );
        if (matchingTicket) {
          targetDish = matchingTicket.dish;
          targetTicketId = matchingTicket.ticketId;
          setSelectedTicketId(matchingTicket.ticketId);
          setBowlDishSync(matchingTicket.dish, matchingTicket.ticketId);
        }
      }

      const targetIng = targetDish.ingredients[curList.length];
      if (ingId === targetIng) {
        const nextList = [...curList, ingId];
        setBowlIngredientsSync(nextList);
        if (nextList.length === 3) {
          // Automatically lift the mixed bowl into Chef's hands!
          setCarryingSync({ kind: 'bowl', dish: targetDish, ticketId: targetTicketId });
          playSound('bowlReady');
          showBanner(`Mixed! Carry Bowl to ${targetDish.stationLabel}!`, 'perfect');
        } else {
          setCarryingSync(null);
          playSound('drop');
          const nextNeeded = ORDER_UP_INGREDIENTS[targetDish.ingredients[nextList.length]];
          showBanner(
            `Great! Walk Left for ${nextNeeded.emoji} ${nextNeeded.shortLabel} (Step ${nextList.length + 1})`,
            'good'
          );
        }
      } else {
        playSound('oops');
        setBowlWobble(true);
        window.setTimeout(() => setBowlWobble(false), 450);
        const needed = ORDER_UP_INGREDIENTS[targetIng];
        showBanner(
          `In order! Grab ${needed.emoji} ${needed.shortLabel} first (Step ${curList.length + 1})!`,
          'oops'
        );
      }
    },
    [playSound, setBowlDishSync, setBowlIngredientsSync, setCarryingSync, showBanner]
  );

  const loadBowlIntoStation = useCallback(
    (stationType: CookingStationType, dishToCook: OrderUpDish) => {
      if (dishToCook.station !== stationType) {
        playSound('oops');
        showBanner(
          `${dishToCook.emoji} ${dishToCook.shortName} cooks at ${dishToCook.stationLabel}!`,
          'oops'
        );
        return;
      }
      if (stationsRef.current[stationType].status !== 'idle') {
        playSound('oops');
        showBanner(`${dishToCook.stationLabel} already has food cooking!`, 'oops');
        return;
      }

      if (stationType === 'oven') {
        ovenDingedRef.current = false;
      }

      setStationsSync((prev) => ({
        ...prev,
        [stationType]: {
          status: 'cooking',
          dish: dishToCook,
          progress: 10,
          stirCount: 0,
          flipped: false,
          perfectBonus: 0,
        },
      }));
      setBowlIngredientsSync([]);
      setCarryingSync(null);

      const usedTicketId = bowlTicketIdRef.current;
      const nextTicket = ticketsRef.current.find(
        (t) => t.state === 'waiting' && t.ticketId !== usedTicketId
      );
      if (nextTicket) {
        setSelectedTicketId(nextTicket.ticketId);
        setBowlDishSync(nextTicket.dish, nextTicket.ticketId);
      }
      playSound('drop');
      showBanner(
        stationType === 'pot'
          ? 'In the Pot! Tap Stir 3 times!'
          : stationType === 'stove'
          ? 'Sizzling! Tap Flip in the star zone!'
          : 'Baking in Brick Oven!',
        'good'
      );
    },
    [playSound, setBowlDishSync, setBowlIngredientsSync, setCarryingSync, setStationsSync, showBanner]
  );

  const deliverDishToTicket = useCallback(
    (
      targetTicket: CustomerOrderTicket,
      carriedDish: OrderUpDish,
      station: CookingStationType,
      bonusPoints: number
    ) => {
      if (targetTicket.state !== 'waiting') return;
      if (targetTicket.dish.id !== carriedDish.id) {
        playSound('oops');
        showBanner(
          `${targetTicket.customer.name} wants ${targetTicket.dish.emoji} ${targetTicket.dish.shortName}!`,
          'oops'
        );
        return;
      }

      const nextStreak = streakRef.current + 1;
      streakRef.current = nextStreak;
      bestStreakRef.current = Math.max(bestStreakRef.current, nextStreak);
      const streakBonus = Math.min(120, (nextStreak - 1) * 25);
      const speedBonus = targetTicket.patience >= 55 ? 40 : 0;
      const roundMultiplierBonus = (roundRef.current - 1) * 35;
      const skilletUpgradeBonus =
        station === 'stove' && hasUpgrade('golden-skillet') ? 35 : 0;
      const baseTotal =
        carriedDish.basePoints +
        bonusPoints +
        streakBonus +
        speedBonus +
        roundMultiplierBonus +
        skilletUpgradeBonus;
      const totalEarned = targetTicket.isVip ? baseTotal * 2 : baseTotal;
      const coinsEarned = targetTicket.isVip ? 50 : 25;
      const quote =
        targetTicket.customer.happyQuotes[
          Math.floor(Math.random() * targetTicket.customer.happyQuotes.length)
        ];

      setStationsSync((prev) => ({
        ...prev,
        [station]: { ...INITIAL_STATIONS[station] },
      }));
      setCarryingSync(null);

      const nextTotalOrders = ordersCompletedRef.current + 1;
      const nextRoundOrders = roundOrdersRef.current + 1;
      const nextScore = scoreRef.current + totalEarned;

      ordersCompletedRef.current = nextTotalOrders;
      roundOrdersRef.current = nextRoundOrders;
      scoreRef.current = nextScore;

      setOrdersCompleted(nextTotalOrders);
      setRoundOrders(nextRoundOrders);
      setScore(nextScore);
      setStreak(nextStreak);
      setBestStreak(bestStreakRef.current);
      awardCoins(coinsEarned);
      if (bonusPoints >= 30 || speedBonus > 0) {
        setPerfectDishes((p) => p + 1);
      }
      if (mode === 'rush') {
        const nextTime = Math.min(160, timeLeftRef.current + 8);
        timeLeftRef.current = nextTime;
        setTimeLeft(nextTime);
      }

      playSound('serve');
      showBanner(
        `${targetTicket.isVip ? '👑 VIP 2× ORDER UP!' : 'ORDER UP!'} +${totalEarned} pts · +${coinsEarned}🪙${mode === 'rush' ? ' · +8s!' : ''}`,
        'perfect'
      );

      setTicketsSync((prev) =>
        prev.map((t) =>
          t.ticketId === targetTicket.ticketId
            ? { ...t, state: 'served', quote }
            : t
        )
      );

      const curRoundCfg = getRoundConfig(roundRef.current);
      if (nextRoundOrders >= curRoundCfg.goalOrders) {
        // Round Cleared! Award clear bonus + time bonus + 100 coins, save progress, & celebrate!
        const roundBonus = curRoundCfg.clearBonusPts;
        const timeBonus = mode === 'rush' ? Math.max(0, Math.round(timeLeftRef.current) * 5) : 0;
        const grandScore = scoreRef.current + roundBonus + timeBonus;
        scoreRef.current = grandScore;
        setScore(grandScore);
        awardCoins(100);
        setLastRoundSummary({
          clearedRound: curRoundCfg.round,
          roundTitle: curRoundCfg.title,
          roundBonus,
          timeBonus,
          servedInRound: nextRoundOrders,
        });
        persistActiveRunScores(true);
        window.setTimeout(() => {
          playSound('finish');
          setCarryingSync(null);
          actionQueueRef.current = [];
          setGameState('ROUND_COMPLETE');
        }, 420);
        return;
      }

      window.setTimeout(() => {
        setTicketsSync((prev) => {
          const existingDishIds = prev
            .filter((x) => x.ticketId !== targetTicket.ticketId)
            .map((x) => x.dish.id);
          const fresh = createTicket(existingDishIds, roundRef.current);
          return prev.map((t) => (t.ticketId === targetTicket.ticketId ? fresh : t));
        });
      }, 850);
    },
    [awardCoins, createTicket, hasUpgrade, mode, persistActiveRunScores, playSound, setCarryingSync, setStationsSync, setTicketsSync, showBanner]
  );

  // Execute action when Chef arrives at a station/bin/customer
  const performStationActionRef = useRef<(action: QueuedWalkAction) => void>(() => {});
  performStationActionRef.current = (action: QueuedWalkAction) => {
    const held = carryingRef.current;

    if (action.type === 'pickIngredient') {
      setCarryingSync({ kind: 'ingredient', ingredientId: action.ingredientId });
      playSound('pickup');
      showBanner(
        `Got ${ORDER_UP_INGREDIENTS[action.ingredientId].emoji}! Guide Chef CENTER to Mixing Bowl!`,
        'good'
      );
      return;
    }

    if (action.type === 'bowl') {
      if (held?.kind === 'ingredient') {
        addIngredientToBowl(held.ingredientId);
      } else if (bowlIngredientsRef.current.length === 3) {
        const dish = bowlDishRef.current;
        setCarryingSync({ kind: 'bowl', dish, ticketId: bowlTicketIdRef.current });
        playSound('pickup');
        showBanner(`Carrying mix! Guide Chef to ${dish.stationLabel}!`, 'good');
      } else {
        const dish = bowlDishRef.current;
        const neededId = dish.ingredients[bowlIngredientsRef.current.length];
        if (neededId) {
          const ing = ORDER_UP_INGREDIENTS[neededId];
          showBanner(`Walk LEFT to grab ${ing.emoji} ${ing.shortLabel} first!`, 'good');
        }
      }
      return;
    }

    if (action.type === 'station') {
      const slot = stationsRef.current[action.station];
      if (held?.kind === 'bowl') {
        loadBowlIntoStation(action.station, held.dish);
        return;
      }
      if (slot.status === 'ready' && slot.dish) {
        setCarryingSync({
          kind: 'dish',
          dish: slot.dish,
          station: action.station,
          bonusPoints: slot.perfectBonus,
        });
        playSound('pickup');
        showBanner(
          `Got ${slot.dish.emoji}! Guide Chef RIGHT to drop off order!`,
          'good'
        );
        return;
      }
      if (slot.status === 'cooking' && slot.dish) {
        if (action.station === 'pot') {
          const nextStir = slot.stirCount + 1;
          const stirStep = hasUpgrade('magic-spoon') ? 42 : 32;
          const nextProg = Math.min(100, slot.progress + stirStep);
          const isNowReady = nextProg >= 100 || nextStir >= 3;
          setStationsSync((prev) => ({
            ...prev,
            pot: {
              ...prev.pot,
              stirCount: nextStir,
              progress: isNowReady ? 100 : nextProg,
              status: isNowReady ? 'ready' : 'cooking',
              perfectBonus: isNowReady ? 30 : 0,
            },
          }));
          playSound(isNowReady ? 'ovenDing' : 'stir');
          if (isNowReady) {
            showBanner(`${slot.dish.shortName} ready! Pick it up & head RIGHT to drop order!`, 'perfect');
          }
        } else if (action.station === 'stove' && !slot.flipped) {
          const minStar = hasUpgrade('golden-skillet') ? 38 : 50;
          const inStarZone = slot.progress >= minStar && slot.progress <= 95;
          const bonus = inStarZone ? 50 : 15;
          setStationsSync((prev) => ({
            ...prev,
            stove: {
              ...prev.stove,
              flipped: true,
              progress: Math.max(prev.stove.progress, 65),
              perfectBonus: bonus,
            },
          }));
          playSound(inStarZone ? 'perfectFlip' : 'flip');
          showBanner(
            inStarZone ? `⭐ PERFECT FLIP! (+${bonus})` : `Flipped! Almost done!`,
            inStarZone ? 'perfect' : 'good'
          );
        }
      }
      return;
    }

    if (action.type === 'customer') {
      const target = ticketsRef.current.find((t) => t.ticketId === action.ticketId);
      if (!target || target.state !== 'waiting') return;
      if (held?.kind === 'dish') {
        deliverDishToTicket(target, held.dish, held.station, held.bonusPoints);
        return;
      }
      // 1-tap friendly assist: if matching dish is ready in kitchen & hands empty, grab & deliver!
      const readySt = (['pot', 'stove', 'oven'] as CookingStationType[]).find(
        (st) => stationsRef.current[st].status === 'ready' && stationsRef.current[st].dish?.id === target.dish.id
      );
      if (!held && readySt) {
        const slot = stationsRef.current[readySt];
        if (slot.dish) {
          deliverDishToTicket(target, slot.dish, readySt, slot.perfectBonus);
          return;
        }
      }
      setSelectedTicketId(target.ticketId);
      if (bowlIngredientsRef.current.length === 0) {
        setBowlDishSync(target.dish, target.ticketId);
      }
    }
  };

  // Auto-interact when dragging finger closely into an expected target zone!
  const checkProximityAutoInteractRef = useRef<(pos: { x: number; y: number }) => void>(() => {});
  checkProximityAutoInteractRef.current = (pos: { x: number; y: number }) => {
    const now = performance.now();
    if (now - proximityCooldownRef.current < 400) return;

    const held = carryingRef.current;
    const curStations = stationsRef.current;
    const curTickets = ticketsRef.current;
    const near = (a: { x: number; y: number }, r = 10) =>
      Math.hypot(pos.x - a.x, pos.y - a.y) < r;

    // 1. Holding an ingredient and walked up to Center Mixing Bowl via finger-glide
    if (held?.kind === 'ingredient' && near(ZONE_ANCHORS.bowl, 17)) {
      proximityCooldownRef.current = now;
      addIngredientToBowl(held.ingredientId);
      return;
    }

    // 2. Holding filled bowl and walked up to matching Pot / Stove / Oven
    if (held?.kind === 'bowl') {
      const st = held.dish.station;
      if (near(ZONE_ANCHORS[st], 11.5) && curStations[st].status === 'idle') {
        proximityCooldownRef.current = now;
        loadBowlIntoStation(st, held.dish);
        return;
      }
    }

    // 3. Hands empty and walked up to a READY station -> auto pick up cooked dish!
    if (!held) {
      for (const st of ['pot', 'stove', 'oven'] as CookingStationType[]) {
        if (curStations[st].status === 'ready' && curStations[st].dish && near(ZONE_ANCHORS[st], 10)) {
          proximityCooldownRef.current = now;
          setCarryingSync({
            kind: 'dish',
            dish: curStations[st].dish!,
            station: st,
            bonusPoints: curStations[st].perfectBonus,
          });
          playSound('pickup');
          showBanner(
            `Got ${curStations[st].dish!.emoji}! Guide Chef RIGHT to drop off order!`,
            'good'
          );
          return;
        }
      }
    }

    // 4. Holding cooked dish and walked right up to matching Customer -> auto deliver!
    if (held?.kind === 'dish') {
      for (let i = 0; i < curTickets.length; i++) {
        const t = curTickets[i];
        const anchor = ZONE_ANCHORS.customerSlots[i];
        if (
          t.state === 'waiting' &&
          t.dish.id === held.dish.id &&
          anchor &&
          near(anchor, 12)
        ) {
          proximityCooldownRef.current = now;
          deliverDishToTicket(t, held.dish, held.station, held.bonusPoints);
          return;
        }
      }
    }

    // 5. Hands empty and walked directly to next needed Ingredient Bin while finger-guiding
    if (!held && isPointerDownRef.current) {
      const curDish = bowlDishRef.current;
      const curList = bowlIngredientsRef.current;
      const nextIng = curList.length < 3 ? curDish.ingredients[curList.length] : null;
      if (nextIng) {
        const idx = INGREDIENT_LIST.findIndex((x) => x.id === nextIng);
        if (idx >= 0 && near(getIngredientAnchor(idx), 8)) {
          proximityCooldownRef.current = now;
          setCarryingSync({ kind: 'ingredient', ingredientId: nextIng });
          playSound('pickup');
          showBanner(
            `Grabbed ${ORDER_UP_INGREDIENTS[nextIng].emoji}! Guide Chef CENTER!`,
            'good'
          );
        }
      }
    }
  };

  // Keyboard WASD / Arrow steering support
  useEffect(() => {
    if (gameState !== 'PLAYING') return;
    const onDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysRef.current.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysRef.current.right = true;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') keysRef.current.up = true;
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') keysRef.current.down = true;
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysRef.current.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysRef.current.right = false;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') keysRef.current.up = false;
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') keysRef.current.down = false;
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, [gameState]);

  // Silky 60fps+ requestAnimationFrame Chef Running + Throttled Cooking & Timer Loop
  useEffect(() => {
    if (gameState !== 'PLAYING') return;
    lastFrameRef.current = performance.now();
    let simAccum = 0;
    let rafId = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameRef.current) / 1000));
      lastFrameRef.current = now;

      // 1. Move Walkable Chef smoothly via direct DOM style updates (zero React re-render stutter)
      const k = keysRef.current;
      const cur = chefPosRef.current;
      let tgt = targetPosRef.current;
      if (k.left || k.right || k.up || k.down) {
        const keySpeed = 68 * dt;
        tgt = {
          x: Math.max(10, Math.min(86, cur.x + ((k.right ? 1 : 0) - (k.left ? 1 : 0)) * keySpeed)),
          y: Math.max(14, Math.min(88, cur.y + ((k.down ? 1 : 0) - (k.up ? 1 : 0)) * keySpeed)),
        };
        targetPosRef.current = tgt;
        actionQueueRef.current = [];
      }

      const dx = tgt.x - cur.x;
      const dy = tgt.y - cur.y;
      const dist = Math.hypot(dx, dy);

      if (dist > 0.75) {
        // Brisk cruise speed across tables <-> kitchen <-> pantry (+38% with Speedy Sneakers)
        const baseCruise = hasUpgrade('speed-sneakers') ? 138 : 100;
        const speed = dist < 8 ? 38 + (dist / 8) * (baseCruise - 38) : baseCruise;
        const step = Math.min(dist, speed * dt);
        const nextPos = {
          x: cur.x + (dx / dist) * step,
          y: cur.y + (dy / dist) * step,
        };
        chefPosRef.current = nextPos;
        if (chefNodeRef.current) {
          chefNodeRef.current.style.left = `${nextPos.x.toFixed(3)}%`;
          chefNodeRef.current.style.top = `${nextPos.y.toFixed(3)}%`;
        }
        if (!chefIsMovingRef.current) {
          chefIsMovingRef.current = true;
          setChefIsMoving(true);
        }
        if (Math.abs(dx) > 0.35) {
          const nextFace: 'left' | 'right' = dx < 0 ? 'left' : 'right';
          if (chefFacingRef.current !== nextFace) {
            chefFacingRef.current = nextFace;
            setChefFacing(nextFace);
          }
        }
        if (actionQueueRef.current.length === 0) {
          checkProximityAutoInteractRef.current(nextPos);
        }
      } else {
        if (chefIsMovingRef.current) {
          chefIsMovingRef.current = false;
          setChefIsMoving(false);
        }
        if (actionQueueRef.current.length > 0) {
          const [completedStep, ...restQueue] = actionQueueRef.current;
          actionQueueRef.current = restQueue;
          performStationActionRef.current(completedStep.action);
          if (restQueue.length > 0) {
            targetPosRef.current = restQueue[0].anchor;
          }
        } else {
          checkProximityAutoInteractRef.current(cur);
        }
      }

      // 2. Throttle HUD timer, cooking progress, & patience bars to ~10Hz so movement never hitches
      simAccum += dt;
      if (simAccum >= 0.1) {
        const stepDt = simAccum;
        simAccum = 0;

        if (
          mode === 'rush' &&
          !shiftEndedRef.current &&
          !showRecipeBook &&
          !showShop &&
          roundOrdersRef.current < getRoundConfig(roundRef.current).goalOrders
        ) {
          const nextTime = Math.max(0, timeLeftRef.current - stepDt);
          timeLeftRef.current = nextTime;
          setTimeLeft(nextTime);
          if (nextTime <= 0) {
            finishShift();
            return;
          }
        }

        setStationsSync((prev) => {
          let changed = false;
          const next = { ...prev };

          if (prev.oven.status === 'cooking') {
            changed = true;
            const ovenRate = hasUpgrade('turbo-oven') ? 38 : 24;
            const nextProg = Math.min(100, prev.oven.progress + stepDt * ovenRate);
            if (nextProg >= 100) {
              next.oven = { ...prev.oven, progress: 100, status: 'ready' };
              if (!ovenDingedRef.current) {
                ovenDingedRef.current = true;
                playSound('ovenDing');
              }
            } else {
              next.oven = { ...prev.oven, progress: nextProg };
            }
          }

          if (prev.stove.status === 'cooking') {
            changed = true;
            const speed = prev.stove.flipped ? 58 : 23;
            const cap = prev.stove.flipped ? 100 : 94;
            const nextProg = Math.min(cap, prev.stove.progress + stepDt * speed);
            if (prev.stove.flipped && nextProg >= 100) {
              next.stove = { ...prev.stove, progress: 100, status: 'ready' };
              playSound('ovenDing');
            } else {
              next.stove = { ...prev.stove, progress: nextProg };
            }
          }

          if (prev.pot.status === 'cooking') {
            changed = true;
            const potRate = hasUpgrade('magic-spoon') ? 17 : 8;
            const nextProg = Math.min(100, prev.pot.progress + stepDt * potRate);
            if (nextProg >= 100) {
              next.pot = { ...prev.pot, progress: 100, status: 'ready' };
              playSound('ovenDing');
            } else {
              next.pot = { ...prev.pot, progress: nextProg };
            }
          }

          return changed ? next : prev;
        });

        if (mode === 'rush' && !showRecipeBook && !showShop) {
          setTicketsSync((prev) => {
            let replaced = false;
            const updated = prev.map((t) => {
              if (t.state !== 'waiting') return t;
              const nextPat = t.patience - (stepDt / t.maxPatienceSec) * 100;
              if (nextPat <= 0) {
                replaced = true;
                return createTicket(prev.map((x) => x.dish.id), roundRef.current);
              }
              return { ...t, patience: nextPat };
            });
            if (replaced) {
              streakRef.current = 0;
              setStreak(0);
            }
            return updated;
          });
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [createTicket, finishShift, gameState, hasUpgrade, mode, playSound, setStationsSync, setTicketsSync, showRecipeBook, showShop]);

  // Clear floating banner automatically
  useEffect(() => {
    if (!feedback) return;
    const t = window.setTimeout(() => setFeedback(null), 2600);
    return () => window.clearTimeout(t);
  }, [feedback]);

  // Guide Chef to walk to a tapped anchor & execute action on arrival (queues multi-step taps!)
  const walkToAndExecute = (anchor: { x: number; y: number }, action: QueuedWalkAction) => {
    if (gameState !== 'PLAYING') return;
    if (Date.now() < suppressClickUntilRef.current) return;

    const curQueue = actionQueueRef.current;
    const pendingFirst = curQueue[0]?.action;

    // Preserve in-progress pickup/prep when child rapidly taps Step 1 -> Step 2 (e.g. Tomato -> Mixing Bowl)
    const shouldChainAfterFirst =
      curQueue.length === 1 &&
      ((pendingFirst?.type === 'pickIngredient' && action.type === 'bowl') ||
        (pendingFirst?.type === 'bowl' && action.type === 'station') ||
        (pendingFirst?.type === 'station' && action.type === 'customer'));

    if (shouldChainAfterFirst) {
      actionQueueRef.current = [...curQueue, { anchor, action }];
    } else {
      actionQueueRef.current = [{ anchor, action }];
      targetPosRef.current = anchor;
    }

    setFingerRing({ x: anchor.x, y: anchor.y, active: true });
    window.setTimeout(() => setFingerRing((r) => ({ ...r, active: false })), 350);
  };

  // Finger / Pointer Steering directly across Kitchen Floor
  const updateFingerSteer = (clientX: number, clientY: number) => {
    const el = kitchenArenaRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const rx = Math.max(8, Math.min(92, ((clientX - rect.left) / rect.width) * 100));
    const ry = Math.max(12, Math.min(88, ((clientY - rect.top) / rect.height) * 100));
    targetPosRef.current = { x: rx, y: ry };
    actionQueueRef.current = [];
    setFingerRing({ x: rx, y: ry, active: true });
  };

  const handleClearBowl = () => {
    setBowlIngredientsSync([]);
    if (carryingRef.current?.kind === 'bowl') {
      setCarryingSync(null);
    }
    if (activeTicket) {
      setBowlDishSync(activeTicket.dish, activeTicket.ticketId);
    }
    playSound('pickup');
  };

  const getChefRank = (count: number) => {
    if (count >= 12) return { title: 'Grand Order Up Legend', emoji: '👑' };
    if (count >= 8) return { title: 'Master Café Head Chef', emoji: '🌟' };
    if (count >= 5) return { title: 'Sizzling Star Cook', emoji: '🍳' };
    if (count >= 2) return { title: 'Happy Kitchen Helper', emoji: '🧁' };
    return { title: 'Junior Farm Apprentice', emoji: '🌱' };
  };

  const bestSavedScore = scores.reduce((max, s) => Math.max(max, s.score), 0);

  // =========================================================================
  // 1. TITLE MENU
  // =========================================================================
  if (gameState === 'TITLE_MENU') {
    return (
      <div className="max-w-6xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-5">
        <section
          className={`relative overflow-hidden rounded-3xl border-2 shadow-md ${
            isHolidayTheme
              ? 'bg-gradient-to-br from-[#fffaf1] via-[#fef7e6] to-[#f4fbf6] border-amber-400/80'
              : 'bg-gradient-to-br from-[#fffaf1] via-[#fff2f7] to-[#fef3c7] border-amber-400/80'
          }`}
        >
          <div className="flex flex-col">
            {/* Hero Art */}
            <div className="relative h-[220px] sm:h-[290px] bg-amber-100">
              {heroLoaded ? (
                <img
                  src={orderUpHeroImg}
                  alt="Farmer's Kitchen and K. K.'s Café Order Up Kitchen"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroLoaded(false)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-gradient-to-br from-amber-100 to-orange-100 text-amber-950">
                  <ChefHat className="w-16 h-16 text-amber-700 mb-2" />
                  <span className="font-display font-bold text-xl">
                    Farmer&apos;s Kitchen &amp; K. K.&apos;s Café
                  </span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
            </div>

            {/* Mode Selection + Recipe Book & Kitchen Upgrades Shop Bar */}
            <div className="p-4 sm:p-5 flex flex-col gap-3">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full sm:w-auto flex-1 max-w-2xl">
                  <button
                    type="button"
                    onClick={() => startNewShift('rush')}
                    className="flex flex-col items-center justify-center gap-0.5 px-5 py-3 rounded-2xl bg-gradient-to-r from-[#ea580c] via-[#e11d48] to-[#db2777] hover:brightness-105 active:scale-98 text-white shadow-md transition-all cursor-pointer"
                  >
                    <span className="flex items-center gap-2 font-black text-base whitespace-nowrap">
                      <Clock className="w-5 h-5 shrink-0" />
                      <span>Challenge Rounds (2:00)</span>
                    </span>
                    <span className="text-[11px] font-bold text-amber-100">
                      VIP 2× Guests · Round Goals &amp; Big Bonuses
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => startNewShift('cozy')}
                    className="flex flex-col items-center justify-center gap-0.5 px-5 py-3 rounded-2xl bg-emerald-700 hover:bg-emerald-800 active:scale-98 text-white shadow-md transition-all cursor-pointer"
                  >
                    <span className="flex items-center gap-2 font-black text-base whitespace-nowrap">
                      <ChefHat className="w-5 h-5 shrink-0" />
                      <span>Cozy Round Play</span>
                    </span>
                    <span className="text-[11px] font-bold text-emerald-100">
                      No Clock · Play Rounds at Your Own Pace
                    </span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowRecipeBook(true)}
                    className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-[#4a2617] font-black text-xs sm:text-sm cursor-pointer shadow-2xs whitespace-nowrap"
                  >
                    <BookOpen className="w-4 h-4 text-amber-700" />
                    <span>Recipe Menu ({ORDER_UP_DISHES.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowShop(true)}
                    className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-purple-100 hover:bg-purple-200 border border-purple-300 text-purple-950 font-black text-xs sm:text-sm cursor-pointer shadow-2xs whitespace-nowrap tabular-nums"
                  >
                    <ShoppingBag className="w-4 h-4 text-purple-700" />
                    <span>Upgrades ({shopProgress.coins} 🪙)</span>
                  </button>
                  {bestSavedScore > 0 && (
                    <p className="text-xs sm:text-sm font-bold text-amber-900 flex items-center gap-1.5 tabular-nums pl-1">
                      <Trophy className="w-4 h-4 text-amber-600" />
                      <span>{bestSavedScore.toLocaleString()} pts</span>
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* RECIPE BOOK & UPGRADES MODALS ON TITLE MENU */}
        {showRecipeBook && (
          <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
            <div className="w-full max-w-4xl max-h-[88vh] rounded-3xl bg-[#fffaf2] border-2 border-amber-400 shadow-2xl flex flex-col overflow-hidden">
              <div className="px-5 py-3.5 bg-gradient-to-r from-[#592913] via-[#8c2351] to-[#c2410c] text-white flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-amber-300" />
                  <h2 className="text-lg sm:text-xl font-black font-display">
                    K. K.&apos;s Café Recipe Menu Book ({ORDER_UP_DISHES.length} Treats!)
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowRecipeBook(false)}
                  aria-label="Close Recipe Menu"
                  className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-4 sm:p-5 overflow-y-auto space-y-5">
                {(
                  [
                    { station: 'pot', title: '🍲 Simmer Pot — Hot Chocolate, Cider & Soups' },
                    { station: 'stove', title: '🍳 Sizzling Stove — Donuts, Waffles & Pancakes' },
                    { station: 'oven', title: '🥐 Brick Oven — Cakes, Cupcakes, Cookies & Pies' },
                  ] as const
                ).map((group) => (
                  <div key={group.station} className="space-y-2.5">
                    <h3 className="text-sm sm:text-base font-black text-[#5c2c18]">
                      {group.title}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                      {ORDER_UP_DISHES.filter((d) => d.station === group.station).map((dish) => (
                        <div
                          key={dish.id}
                          className="rounded-2xl bg-white border border-amber-200 p-3 flex flex-col gap-2 shadow-2xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="flex items-center gap-1.5 font-black text-sm text-[#3b2014] truncate">
                              <span className="text-xl">{dish.emoji}</span>
                              <span className="truncate">{dish.name}</span>
                            </span>
                            <span className="text-[11px] font-black text-rose-700 tabular-nums shrink-0">
                              {dish.basePoints} pts
                            </span>
                          </div>
                          <div className="flex items-center gap-1 flex-wrap">
                            {dish.ingredients.map((ingId, idx) => {
                              const ing = ORDER_UP_INGREDIENTS[ingId];
                              return (
                                <React.Fragment key={`${dish.id}-${ingId}-${idx}`}>
                                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-lg bg-amber-50 border border-amber-200 text-[11px] font-bold text-[#4a2617]">
                                    <span>{idx + 1}.</span>
                                    <span>{ing.emoji}</span>
                                    <span>{ing.shortLabel}</span>
                                  </span>
                                  {idx < 2 && <ArrowRight className="w-3 h-3 text-amber-500 shrink-0" />}
                                </React.Fragment>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {showShop && (
          <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
            <div className="w-full max-w-2xl max-h-[88vh] rounded-3xl bg-[#fffaf2] border-2 border-purple-400 shadow-2xl flex flex-col overflow-hidden">
              <div className="px-5 py-3.5 bg-gradient-to-r from-[#5b21b6] via-[#9333ea] to-[#db2777] text-white flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-amber-300" />
                  <h2 className="text-lg sm:text-xl font-black font-display">
                    Kitchen Upgrades Shop
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-amber-300 text-[#3b2014] text-xs font-black tabular-nums">
                    <Coins className="w-3.5 h-3.5" />
                    <span>{shopProgress.coins} Coins</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowShop(false)}
                    aria-label="Close Kitchen Upgrades Shop"
                    className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <div className="p-4 sm:p-5 overflow-y-auto space-y-3">
                <p className="text-xs font-bold text-[#6e4228]">
                  Earn Kitchen Coins every time you serve a guest (+25 🪙 normal, +50 🪙 VIP, +100 🪙 per round!).
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {ORDER_UP_UPGRADES.map((up) => {
                    const owned = shopProgress.unlockedUpgrades.includes(up.id);
                    const canAfford = shopProgress.coins >= up.cost;
                    return (
                      <div
                        key={up.id}
                        className={`rounded-2xl border-2 p-3.5 flex flex-col justify-between gap-3 ${
                          owned
                            ? 'bg-emerald-50 border-emerald-400'
                            : 'bg-white border-purple-200'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-2xl">{up.emoji}</span>
                            <h3 className="font-black text-sm text-[#3b2014]">{up.name}</h3>
                          </div>
                          <p className="text-xs text-[#6e4228] font-medium">{up.perk}</p>
                        </div>
                        {owned ? (
                          <div className="w-full py-2 rounded-xl bg-emerald-600 text-white text-xs font-black text-center flex items-center justify-center gap-1">
                            <Check className="w-4 h-4 stroke-[3]" />
                            <span>Active in Kitchen!</span>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={!canAfford}
                            onClick={() => {
                              if (!canAfford) return;
                              const next: OrderUpShopProgress = {
                                coins: shopProgress.coins - up.cost,
                                unlockedUpgrades: [...shopProgress.unlockedUpgrades, up.id],
                              };
                              shopRef.current = next;
                              setShopProgress(next);
                              saveOrderUpShopProgress(next);
                              playSound('serve');
                            }}
                            className={`w-full py-2 rounded-xl text-xs font-black transition-all ${
                              canAfford
                                ? 'bg-gradient-to-r from-[#7c3aed] to-[#db2777] hover:brightness-105 text-white cursor-pointer shadow-xs'
                                : 'bg-stone-200 text-stone-500 cursor-not-allowed'
                            }`}
                          >
                            {canAfford ? `Unlock for ${up.cost} 🪙` : `Need ${up.cost} 🪙`}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {scores.length > 0 && (
          <section className="rounded-3xl bg-white border border-amber-200 p-4 sm:p-5 shadow-xs">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="text-base sm:text-lg font-black font-display text-[#3b2014] flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-500" />
                <span>Order Up! Kitchen Champions</span>
              </h2>
              <span className="text-xs font-semibold text-[#6e4228]">
                High Scores &amp; Rounds Reached
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {scores.slice(0, 6).map((entry, idx) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-amber-100 bg-amber-50/50 px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-sm font-black text-amber-800 w-5 tabular-nums">
                      #{idx + 1}
                    </span>
                    <span className="text-xl shrink-0">{entry.avatar}</span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#3b2014] truncate">
                        {entry.bakerName}
                      </p>
                      <p className="text-[11px] text-[#6e4228]">
                        {entry.roundReached ? `Round ${entry.roundReached} · ` : ''}
                        {entry.mode === 'rush' ? 'Challenge' : 'Cozy'} · {entry.date}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0 tabular-nums">
                    <p className="text-sm font-black text-rose-700">
                      {entry.score.toLocaleString()} pts
                    </p>
                    <p className="text-[11px] font-bold text-amber-800">
                      {entry.ordersCompleted} Orders
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  // =========================================================================
  // 2. ACTIVE WALK-AROUND 3-ZONE KITCHEN ARENA
  // =========================================================================
  const rankInfo = getChefRank(ordersCompleted);
  const currentRoundCfg = getRoundConfig(round);
  const nextRoundCfg = getRoundConfig(round + 1);
  const carriedEmoji =
    carrying?.kind === 'ingredient'
      ? ORDER_UP_INGREDIENTS[carrying.ingredientId].emoji
      : carrying?.kind === 'bowl'
      ? '🥣'
      : carrying?.kind === 'dish'
      ? carrying.dish.emoji
      : null;

  return (
    <div className="max-w-7xl mx-auto px-2 sm:px-4 py-2.5 space-y-2.5 select-none">
      {/* SLIM TOP KITCHEN HUD BAR */}
      <div className="rounded-2xl bg-gradient-to-r from-[#592913] via-[#8c2351] to-[#c2410c] text-white px-3 sm:px-4 py-2 shadow-sm flex flex-wrap items-center justify-between gap-2 border border-amber-300/40">
        <div className="flex items-center gap-2">
          <span className="text-lg sm:text-xl">🍳</span>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-base font-black font-display leading-none">
                Order Up! Kitchen
              </h1>
              <span className="px-2 py-0.5 rounded-lg bg-amber-300 text-[#3b2014] text-[11px] font-black leading-none">
                Round {round}
              </span>
            </div>
            <p className="text-[11px] text-amber-100/90 font-semibold hidden md:flex items-center gap-1 mt-0.5">
              <Hand className="w-3 h-3" />
              <span>{currentRoundCfg.title} · Serve {currentRoundCfg.goalOrders} orders to advance!</span>
            </p>
          </div>
        </div>

        {/* Live Tabular Game Meters */}
        <div className="flex items-center gap-2 sm:gap-3 tabular-nums">
          <div className="flex items-center gap-1.5 bg-black/25 px-2.5 py-1 rounded-xl">
            <Check className="w-4 h-4 text-emerald-300 stroke-[3]" />
            <span className="text-xs sm:text-sm font-black">
              {roundOrders}/{currentRoundCfg.goalOrders}{' '}
              <span className="font-semibold text-amber-100">Round</span>
            </span>
          </div>

          <div className="flex items-center gap-1 bg-black/25 px-2.5 py-1 rounded-xl">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span className="text-xs sm:text-sm font-black">{score.toLocaleString()} pts</span>
          </div>

          {streak >= 2 && (
            <div className="hidden sm:flex items-center gap-1 bg-amber-400 text-[#3b2014] px-2.5 py-1 rounded-xl text-xs font-black">
              <Flame className="w-3.5 h-3.5 text-rose-600" />
              <span>{streak}x</span>
            </div>
          )}

          {mode === 'rush' ? (
            <div
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl font-black text-xs sm:text-sm ${
                timeLeft <= 12
                  ? 'bg-rose-600 text-white animate-pulse'
                  : timeLeft <= 25
                  ? 'bg-amber-300 text-[#3b2014]'
                  : 'bg-white text-[#3b2014]'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>{formatClock(timeLeft)}</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={finishShift}
              className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-300 hover:bg-amber-200 text-[#3b2014] text-xs font-black cursor-pointer whitespace-nowrap"
            >
              <Flag className="w-3.5 h-3.5" />
              <span>Finish &amp; Save</span>
            </button>
          )}
        </div>

        {/* Utility Buttons */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowRecipeBook(true)}
            title="Open Recipe Menu Book"
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Menu</span>
          </button>

          <button
            type="button"
            onClick={() => setHintsEnabled((h) => !h)}
            title={hintsEnabled ? 'Guide Glow: ON' : 'Guide Glow: OFF'}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              hintsEnabled
                ? 'bg-amber-300 text-[#3b2014]'
                : 'bg-white/15 hover:bg-white/25 text-white'
            }`}
          >
            <Lightbulb className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">{hintsEnabled ? 'Guide On' : 'Guide Off'}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsMuted((m) => !m)}
            aria-label={isMuted ? 'Unmute kitchen sounds' : 'Mute kitchen sounds'}
            className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white cursor-pointer"
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setGameState(gameState === 'PAUSED' ? 'PLAYING' : 'PAUSED')}
            aria-label="Pause game"
            className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white cursor-pointer"
          >
            {gameState === 'PAUSED' ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* FLOATING CHEF HANDS / LIVE FEEDBACK STRIP */}
      <div className="rounded-2xl bg-white border-2 border-[#dfc0a5] px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 font-bold text-[#3b2014]">
          <span className="text-base">{carriedEmoji || '👨‍🍳'}</span>
          <span>
            {carrying
              ? carrying.kind === 'ingredient'
                ? `Holding ${ORDER_UP_INGREDIENTS[carrying.ingredientId].name} → Guide Chef CENTER to Mixing Bowl!`
                : carrying.kind === 'bowl'
                ? `Holding ${carrying.dish.shortName} Mix → Guide Chef to ${carrying.dish.stationLabel}!`
                : `Holding Hot ${carrying.dish.name} → Guide Chef RIGHT to drop at customer!`
              : expectedNextIngredient
              ? `Active Order: ${currentBowlDish.emoji} ${currentBowlDish.shortName} — Guide Chef LEFT to grab ${ORDER_UP_INGREDIENTS[expectedNextIngredient].emoji} ${ORDER_UP_INGREDIENTS[expectedNextIngredient].shortLabel}!`
              : 'Guide Chef with your finger across the kitchen!'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {feedback && (
            <span
              className={`px-2.5 py-0.5 rounded-lg text-xs font-black ${
                feedback.tone === 'perfect'
                  ? 'bg-emerald-600 text-white'
                  : feedback.tone === 'oops'
                  ? 'bg-rose-600 text-white'
                  : 'bg-amber-200 text-[#3b2014]'
              }`}
            >
              {feedback.text}
            </span>
          )}
          {carrying && (
            <button
              type="button"
              onClick={() => setCarryingSync(null)}
              className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-300 font-extrabold cursor-pointer"
            >
              Put Down
            </button>
          )}
        </div>
      </div>

      {/* ===================================================================== */}
      {/* WALKABLE 3-ZONE KITCHEN ROOM (LEFT · CENTER · RIGHT)                  */}
      {/* Finger-drag anywhere inside OR tap any station/ingredient/customer!   */}
      {/* ===================================================================== */}
      <div className="overflow-x-auto pb-1">
        <div
          ref={kitchenArenaRef}
          onPointerDown={(e) => {
            if (gameState !== 'PLAYING') return;
            // Only steer freely if pressing directly on floor/empty background (buttons/stations start pointer drag on touch or handle click!)
            if ((e.target as HTMLElement).closest('button, [data-station-interactive="true"]')) {
              return;
            }
            isPointerDownRef.current = true;
            updateFingerSteer(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (gameState !== 'PLAYING') return;
            const pDrag = pointerDragRef.current;
            if (pDrag) {
              const moved = Math.hypot(e.clientX - pDrag.startX, e.clientY - pDrag.startY);
              if (!pDrag.active && moved > 9) {
                pDrag.active = true;
                isPointerDownRef.current = true;
                suppressClickUntilRef.current = Date.now() + 300;
                if (pDrag.payload.kind === 'ingredient') {
                  setCarryingSync({ kind: 'ingredient', ingredientId: pDrag.payload.ingredientId });
                  playSound('pickup');
                } else if (pDrag.payload.kind === 'bowl') {
                  setCarryingSync({
                    kind: 'bowl',
                    dish: bowlDishRef.current,
                    ticketId: bowlTicketIdRef.current,
                  });
                } else if (pDrag.payload.kind === 'dish') {
                  const slot = stationsRef.current[pDrag.payload.station];
                  if (slot?.dish) {
                    setCarryingSync({
                      kind: 'dish',
                      dish: slot.dish,
                      station: pDrag.payload.station,
                      bonusPoints: slot.perfectBonus,
                    });
                  }
                }
              }
              if (pDrag.active) {
                updateFingerSteer(e.clientX, e.clientY);
                const el = kitchenArenaRef.current;
                if (el) {
                  const rect = el.getBoundingClientRect();
                  const badgeInfo =
                    pDrag.payload.kind === 'ingredient'
                      ? {
                          emoji: ORDER_UP_INGREDIENTS[pDrag.payload.ingredientId].emoji,
                          label: ORDER_UP_INGREDIENTS[pDrag.payload.ingredientId].shortLabel,
                        }
                      : pDrag.payload.kind === 'bowl'
                      ? { emoji: '🥣', label: bowlDishRef.current.shortName }
                      : {
                          emoji: stationsRef.current[pDrag.payload.station]?.dish?.emoji || '🍽️',
                          label: stationsRef.current[pDrag.payload.station]?.dish?.shortName || 'Order',
                        };
                  setPointerDragBadge({
                    ...badgeInfo,
                    x: e.clientX - rect.left,
                    y: e.clientY - rect.top,
                  });
                }
              }
              return;
            }
            if (!isPointerDownRef.current) return;
            updateFingerSteer(e.clientX, e.clientY);
          }}
          onPointerUp={(e) => {
            const pDrag = pointerDragRef.current;
            pointerDragRef.current = null;
            setPointerDragBadge(null);

            if (pDrag?.active && gameState === 'PLAYING') {
              suppressClickUntilRef.current = Date.now() + 250;
              const els = document.elementsFromPoint(e.clientX, e.clientY);
              const bowlDropEl = els.find((el) => el.getAttribute('data-drop-bowl') === 'true');
              const stationDropEl = els.find((el) => el.getAttribute('data-drop-station'));
              const customerDropEl = els.find((el) => el.getAttribute('data-drop-ticket'));

              if (pDrag.payload.kind === 'ingredient' && bowlDropEl) {
                targetPosRef.current = ZONE_ANCHORS.bowl;
                actionQueueRef.current = [];
                addIngredientToBowl(pDrag.payload.ingredientId);
              } else if (pDrag.payload.kind === 'bowl' && stationDropEl) {
                const st = stationDropEl.getAttribute('data-drop-station') as CookingStationType;
                if (st) {
                  targetPosRef.current = ZONE_ANCHORS[st];
                  actionQueueRef.current = [];
                  loadBowlIntoStation(st, bowlDishRef.current);
                }
              } else if (pDrag.payload.kind === 'dish' && customerDropEl) {
                const ticketId = customerDropEl.getAttribute('data-drop-ticket');
                const tkt = ticketsRef.current.find((t) => t.ticketId === ticketId);
                const slot = stationsRef.current[pDrag.payload.station];
                if (tkt && slot?.dish) {
                  actionQueueRef.current = [];
                  deliverDishToTicket(tkt, slot.dish, pDrag.payload.station, slot.perfectBonus);
                }
              }
            }

            isPointerDownRef.current = false;
            setFingerRing((r) => ({ ...r, active: false }));
          }}
          onPointerCancel={() => {
            pointerDragRef.current = null;
            setPointerDragBadge(null);
            isPointerDownRef.current = false;
            setFingerRing((r) => ({ ...r, active: false }));
          }}
          className="relative min-w-[820px] rounded-3xl border-4 border-[#9c6631] shadow-md overflow-hidden touch-none"
          style={{
            backgroundColor: '#fcf3e3',
            backgroundImage:
              'linear-gradient(90deg, rgba(217, 179, 130, 0.14) 50%, transparent 50%), linear-gradient(rgba(217, 179, 130, 0.14) 50%, transparent 50%)',
            backgroundSize: '44px 44px',
          }}
        >
          {/* 3-COLUMN SPATIAL FLOOR GRID */}
          <div className="grid grid-cols-12 min-h-[500px]">
            {/* --------------------------------------------------------------- */}
            {/* LEFT SIDE (COLS 1-3): GRAB INGREDIENTS PANTRY & FRIDGE WALL     */}
            {/* --------------------------------------------------------------- */}
            <div className="col-span-3 bg-[#f7e7ce]/92 border-r-4 border-[#b98349] p-2.5 flex flex-col justify-between gap-2">
              <div className="text-center pb-1 border-b border-[#d9b282]">
                <p className="text-xs font-black uppercase tracking-wider text-[#5c2c18]">
                  1. Pantry Shelf
                </p>
                <p className="text-[11px] font-bold text-[#7c4d2b]">
                  Tap or Drag Ingredient to Bowl!
                </p>
              </div>

              <div className="grid grid-cols-2 gap-1.5 flex-1 content-start">
                {INGREDIENT_LIST.map((ing, idx) => {
                  const isCarried =
                    carrying?.kind === 'ingredient' && carrying.ingredientId === ing.id;
                  const isNextNeeded = hintsEnabled && expectedNextIngredient === ing.id;
                  return (
                    <button
                      key={ing.id}
                      type="button"
                      draggable
                      onPointerDown={(e) => {
                        if (gameState !== 'PLAYING' || e.pointerType === 'mouse') return;
                        pointerDragRef.current = {
                          payload: { kind: 'ingredient', ingredientId: ing.id },
                          startX: e.clientX,
                          startY: e.clientY,
                          active: false,
                        };
                      }}
                      onDragStart={(e) => {
                        dragPayloadRef.current = { kind: 'ingredient', ingredientId: ing.id };
                        e.dataTransfer.effectAllowed = 'move';
                        e.dataTransfer.setData(
                          'text/plain',
                          JSON.stringify({ kind: 'ingredient', ingredientId: ing.id })
                        );
                        setCarryingSync({ kind: 'ingredient', ingredientId: ing.id });
                        playSound('pickup');
                      }}
                      onDragEnd={() => {
                        dragPayloadRef.current = null;
                      }}
                      onClick={() =>
                        walkToAndExecute(getIngredientAnchor(idx), {
                          type: 'pickIngredient',
                          ingredientId: ing.id,
                        })
                      }
                      className={`min-h-[58px] rounded-2xl border-2 px-1.5 py-1 flex flex-col items-center justify-center gap-0.5 transition-all cursor-grab active:cursor-grabbing active:scale-95 ${
                        isCarried
                          ? 'bg-amber-300 border-amber-600 ring-3 ring-amber-200 shadow-md'
                          : isNextNeeded
                          ? `${ing.cardBg} border-amber-500 ring-3 ring-amber-300 shadow-sm animate-pulse`
                          : `${ing.cardBg} ${ing.cardBorder}`
                      }`}
                    >
                      <span className="text-2xl leading-none">{ing.emoji}</span>
                      <span className="text-[11px] font-extrabold text-[#3b2014] whitespace-nowrap">
                        {ing.shortLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* --------------------------------------------------------------- */}
            {/* CENTER ISLAND (COLS 4-8): PREPARE MIXING BOWL & COOK STATIONS   */}
            {/* --------------------------------------------------------------- */}
            <div className="col-span-5 p-3 flex flex-col justify-between gap-3 relative">
              {/* Top of Center: PREP MIXING BOWL (Entire area accepts dropped ingredients!) */}
              <div
                data-drop-bowl="true"
                onDragEnter={(e) => e.preventDefault()}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = 'move';
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  targetPosRef.current = ZONE_ANCHORS.bowl;
                  actionQueueRef.current = [];
                  try {
                    const raw = e.dataTransfer.getData('text/plain');
                    if (raw) {
                      const parsed = JSON.parse(raw);
                      if (parsed?.kind === 'ingredient' && parsed.ingredientId) {
                        dragPayloadRef.current = null;
                        addIngredientToBowl(parsed.ingredientId as IngredientId);
                        return;
                      }
                    }
                  } catch {
                    // fallback to dragPayloadRef / carryingRef
                  }
                  const activeDrag = dragPayloadRef.current;
                  dragPayloadRef.current = null;
                  if (activeDrag?.kind === 'ingredient') {
                    addIngredientToBowl(activeDrag.ingredientId);
                    return;
                  }
                  if (carryingRef.current?.kind === 'ingredient') {
                    addIngredientToBowl(carryingRef.current.ingredientId);
                  }
                }}
                className="space-y-1 rounded-2xl p-1"
              >
                <p className="text-center text-xs font-black uppercase tracking-wider text-[#5c2c18]">
                  2. Center Kitchen — Prepare &amp; Cook
                </p>
                <div
                  data-station-interactive="true"
                  data-drop-bowl="true"
                  draggable={bowlIsComplete}
                  onPointerDown={(e) => {
                    if (gameState !== 'PLAYING' || e.pointerType === 'mouse' || !bowlIsComplete) {
                      return;
                    }
                    pointerDragRef.current = {
                      payload: { kind: 'bowl' },
                      startX: e.clientX,
                      startY: e.clientY,
                      active: false,
                    };
                  }}
                  onDragStart={(e) => {
                    if (!bowlIsComplete) return;
                    dragPayloadRef.current = { kind: 'bowl' };
                    e.dataTransfer.effectAllowed = 'move';
                    e.dataTransfer.setData('text/plain', JSON.stringify({ kind: 'bowl' }));
                    setCarryingSync({ kind: 'bowl', dish: currentBowlDish, ticketId: bowlTicketId });
                  }}
                  onDragEnd={() => {
                    dragPayloadRef.current = null;
                  }}
                  onClick={() => walkToAndExecute(ZONE_ANCHORS.bowl, { type: 'bowl' })}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      walkToAndExecute(ZONE_ANCHORS.bowl, { type: 'bowl' });
                    }
                  }}
                  className={`mx-auto max-w-[300px] rounded-3xl border-2 p-2.5 flex flex-col items-center text-center transition-all cursor-pointer shadow-sm ${
                    bowlWobble ? 'animate-bounce border-rose-500 bg-rose-50' : ''
                  } ${
                    carrying?.kind === 'bowl'
                      ? 'bg-amber-100 border-amber-500 ring-4 ring-amber-300'
                      : bowlIsComplete
                      ? 'bg-gradient-to-b from-amber-50 to-yellow-100 border-amber-500 ring-4 ring-amber-300/80'
                      : carrying?.kind === 'ingredient'
                      ? 'bg-sky-50 border-sky-500 ring-4 ring-sky-300 animate-pulse'
                      : 'bg-white/95 border-[#d3ad83] hover:border-sky-400'
                  }`}
                >
                  <div className="w-full flex items-center justify-between px-1">
                    <span className="text-[11px] font-black uppercase text-sky-900">
                      🥣 Mixing Bowl ({bowlIngredients.length}/3)
                    </span>
                    {bowlIngredients.length > 0 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleClearBowl();
                        }}
                        title="Clear Mixing Bowl"
                        className="p-1 rounded-lg text-stone-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <PrepMixingBowlSprite
                    ingredients={bowlIngredients}
                    isReadyToCook={bowlIsComplete}
                    isHoldingBowl={carrying?.kind === 'bowl'}
                    accentHex={currentBowlDish.accentHex}
                  />

                  <div
                    className={`w-full py-1 px-2 rounded-xl text-[11px] font-black ${
                      bowlIsComplete
                        ? 'bg-amber-500 text-white'
                        : carrying?.kind === 'ingredient'
                        ? 'bg-sky-600 text-white'
                        : 'bg-sky-100 text-sky-900'
                    }`}
                  >
                    {bowlIsComplete
                      ? `Ready! Walk to ${currentBowlDish.stationLabel}`
                      : carrying?.kind === 'ingredient'
                      ? `Drop ${ORDER_UP_INGREDIENTS[carrying.ingredientId].shortLabel} Here!`
                      : `${currentBowlDish.emoji} ${currentBowlDish.shortName}`}
                  </div>
                </div>
              </div>

              {/* Walkable Open Kitchen Floor Space Marker */}
              <div className="flex items-center justify-center pointer-events-none">
                <span className="px-3 py-1 rounded-full bg-white/75 border border-amber-300/70 text-[11px] font-bold text-[#7c4d2b]">
                  👆 Slide finger on the floor to walk your Chef anywhere!
                </span>
              </div>

              {/* Bottom of Center: POT · STOVE · OVEN */}
              <div className="grid grid-cols-3 gap-2">
                {/* SIMMER POT */}
                {(() => {
                  const pot = stations.pot;
                  const isTarget =
                    (carrying?.kind === 'bowl' && carrying.dish.station === 'pot') ||
                    (hintsEnabled && bowlIsComplete && currentBowlDish.station === 'pot');
                  return (
                    <div
                      data-station-interactive="true"
                      data-drop-station="pot"
                      draggable={pot.status === 'ready'}
                      onPointerDown={(e) => {
                        if (gameState !== 'PLAYING' || e.pointerType === 'mouse' || pot.status !== 'ready') {
                          return;
                        }
                        pointerDragRef.current = {
                          payload: { kind: 'dish', station: 'pot' },
                          startX: e.clientX,
                          startY: e.clientY,
                          active: false,
                        };
                      }}
                      onDragStart={(e) => {
                        if (pot.status !== 'ready' || !pot.dish) return;
                        dragPayloadRef.current = { kind: 'dish', station: 'pot' };
                        e.dataTransfer.effectAllowed = 'move';
                        e.dataTransfer.setData(
                          'text/plain',
                          JSON.stringify({ kind: 'dish', station: 'pot' })
                        );
                        setCarryingSync({
                          kind: 'dish',
                          dish: pot.dish,
                          station: 'pot',
                          bonusPoints: pot.perfectBonus,
                        });
                      }}
                      onDragEnd={() => {
                        dragPayloadRef.current = null;
                      }}
                      onDragEnter={(e) => e.preventDefault()}
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.dataTransfer.dropEffect = 'move';
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        targetPosRef.current = ZONE_ANCHORS.pot;
                        actionQueueRef.current = [];
                        dragPayloadRef.current = null;
                        if (bowlIngredientsRef.current.length === 3) {
                          loadBowlIntoStation('pot', bowlDishRef.current);
                        } else if (carryingRef.current?.kind === 'bowl') {
                          loadBowlIntoStation('pot', carryingRef.current.dish);
                        }
                      }}
                      onClick={() =>
                        walkToAndExecute(ZONE_ANCHORS.pot, { type: 'station', station: 'pot' })
                      }
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          walkToAndExecute(ZONE_ANCHORS.pot, { type: 'station', station: 'pot' });
                        }
                      }}
                      className={`rounded-2xl border-2 p-2 flex flex-col items-center justify-between text-center cursor-pointer transition-all min-h-[168px] ${
                        pot.status === 'ready'
                          ? 'bg-emerald-50 border-emerald-500 ring-3 ring-emerald-300 shadow-md'
                          : isTarget && pot.status === 'idle'
                          ? 'bg-orange-50 border-orange-500 ring-3 ring-amber-300 animate-pulse'
                          : pot.status === 'cooking'
                          ? 'bg-orange-50/90 border-orange-400'
                          : 'bg-white/95 border-[#d3ad83] hover:border-orange-400'
                      }`}
                    >
                      <span className="text-[11px] font-black text-orange-950">🍲 Pot</span>
                      <div className="scale-75 -my-4">
                        <SimmerPotSprite
                          status={pot.status}
                          brothColor={pot.dish?.accentHex || '#ef4444'}
                          stirCount={pot.stirCount}
                        />
                      </div>
                      <div className="w-full space-y-1">
                        {pot.status !== 'idle' && (
                          <div className="w-full h-2 rounded-full bg-orange-100 overflow-hidden">
                            <div
                              className={`h-full ${
                                pot.status === 'ready' ? 'bg-emerald-500' : 'bg-orange-500'
                              }`}
                              style={{ width: `${pot.progress}%` }}
                            />
                          </div>
                        )}
                        <div
                          className={`py-1 px-1.5 rounded-lg text-[10px] font-black ${
                            pot.status === 'ready'
                              ? 'bg-emerald-600 text-white'
                              : pot.status === 'cooking'
                              ? 'bg-orange-600 text-white'
                              : isTarget
                              ? 'bg-amber-500 text-white'
                              : 'bg-orange-100 text-orange-950'
                          }`}
                        >
                          {pot.status === 'ready'
                            ? `Grab ${pot.dish?.emoji || ''}`
                            : pot.status === 'cooking'
                            ? `Stir (${Math.min(3, pot.stirCount)}/3)`
                            : isTarget
                            ? 'Pour Here!'
                            : 'Drinks & Soups'}
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* SIZZLING STOVE */}
                {(() => {
                  const stove = stations.stove;
                  const isTarget =
                    (carrying?.kind === 'bowl' && carrying.dish.station === 'stove') ||
                    (hintsEnabled && bowlIsComplete && currentBowlDish.station === 'stove');
                  const minStarZone = hasUpgrade('golden-skillet') ? 38 : 50;
                  const inStarZone = stove.progress >= minStarZone && stove.progress <= 95;
                  return (
                    <div
                      data-station-interactive="true"
                      data-drop-station="stove"
                      draggable={stove.status === 'ready'}
                      onPointerDown={(e) => {
                        if (gameState !== 'PLAYING' || e.pointerType === 'mouse' || stove.status !== 'ready') {
                          return;
                        }
                        pointerDragRef.current = {
                          payload: { kind: 'dish', station: 'stove' },
                          startX: e.clientX,
                          startY: e.clientY,
                          active: false,
                        };
                      }}
                      onDragStart={(e) => {
                        if (stove.status !== 'ready' || !stove.dish) return;
                        dragPayloadRef.current = { kind: 'dish', station: 'stove' };
                        e.dataTransfer.effectAllowed = 'move';
                        e.dataTransfer.setData(
                          'text/plain',
                          JSON.stringify({ kind: 'dish', station: 'stove' })
                        );
                        setCarryingSync({
                          kind: 'dish',
                          dish: stove.dish,
                          station: 'stove',
                          bonusPoints: stove.perfectBonus,
                        });
                      }}
                      onDragEnd={() => {
                        dragPayloadRef.current = null;
                      }}
                      onDragEnter={(e) => e.preventDefault()}
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.dataTransfer.dropEffect = 'move';
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        targetPosRef.current = ZONE_ANCHORS.stove;
                        actionQueueRef.current = [];
                        dragPayloadRef.current = null;
                        if (bowlIngredientsRef.current.length === 3) {
                          loadBowlIntoStation('stove', bowlDishRef.current);
                        } else if (carryingRef.current?.kind === 'bowl') {
                          loadBowlIntoStation('stove', carryingRef.current.dish);
                        }
                      }}
                      onClick={() =>
                        walkToAndExecute(ZONE_ANCHORS.stove, {
                          type: 'station',
                          station: 'stove',
                        })
                      }
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          walkToAndExecute(ZONE_ANCHORS.stove, {
                            type: 'station',
                            station: 'stove',
                          });
                        }
                      }}
                      className={`rounded-2xl border-2 p-2 flex flex-col items-center justify-between text-center cursor-pointer transition-all min-h-[168px] ${
                        stove.status === 'ready'
                          ? 'bg-emerald-50 border-emerald-500 ring-3 ring-emerald-300 shadow-md'
                          : isTarget && stove.status === 'idle'
                          ? 'bg-amber-50 border-amber-500 ring-3 ring-amber-300 animate-pulse'
                          : stove.status === 'cooking'
                          ? 'bg-amber-50/90 border-amber-400'
                          : 'bg-white/95 border-[#d3ad83] hover:border-amber-400'
                      }`}
                    >
                      <span className="text-[11px] font-black text-amber-950">🍳 Stove</span>
                      <div className="scale-75 -my-4">
                        <StoveSkilletSprite
                          status={stove.status}
                          flipped={stove.flipped}
                          dishColor={stove.dish?.accentHex || '#f59e0b'}
                        />
                      </div>
                      <div className="w-full space-y-1">
                        {stove.status !== 'idle' && (
                          <div className="relative w-full h-2 rounded-full bg-stone-200 overflow-hidden">
                            {!stove.flipped && (
                              <div
                                className="absolute top-0 bottom-0 bg-emerald-300/75"
                                style={{
                                  left: `${minStarZone}%`,
                                  width: `${95 - minStarZone}%`,
                                }}
                              />
                            )}
                            <div
                              className={`relative h-full ${
                                stove.status === 'ready' || inStarZone
                                  ? 'bg-emerald-500'
                                  : 'bg-amber-500'
                              }`}
                              style={{ width: `${stove.progress}%` }}
                            />
                          </div>
                        )}
                        <div
                          className={`py-1 px-1.5 rounded-lg text-[10px] font-black ${
                            stove.status === 'ready'
                              ? 'bg-emerald-600 text-white'
                              : stove.status === 'cooking'
                              ? inStarZone && !stove.flipped
                                ? 'bg-emerald-600 text-white animate-bounce'
                                : 'bg-amber-600 text-white'
                              : isTarget
                              ? 'bg-amber-500 text-white'
                              : 'bg-amber-100 text-amber-950'
                          }`}
                        >
                          {stove.status === 'ready'
                            ? `Grab ${stove.dish?.emoji || ''}`
                            : stove.status === 'cooking'
                            ? stove.flipped
                              ? 'Sizzling...'
                              : inStarZone
                              ? '⭐ FLIP!'
                              : 'Flip!'
                            : isTarget
                            ? 'Cook Here!'
                            : 'Griddle & Donuts'}
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* BRICK OVEN */}
                {(() => {
                  const oven = stations.oven;
                  const isTarget =
                    (carrying?.kind === 'bowl' && carrying.dish.station === 'oven') ||
                    (hintsEnabled && bowlIsComplete && currentBowlDish.station === 'oven');
                  return (
                    <div
                      data-station-interactive="true"
                      data-drop-station="oven"
                      draggable={oven.status === 'ready'}
                      onPointerDown={(e) => {
                        if (gameState !== 'PLAYING' || e.pointerType === 'mouse' || oven.status !== 'ready') {
                          return;
                        }
                        pointerDragRef.current = {
                          payload: { kind: 'dish', station: 'oven' },
                          startX: e.clientX,
                          startY: e.clientY,
                          active: false,
                        };
                      }}
                      onDragStart={(e) => {
                        if (oven.status !== 'ready' || !oven.dish) return;
                        dragPayloadRef.current = { kind: 'dish', station: 'oven' };
                        e.dataTransfer.effectAllowed = 'move';
                        e.dataTransfer.setData(
                          'text/plain',
                          JSON.stringify({ kind: 'dish', station: 'oven' })
                        );
                        setCarryingSync({
                          kind: 'dish',
                          dish: oven.dish,
                          station: 'oven',
                          bonusPoints: oven.perfectBonus,
                        });
                      }}
                      onDragEnd={() => {
                        dragPayloadRef.current = null;
                      }}
                      onDragEnter={(e) => e.preventDefault()}
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.dataTransfer.dropEffect = 'move';
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        targetPosRef.current = ZONE_ANCHORS.oven;
                        actionQueueRef.current = [];
                        dragPayloadRef.current = null;
                        if (bowlIngredientsRef.current.length === 3) {
                          loadBowlIntoStation('oven', bowlDishRef.current);
                        } else if (carryingRef.current?.kind === 'bowl') {
                          loadBowlIntoStation('oven', carryingRef.current.dish);
                        }
                      }}
                      onClick={() =>
                        walkToAndExecute(ZONE_ANCHORS.oven, { type: 'station', station: 'oven' })
                      }
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          walkToAndExecute(ZONE_ANCHORS.oven, {
                            type: 'station',
                            station: 'oven',
                          });
                        }
                      }}
                      className={`rounded-2xl border-2 p-2 flex flex-col items-center justify-between text-center cursor-pointer transition-all min-h-[168px] ${
                        oven.status === 'ready'
                          ? 'bg-emerald-50 border-emerald-500 ring-3 ring-emerald-300 shadow-md'
                          : isTarget && oven.status === 'idle'
                          ? 'bg-rose-50 border-rose-500 ring-3 ring-amber-300 animate-pulse'
                          : oven.status === 'cooking'
                          ? 'bg-rose-50/90 border-rose-400'
                          : 'bg-white/95 border-[#d3ad83] hover:border-rose-400'
                      }`}
                    >
                      <span className="text-[11px] font-black text-rose-950">🥐 Oven</span>
                      <div className="scale-75 -my-4">
                        <BrickOvenSprite
                          status={oven.status}
                          dishEmoji={oven.dish?.emoji || '🧁'}
                        />
                      </div>
                      <div className="w-full space-y-1">
                        {oven.status !== 'idle' && (
                          <div className="w-full h-2 rounded-full bg-rose-100 overflow-hidden">
                            <div
                              className={`h-full ${
                                oven.status === 'ready' ? 'bg-emerald-500' : 'bg-rose-500'
                              }`}
                              style={{ width: `${oven.progress}%` }}
                            />
                          </div>
                        )}
                        <div
                          className={`py-1 px-1.5 rounded-lg text-[10px] font-black ${
                            oven.status === 'ready'
                              ? 'bg-emerald-600 text-white'
                              : oven.status === 'cooking'
                              ? 'bg-rose-600 text-white'
                              : isTarget
                              ? 'bg-amber-500 text-white'
                              : 'bg-rose-100 text-rose-950'
                          }`}
                        >
                          {oven.status === 'ready'
                            ? `Take Out ${oven.dish?.emoji || ''}`
                            : oven.status === 'cooking'
                            ? `${Math.round(oven.progress)}%`
                            : isTarget
                            ? 'Bake Here!'
                            : 'Cakes & Bakes'}
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>

            {/* --------------------------------------------------------------- */}
            {/* RIGHT SIDE (COLS 9-12): CAFÉ MEAL TABLES                        */}
            {/* --------------------------------------------------------------- */}
            <div className="col-span-4 bg-[#f9ebd4]/95 border-l-4 border-[#9c6631] p-2.5 flex flex-col justify-between gap-2">
              <div className="text-center pb-1 border-b border-[#d9b282]">
                <p className="text-xs font-black uppercase tracking-wider text-[#5c2c18]">
                  3. Café Meal Tables
                </p>
                <p className="text-[11px] font-bold text-[#7c4d2b]">
                  Walk Right to Serve Each Table!
                </p>
              </div>

              <div className="flex flex-col gap-2.5 flex-1 justify-between">
                {tickets.map((ticket, idx) => {
                  const isSelected = activeTicket?.ticketId === ticket.ticketId;
                  const isMatchingCarriedDish =
                    carrying?.kind === 'dish' && carrying.dish.id === ticket.dish.id;
                  const hasReadyStationDish =
                    !carrying &&
                    (['pot', 'stove', 'oven'] as CookingStationType[]).some(
                      (st) =>
                        stations[st].status === 'ready' && stations[st].dish?.id === ticket.dish.id
                    );
                  const canServeNow =
                    ticket.state === 'waiting' && (isMatchingCarriedDish || hasReadyStationDish);
                  const mood =
                    ticket.state === 'served'
                      ? 'served'
                      : mode === 'rush' && ticket.patience < 35
                      ? 'hurry'
                      : 'waiting';
                  const isTicketInBowl = bowlTicketId === ticket.ticketId;
                  const slotAnchor = ZONE_ANCHORS.customerSlots[idx] || { x: 74, y: 50 };

                  return (
                    <button
                      key={ticket.ticketId}
                      type="button"
                      data-drop-ticket={ticket.ticketId}
                      onDragEnter={(e) => e.preventDefault()}
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.dataTransfer.dropEffect = 'move';
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        targetPosRef.current = slotAnchor;
                        actionQueueRef.current = [];
                        try {
                          const raw = e.dataTransfer.getData('text/plain');
                          if (raw) {
                            const parsed = JSON.parse(raw);
                            if (parsed?.kind === 'dish' && parsed.station) {
                              const st = stationsRef.current[parsed.station as CookingStationType];
                              if (st?.status === 'ready' && st.dish) {
                                dragPayloadRef.current = null;
                                deliverDishToTicket(
                                  ticket,
                                  st.dish,
                                  parsed.station as CookingStationType,
                                  st.perfectBonus
                                );
                                return;
                              }
                            }
                          }
                        } catch {
                          // fallback
                        }
                        dragPayloadRef.current = null;
                        const held = carryingRef.current;
                        if (held?.kind === 'dish') {
                          deliverDishToTicket(
                            ticket,
                            held.dish,
                            held.station,
                            held.bonusPoints
                          );
                        }
                      }}
                      onClick={() =>
                        walkToAndExecute(slotAnchor, {
                          type: 'customer',
                          ticketId: ticket.ticketId,
                        })
                      }
                      className={`text-left rounded-2xl border-2 overflow-hidden transition-all cursor-pointer flex flex-col shadow-xs ${
                        ticket.state === 'served'
                          ? 'bg-[#f4fff8] border-emerald-500 ring-2 ring-emerald-300'
                          : canServeNow
                          ? 'bg-[#fffdf6] border-emerald-500 ring-3 ring-emerald-300 shadow-md animate-pulse'
                          : ticket.isVip
                          ? 'bg-[#fffbeb] border-amber-500 ring-2 ring-amber-300 shadow-sm'
                          : isSelected
                          ? 'bg-[#fffdf8] border-[#b45309] ring-2 ring-amber-300 shadow-sm'
                          : 'bg-[#fffaf2] border-[#c89154] hover:border-amber-500'
                      }`}
                    >
                      {/* Checkered Bistro Meal Tablecloth Top Edge */}
                      <div
                        className={`px-2.5 py-1 border-b-2 flex items-center justify-between gap-2 ${
                          ticket.isVip
                            ? 'bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-300 border-amber-500'
                            : 'farm-gingham-rose border-[#d4a373]'
                        }`}
                      >
                        <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-[#6e2f19]">
                          <span>{ticket.isVip ? '👑' : '🍽️'}</span>
                          <span>{ticket.isVip ? `VIP Table ${idx + 1} · 2×` : `Table ${idx + 1}`}</span>
                        </span>
                        <span className="text-[10px] font-bold text-[#7c4d2b]">
                          {ticket.customer.name} ·{' '}
                          {ticket.dish.station === 'pot'
                            ? '🍲 Pot'
                            : ticket.dish.station === 'stove'
                            ? '🍳 Stove'
                            : '🥐 Oven'}
                        </span>
                      </div>

                      {/* Seated Guest + Plate Spot on Meal Table */}
                      <div className="p-2 flex flex-col gap-1.5">
                        <div className="flex items-center gap-2">
                          <CustomerAvatarSprite
                            customerId={ticket.customer.id}
                            shirtColor={ticket.customer.shirtColor}
                            mood={mood}
                            className="w-10 h-10 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1.5">
                              <span className="text-xs font-black text-[#3b2014] truncate">
                                {ticket.dish.name}
                              </span>
                              {/* Round Ceramic Dinner Plate Coaster on Table */}
                              <span
                                className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-lg leading-none shrink-0 shadow-inner ${
                                  ticket.state === 'served'
                                    ? 'bg-emerald-50 border-emerald-400 scale-105'
                                    : 'bg-white border-[#e5d2ba]'
                                }`}
                              >
                                {ticket.dish.emoji}
                              </span>
                            </div>
                          </div>
                        </div>

                        {ticket.state === 'served' ? (
                          <div className="rounded-lg bg-emerald-600 text-white px-2 py-1 text-[11px] font-black text-center">
                            🍽️ &ldquo;{ticket.quote || 'YUM!'}&rdquo;
                          </div>
                        ) : (
                          <>
                            <div className="flex items-center gap-1 bg-[#fdf6ec] rounded-lg px-1.5 py-1 border border-amber-200/80">
                              {ticket.dish.ingredients.map((ingId, stepIdx) => {
                                const ing = ORDER_UP_INGREDIENTS[ingId];
                                const doneInBowl = isTicketInBowl && bowlIngredients.length > stepIdx;
                                const isCurrent =
                                  isTicketInBowl && bowlIngredients.length === stepIdx && !bowlIsComplete;
                                return (
                                  <React.Fragment key={`${ticket.ticketId}-${ingId}-${stepIdx}`}>
                                    <span
                                      className={`inline-flex items-center gap-0.5 px-1 py-0.5 rounded text-[10px] font-bold border ${
                                        doneInBowl
                                          ? 'bg-emerald-100 border-emerald-400 text-emerald-900'
                                          : isCurrent && hintsEnabled
                                          ? 'bg-amber-200 border-amber-500 text-[#3b2014]'
                                          : 'bg-white border-amber-200 text-[#4a2617]'
                                      }`}
                                    >
                                      <span>{stepIdx + 1}.</span>
                                      <span>{ing.emoji}</span>
                                    </span>
                                    {stepIdx < 2 && (
                                      <ArrowRight className="w-2.5 h-2.5 text-amber-500 shrink-0" />
                                    )}
                                  </React.Fragment>
                                );
                              })}
                              {canServeNow && (
                                <span className="ml-auto inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-black">
                                  <Bell className="w-2.5 h-2.5" /> Serve!
                                </span>
                              )}
                            </div>
                            {mode === 'rush' && (
                              <div className="h-1.5 rounded-full bg-stone-200 overflow-hidden">
                                <div
                                  className={`h-full transition-all duration-150 ${
                                    ticket.patience > 55
                                      ? 'bg-emerald-500'
                                      : ticket.patience > 30
                                      ? 'bg-amber-500'
                                      : 'bg-rose-500'
                                  }`}
                                  style={{ width: `${Math.max(4, ticket.patience)}%` }}
                                />
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* FINGER TARGET RING ON FLOOR */}
          {fingerRing.active && (
            <div
              className="pointer-events-none absolute z-20 w-10 h-10 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-amber-400 bg-amber-300/25 animate-ping"
              style={{ left: `${fingerRing.x}%`, top: `${fingerRing.y}%` }}
            />
          )}

          {/* LIVE WALKABLE SECOND-PERSON CHEF STANDING INSIDE THE KITCHEN! */}
          <div
            ref={chefNodeRef}
            className="pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-1/2"
            style={{
              left: `${chefPosRef.current.x}%`,
              top: `${chefPosRef.current.y}%`,
              willChange: 'left, top',
            }}
          >
            <WalkableChefSprite
              facing={chefFacing}
              isMoving={chefIsMoving}
              carriedEmoji={carriedEmoji}
              bakerAvatar={bakerAvatar}
            />
          </div>

          {/* TOUCH / POINTER DRAG FLOATING PREVIEW BADGE */}
          {pointerDragBadge && (
            <div
              className="pointer-events-none absolute z-40 -translate-x-1/2 -translate-y-1/2 flex items-center gap-1 px-2.5 py-1 rounded-2xl bg-amber-100/95 border-2 border-amber-500 shadow-lg"
              style={{
                left: `${pointerDragBadge.x}px`,
                top: `${pointerDragBadge.y}px`,
              }}
            >
              <span className="text-2xl leading-none">{pointerDragBadge.emoji}</span>
              <span className="text-xs font-black text-[#3b2014]">{pointerDragBadge.label}</span>
            </div>
          )}
        </div>
      </div>

      {/* PAUSE MODAL */}
      {gameState === 'PAUSED' && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white border-2 border-amber-400 p-6 text-center space-y-4 shadow-2xl">
            <div className="text-4xl">⏸️</div>
            <h2 className="text-2xl font-black font-display text-[#3b2014]">Kitchen Paused</h2>
            <p className="text-sm text-[#6e4228] tabular-nums">
              Round {round} ({roundOrders}/{currentRoundCfg.goalOrders}) · {score.toLocaleString()} pts
            </p>
            <div className="flex flex-col gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setGameState('PLAYING')}
                className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black cursor-pointer"
              >
                Resume Cooking
              </button>
              <button
                type="button"
                onClick={finishShift}
                className="w-full py-3 rounded-2xl bg-amber-100 hover:bg-amber-200 text-[#3b2014] font-bold cursor-pointer"
              >
                Save Score &amp; Finish
              </button>
              <button
                type="button"
                onClick={() => {
                  persistActiveRunScores(true);
                  setGameState('TITLE_MENU');
                }}
                className="w-full py-2.5 rounded-2xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-sm cursor-pointer"
              >
                Save &amp; Back to Kitchen Menu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ROUND COMPLETE CELEBRATION MODAL (Advance Round to Keep Playing!) */}
      {gameState === 'ROUND_COMPLETE' && lastRoundSummary && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-gradient-to-b from-[#fffdf7] to-[#fef3dc] border-2 border-amber-400 p-6 text-center space-y-4 shadow-2xl">
            <div className="text-5xl">🎉</div>
            <div className="space-y-1">
              <p className="text-xs font-black uppercase tracking-wider text-emerald-700">
                Round {lastRoundSummary.clearedRound} Cleared · {lastRoundSummary.roundTitle}!
              </p>
              <h2 className="text-2xl sm:text-3xl font-black font-display text-[#3b2014]">
                Amazing Cooking!
              </h2>
              <p className="text-xs font-semibold text-[#6e4228]">
                Your points are saved! Ready for the next round challenge?
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1 tabular-nums">
              <div className="rounded-2xl bg-white border border-amber-200 p-2.5">
                <p className="text-lg font-black text-emerald-700">+{lastRoundSummary.roundBonus}</p>
                <p className="text-[10px] font-bold text-[#6e4228]">Round Bonus</p>
              </div>
              <div className="rounded-2xl bg-white border border-amber-200 p-2.5">
                <p className="text-lg font-black text-amber-700">+{lastRoundSummary.timeBonus}</p>
                <p className="text-[10px] font-bold text-[#6e4228]">Time Bonus</p>
              </div>
              <div className="rounded-2xl bg-white border border-amber-200 p-2.5">
                <p className="text-lg font-black text-rose-600">{score.toLocaleString()}</p>
                <p className="text-[10px] font-bold text-[#6e4228]">Total Score</p>
              </div>
            </div>

            <div className="rounded-2xl bg-amber-100/75 border border-amber-300 px-3.5 py-2.5 text-xs font-bold text-[#4a2617]">
              Up Next: Round {nextRoundCfg.round} ({nextRoundCfg.title}) &mdash; Serve{' '}
              {nextRoundCfg.goalOrders} Orders
              {mode === 'rush' ? ` · ${formatClock(nextRoundCfg.durationSec)} Clock` : ''}
            </div>

            <div className="flex flex-col gap-2 pt-1">
              <button
                type="button"
                onClick={advanceToNextRound}
                className="w-full flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl bg-gradient-to-r from-[#ea580c] via-[#e11d48] to-[#db2777] hover:brightness-105 text-white font-black text-base shadow-md cursor-pointer whitespace-nowrap"
              >
                <Play className="w-5 h-5 fill-white" />
                <span>Start Round {nextRoundCfg.round}!</span>
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setShowShop(true)}
                  className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-2xl bg-purple-100 hover:bg-purple-200 border border-purple-300 text-purple-950 font-black text-xs sm:text-sm cursor-pointer whitespace-nowrap tabular-nums"
                >
                  <ShoppingBag className="w-4 h-4 text-purple-700" />
                  <span>Shop ({shopProgress.coins} 🪙)</span>
                </button>
                <button
                  type="button"
                  onClick={finishShift}
                  className="py-2.5 px-3 rounded-2xl bg-white hover:bg-amber-50 border border-amber-300 text-[#3b2014] font-bold text-xs sm:text-sm cursor-pointer whitespace-nowrap"
                >
                  Save &amp; Finish
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ROUND SUMMARY / SHIFT COMPLETE MODAL */}
      {gameState === 'ROUND_SUMMARY' && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-gradient-to-b from-[#fffdf7] to-[#fef3dc] border-2 border-amber-400 p-6 text-center space-y-4 shadow-2xl">
            <div className="text-5xl">{rankInfo.emoji}</div>
            <div className="space-y-1">
              {isNewBestOrders && (
                <p className="text-xs font-black uppercase tracking-wider text-rose-600">
                  🎉 New Personal Best Orders Record!
                </p>
              )}
              <h2 className="text-2xl sm:text-3xl font-black font-display text-[#3b2014]">
                Kitchen Complete!
              </h2>
              <p className="text-sm font-bold text-amber-900">
                Reached Round {round} · {rankInfo.title}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5 pt-1 tabular-nums">
              <div className="rounded-2xl bg-white border border-amber-200 p-3">
                <p className="text-2xl font-black text-rose-600">{ordersCompleted}</p>
                <p className="text-[11px] font-bold text-[#6e4228]">Total Orders</p>
              </div>
              <div className="rounded-2xl bg-white border border-amber-200 p-3">
                <p className="text-2xl font-black text-amber-700">{score.toLocaleString()}</p>
                <p className="text-[11px] font-bold text-[#6e4228]">Saved Score</p>
              </div>
              <div className="rounded-2xl bg-white border border-amber-200 p-3">
                <p className="text-2xl font-black text-emerald-700">{bestStreak}x</p>
                <p className="text-[11px] font-bold text-[#6e4228]">Best Streak</p>
              </div>
            </div>

            <p className="text-xs font-semibold text-[#6e4228] flex items-center justify-center gap-1.5">
              <Award className="w-4 h-4 text-amber-600" />
              <span>{perfectDishes} Golden Star Dishes · {shopProgress.coins} Kitchen Coins 🪙</span>
            </p>

            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => startNewShift(mode)}
                className="flex items-center justify-center gap-1.5 py-3 px-4 rounded-2xl bg-gradient-to-r from-[#ea580c] to-[#db2777] hover:brightness-105 text-white font-black cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Play Again</span>
              </button>
              <button
                type="button"
                onClick={() => setGameState('TITLE_MENU')}
                className="py-3 px-4 rounded-2xl bg-white hover:bg-amber-50 border border-amber-300 text-[#3b2014] font-black cursor-pointer whitespace-nowrap"
              >
                Kitchen Menu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LIVE RECIPE MENU BOOK MODAL (PAUSES CLOCK WHILE VIEWING) */}
      {showRecipeBook && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
          <div className="w-full max-w-4xl max-h-[88vh] rounded-3xl bg-[#fffaf2] border-2 border-amber-400 shadow-2xl flex flex-col overflow-hidden">
            <div className="px-5 py-3.5 bg-gradient-to-r from-[#592913] via-[#8c2351] to-[#c2410c] text-white flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-amber-300" />
                <h2 className="text-lg sm:text-xl font-black font-display">
                  K. K.&apos;s Café Recipe Menu ({ORDER_UP_DISHES.length} Treats!)
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowRecipeBook(false)}
                aria-label="Close Recipe Menu"
                className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 sm:p-5 overflow-y-auto space-y-5">
              {(
                [
                  { station: 'pot', title: '🍲 Simmer Pot — Hot Chocolate, Cider & Soups' },
                  { station: 'stove', title: '🍳 Sizzling Stove — Donuts, Waffles & Pancakes' },
                  { station: 'oven', title: '🥐 Brick Oven — Cakes, Cupcakes, Cookies & Pies' },
                ] as const
              ).map((group) => (
                <div key={group.station} className="space-y-2.5">
                  <h3 className="text-sm sm:text-base font-black text-[#5c2c18]">
                    {group.title}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {ORDER_UP_DISHES.filter((d) => d.station === group.station).map((dish) => (
                      <div
                        key={dish.id}
                        className="rounded-2xl bg-white border border-amber-200 p-3 flex flex-col gap-2 shadow-2xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-1.5 font-black text-sm text-[#3b2014] truncate">
                            <span className="text-xl">{dish.emoji}</span>
                            <span className="truncate">{dish.name}</span>
                          </span>
                          <span className="text-[11px] font-black text-rose-700 tabular-nums shrink-0">
                            {dish.basePoints} pts
                          </span>
                        </div>
                        <div className="flex items-center gap-1 flex-wrap">
                          {dish.ingredients.map((ingId, idx) => {
                            const ing = ORDER_UP_INGREDIENTS[ingId];
                            return (
                              <React.Fragment key={`${dish.id}-${ingId}-${idx}`}>
                                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-lg bg-amber-50 border border-amber-200 text-[11px] font-bold text-[#4a2617]">
                                  <span>{idx + 1}.</span>
                                  <span>{ing.emoji}</span>
                                  <span>{ing.shortLabel}</span>
                                </span>
                                {idx < 2 && <ArrowRight className="w-3 h-3 text-amber-500 shrink-0" />}
                              </React.Fragment>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* KITCHEN UPGRADES SHOP MODAL (SPEND EARNED COINS) */}
      {showShop && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
          <div className="w-full max-w-2xl max-h-[88vh] rounded-3xl bg-[#fffaf2] border-2 border-purple-400 shadow-2xl flex flex-col overflow-hidden">
            <div className="px-5 py-3.5 bg-gradient-to-r from-[#5b21b6] via-[#9333ea] to-[#db2777] text-white flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-amber-300" />
                <h2 className="text-lg sm:text-xl font-black font-display">
                  Kitchen Upgrades Shop
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-amber-300 text-[#3b2014] text-xs font-black tabular-nums">
                  <Coins className="w-3.5 h-3.5" />
                  <span>{shopProgress.coins} Coins</span>
                </span>
                <button
                  type="button"
                  onClick={() => setShowShop(false)}
                  aria-label="Close Kitchen Upgrades Shop"
                  className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="p-4 sm:p-5 overflow-y-auto space-y-3">
              <p className="text-xs font-bold text-[#6e4228]">
                Upgrades unlock forever! Earn Coins serving guests (+25 🪙, +50 🪙 VIP, +100 🪙 per round).
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ORDER_UP_UPGRADES.map((up) => {
                  const owned = shopProgress.unlockedUpgrades.includes(up.id);
                  const canAfford = shopProgress.coins >= up.cost;
                  return (
                    <div
                      key={up.id}
                      className={`rounded-2xl border-2 p-3.5 flex flex-col justify-between gap-3 ${
                        owned
                          ? 'bg-emerald-50 border-emerald-400'
                          : 'bg-white border-purple-200'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">{up.emoji}</span>
                          <h3 className="font-black text-sm text-[#3b2014]">{up.name}</h3>
                        </div>
                        <p className="text-xs text-[#6e4228] font-medium">{up.perk}</p>
                      </div>
                      {owned ? (
                        <div className="w-full py-2 rounded-xl bg-emerald-600 text-white text-xs font-black text-center flex items-center justify-center gap-1">
                          <Check className="w-4 h-4 stroke-[3]" />
                          <span>Active in Kitchen!</span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => {
                            if (!canAfford) return;
                            const next: OrderUpShopProgress = {
                              coins: shopProgress.coins - up.cost,
                              unlockedUpgrades: [...shopProgress.unlockedUpgrades, up.id],
                            };
                            shopRef.current = next;
                            setShopProgress(next);
                            saveOrderUpShopProgress(next);
                            playSound('serve');
                          }}
                          className={`w-full py-2 rounded-xl text-xs font-black transition-all ${
                            canAfford
                              ? 'bg-gradient-to-r from-[#7c3aed] to-[#db2777] hover:brightness-105 text-white cursor-pointer shadow-xs'
                              : 'bg-stone-200 text-stone-500 cursor-not-allowed'
                          }`}
                        >
                          {canAfford ? `Unlock for ${up.cost} 🪙` : `Need ${up.cost} 🪙`}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
