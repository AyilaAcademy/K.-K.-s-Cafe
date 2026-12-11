import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Volume2,
  VolumeX,
  RotateCcw,
  Star,
  BookOpen,
  Sprout,
} from 'lucide-react';
import {
  CRAFT_RECIPES,
  FARM_RESOURCES,
  FarmPlayMode,
  FarmProgressState,
  FarmResourceId,
  CraftRecipe,
  INITIAL_FARM_STATE,
  INITIAL_FARM_INVENTORY,
  INITIAL_PASSIVE_TIMERS,
  StorybookBonusTreat,
  loadFarmProgress,
  saveFarmProgress,
} from './farmData';
import { InteractiveCraftStation, CompletedBatchInfo } from './InteractiveCraftStation';
import {
  HangingDriedHerbsBeam,
  RusticPantryShelfHeader,
  GinghamClothTrim,
} from './StorybookSceneChrome';
import {
  CloverBeehiveIllustration,
  HoneySpinnerIllustration,
} from './StorybookBeekeepingIllustrations';
import {
  HeroFriendsMedallion,
  MeadowfarmStorybookTieIn,
} from './MeadowfarmStorybookTieIn';
import { WheatMillAndCulturedWorkbench } from './WheatMillAndCulturedWorkbench';
import { FarmBasketMailbox } from './FarmBasketMailbox';
import { DecodedBasketResult } from './basketCodeDecoder';
import { BeeDodgeHoneyModal, BeeDodgeResult } from './BeeDodgeHoneyModal';
import farmersHeroImg from '../../assets/images/farmers_kitchen_hero_1795916590410.jpg';
import farmChurnImg from '../../assets/images/farm_butter_churn_1795916592444.jpg';
import farmBarnBackdrop from '../../assets/images/farm_barn_backdrop_1796203113706.jpg';

interface FarmersKitchenViewProps {
  accountId: string;
  bakerName: string;
  isHolidayTheme?: boolean;
}

const ENCOURAGEMENTS = [
  'Wonderful farm work!',
  'Nothing wasted — super resourceful!',
  'Your farmhouse pantry is glowing!',
  'Look at that fresh farm goodness!',
  'Way to go, Farmer Chef!',
];

const RECIPE_PASTEL_MEDALLIONS: Partial<Record<FarmResourceId, string>> = {
  butter: 'bg-[#fef1bf] border-[#e2bd64]',
  honeyButter: 'bg-[#fde7c7] border-[#e2b16e]',
  biscuitBatter: 'bg-[#fbe7d6] border-[#dfa97e]',
  cowCheese: 'bg-[#fde9be] border-[#dfb25b]',
};

export const FarmersKitchenView: React.FC<FarmersKitchenViewProps> = ({
  accountId,
}) => {
  const [farmState, setFarmState] = useState<FarmProgressState>(() => loadFarmProgress(accountId));
  const [playMode, setPlayMode] = useState<FarmPlayMode>('junior');
  const [selectedCraftId, setSelectedCraftId] = useState<FarmResourceId>('butter');
  const [craftTaps, setCraftTaps] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [completedBatch, setCompletedBatch] = useState<CompletedBatchInfo | null>(null);
  const [barnPulse, setBarnPulse] = useState<FarmResourceId | null>(null);
  const [apiaryPulse, setApiaryPulse] = useState<'hive' | 'spinner' | null>(null);
  const [apiaryFloat, setApiaryFloat] = useState<{
    station: 'hive' | 'spinner';
    text: string;
    key: number;
  } | null>(null);
  const [barnFloat, setBarnFloat] = useState<{
    id: FarmResourceId;
    text: string;
    key: number;
  } | null>(null);
  const [highlightedBarnId, setHighlightedBarnId] = useState<FarmResourceId | null>(null);
  const [showGuide, setShowGuide] = useState(false);
  const [showBeeDodgeGame, setShowBeeDodgeGame] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const workbenchRef = useRef<HTMLElement | null>(null);
  const barnSectionRef = useRef<HTMLElement | null>(null);
  const highlightTimeoutRef = useRef<number | null>(null);

  // Sync state when active baker switches
  useEffect(() => {
    setFarmState(loadFarmProgress(accountId));
    setCraftTaps(0);
    setCompletedBatch(null);
  }, [accountId]);

  // Persist farm state automatically
  useEffect(() => {
    saveFarmProgress(accountId, farmState);
  }, [accountId, farmState]);

  useEffect(() => {
    return () => {
      if (highlightTimeoutRef.current) {
        window.clearTimeout(highlightTimeoutRef.current);
      }
    };
  }, []);

  // Gentle synthesized farmhouse sound effects (Web Audio API)
  const playSound = useCallback(
    (type: 'milk' | 'churn' | 'pour' | 'swirl' | 'press' | 'craftDone' | 'deliver' | 'collect' | 'bee') => {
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

        if (type === 'churn') {
          // Warm rhythmic wooden churn thump + gentle cream splash
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(190, now);
          osc.frequency.exponentialRampToValueAtTime(92, now + 0.11);
          gain.gain.setValueAtTime(0.18, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.12);
        } else if (type === 'pour') {
          // Gentle bubbling milk pour (two ascending soft sine tones)
          [0, 0.11].forEach((offset, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            const t = now + offset;
            osc.frequency.setValueAtTime(i === 0 ? 360 : 440, t);
            osc.frequency.exponentialRampToValueAtTime(i === 0 ? 540 : 660, t + 0.14);
            gain.gain.setValueAtTime(0.11, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(t);
            osc.stop(t + 0.16);
          });
        } else if (type === 'swirl') {
          // Soft airy whisk/swirl sweep
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(300, now);
          osc.frequency.exponentialRampToValueAtTime(480, now + 0.11);
          gain.gain.setValueAtTime(0.1, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.13);
        } else if (type === 'press') {
          // Warm wooden cheese press creak / squeeze thud
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(150, now);
          osc.frequency.exponentialRampToValueAtTime(80, now + 0.14);
          gain.gain.setValueAtTime(0.16, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.15);
        } else if (type === 'bee') {
          // Gentle warm golden bee hum + honey chime
          const notes = [440, 587.33, 739.99];
          notes.forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = idx === 0 ? 'triangle' : 'sine';
            const t = now + idx * 0.065;
            osc.frequency.setValueAtTime(freq, t);
            gain.gain.setValueAtTime(0.11, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(t);
            osc.stop(t + 0.22);
          });
        } else if (type === 'milk' || type === 'collect') {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(type === 'milk' ? 520 : 620, now);
          osc.frequency.exponentialRampToValueAtTime(type === 'milk' ? 760 : 880, now + 0.14);
          gain.gain.setValueAtTime(0.12, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.16);
        } else if (type === 'craftDone' || type === 'deliver') {
          const notes =
            type === 'deliver' ? [523.25, 659.25, 783.99, 1046.5] : [440, 554.37, 659.25, 880];
          notes.forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'triangle';
            const t = now + idx * 0.08;
            osc.frequency.setValueAtTime(freq, t);
            gain.gain.setValueAtTime(0.14, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(t);
            osc.stop(t + 0.28);
          });
        }
      } catch {
        // Audio optional
      }
    },
    [isMuted]
  );

  const activeRecipe: CraftRecipe =
    CRAFT_RECIPES.find((r) => r.id === selectedCraftId) || CRAFT_RECIPES[0];

  const requiredTaps =
    playMode === 'toddler' ? activeRecipe.tapsToddler : activeRecipe.tapsJunior;

  const hasIngredientsFor = useCallback(
    (recipe: CraftRecipe) => {
      return Object.entries(recipe.inputs).every(
        ([resId, qty]) => (farmState.inventory[resId as FarmResourceId] || 0) >= (qty || 0)
      );
    },
    [farmState.inventory]
  );

  const canCraftSelected = hasIngredientsFor(activeRecipe);

  // Collect farm porch supplies (Ev's Meadowfarm Cow Milk, Wheat Berries & Farm Eggs)
  const handleCollectResource = (resId: FarmResourceId, amount = 1) => {
    playSound(resId === 'cowMilk' ? 'milk' : 'collect');
    setBarnPulse(resId);
    const meta = FARM_RESOURCES[resId];
    const floatKey = Date.now();
    setBarnFloat({
      id: resId,
      text: `+${amount} ${meta.emoji}`,
      key: floatKey,
    });
    window.setTimeout(() => setBarnPulse((prev) => (prev === resId ? null : prev)), 260);
    window.setTimeout(
      () => setBarnFloat((prev) => (prev && prev.key === floatKey ? null : prev)),
      650
    );
    setFarmState((prev) => ({
      ...prev,
      inventory: {
        ...prev.inventory,
        [resId]: Math.min(99, (prev.inventory[resId] || 0) + amount),
      },
    }));
  };

  // Harvest raw honeycomb, spun golden honey & golden beeswax at K. K.'s Café Beehives
  const handleHarvestHoney = (station: 'hive' | 'spinner', amount: number) => {
    playSound('bee');
    setApiaryPulse(station);
    const floatKey = Date.now();
    setApiaryFloat({
      station,
      text:
        station === 'hive'
          ? '+1 🐝 Honeycomb & +1 🍯 Honey!'
          : `+${amount} 🍯 Spun Honey & +1 🕯️ Beeswax!`,
      key: floatKey,
    });
    window.setTimeout(() => setApiaryPulse((prev) => (prev === station ? null : prev)), 300);
    window.setTimeout(
      () => setApiaryFloat((prev) => (prev && prev.key === floatKey ? null : prev)),
      850
    );
    setFarmState((prev) => ({
      ...prev,
      honeyHarvests: (prev.honeyHarvests || 0) + 1,
      zeroWasteSaves: prev.zeroWasteSaves + (station === 'spinner' ? 1 : 0),
      stars: prev.stars + (station === 'spinner' ? 1 : 0),
      inventory: {
        ...prev.inventory,
        honey: Math.min(99, (prev.inventory.honey || 0) + amount),
        rawHoneycomb: Math.min(
          99,
          (prev.inventory.rawHoneycomb || 0) + (station === 'hive' ? 1 : 0)
        ),
        beeswax: Math.min(
          99,
          (prev.inventory.beeswax || 0) + (station === 'spinner' ? 1 : 0)
        ),
      },
    }));
  };

  const handleBeeDodgeComplete = useCallback((result: BeeDodgeResult) => {
    setApiaryPulse('hive');
    const floatKey = Date.now();
    setApiaryFloat({
      station: 'hive',
      text: `+${result.honeyCollected} 🍯 Honey${
        result.combCollected > 0 ? ` & +${result.combCollected} 🐝 Comb!` : '!'
      }`,
      key: floatKey,
    });
    window.setTimeout(() => setApiaryPulse((prev) => (prev === 'hive' ? null : prev)), 400);
    window.setTimeout(
      () => setApiaryFloat((prev) => (prev && prev.key === floatKey ? null : prev)),
      1400
    );
    setFarmState((prev) => ({
      ...prev,
      honeyHarvests: (prev.honeyHarvests || 0) + 1,
      stars: prev.stars + result.starsEarned,
      inventory: {
        ...prev.inventory,
        honey: Math.min(99, (prev.inventory.honey || 0) + result.honeyCollected),
        rawHoneycomb: Math.min(
          99,
          (prev.inventory.rawHoneycomb || 0) + result.combCollected
        ),
      },
    }));
  }, []);

  // Stone-Ground Wheat Mill handler (grinds 1 Wheat Berry -> chosen flour + 1 zero-waste Wheat Bran)
  const handleMillWheat = useCallback(
    (grindType: 'pastryFlour' | 'wholeWheatFlour') => {
      playSound('press');
      setFarmState((prev) => {
        if ((prev.inventory.wheatBerries || 0) < 1) return prev;
        return {
          ...prev,
          millGrinds: (prev.millGrinds || 0) + 1,
          zeroWasteSaves: prev.zeroWasteSaves + 1,
          stars: prev.stars + 1,
          inventory: {
            ...prev.inventory,
            wheatBerries: Math.max(0, (prev.inventory.wheatBerries || 0) - 1),
            [grindType]: Math.min(99, (prev.inventory[grindType] || 0) + 1),
            wheatBran: Math.min(99, (prev.inventory.wheatBran || 0) + 1),
          },
        };
      });
    },
    [playSound]
  );

  // Craft Bonus Storybook Treat pairing Wheat Mill, Butter & K. K.'s Beehives
  const handleCraftBonusTreat = useCallback(
    (treat: StorybookBonusTreat) => {
      playSound('deliver');
      setFarmState((prev) => {
        if (treat.requiresStarlightUnlock && !prev.starlightTreatUnlocked) return prev;
        const hasAll = Object.entries(treat.inputs).every(
          ([resId, qty]) => (prev.inventory[resId as FarmResourceId] || 0) >= (qty || 1)
        );
        if (!hasAll) return prev;
        const nextInv = { ...prev.inventory };
        Object.entries(treat.inputs).forEach(([resId, qty]) => {
          const k = resId as FarmResourceId;
          nextInv[k] = Math.max(0, (nextInv[k] || 0) - (qty || 1));
        });
        nextInv[treat.id] = Math.min(99, (nextInv[treat.id] || 0) + 1);
        return {
          ...prev,
          stars: prev.stars + treat.starReward,
          inventory: nextInv,
        };
      });
    },
    [playSound]
  );

  // Redeem deterministic 4-Emoji Meadowfarm Basket Code straight into K. K.'s Storybook Pantry
  const handleRedeemBasket = useCallback(
    (decoded: DecodedBasketResult) => {
      if (!decoded.valid) return;
      playSound('deliver');
      setFarmState((prev) => {
        const nextInv = { ...prev.inventory };
        decoded.rewards.forEach((reward) => {
          nextInv[reward.resourceId] = Math.min(
            99,
            (nextInv[reward.resourceId] || 0) + reward.qty
          );
        });
        return {
          ...prev,
          inventory: nextInv,
          stars: prev.stars + 2,
          basketsRedeemed: (prev.basketsRedeemed || 0) + 1,
          woolRibbonUnlocked: prev.woolRibbonUnlocked || decoded.unlocksWoolRibbon,
          starlightTreatUnlocked:
            prev.starlightTreatUnlocked || decoded.unlocksStarlightTreat,
        };
      });
    },
    [playSound]
  );

  // Called by InteractiveCraftStation for each drag/spin/squeeze/tap step
  const handleCraftStep = useCallback(() => {
    if (!canCraftSelected) return;

    const nextTaps = craftTaps + 1;
    if (nextTaps >= requiredTaps) {
      // Craft completed!
      setCraftTaps(0);
      playSound('craftDone');

      const cheer = ENCOURAGEMENTS[Math.floor(Math.random() * ENCOURAGEMENTS.length)];
      setFarmState((prev) => {
        const nextInv = { ...prev.inventory };
        Object.entries(activeRecipe.inputs).forEach(([resId, qty]) => {
          const k = resId as FarmResourceId;
          nextInv[k] = Math.max(0, (nextInv[k] || 0) - (qty || 0));
        });
        nextInv[activeRecipe.id] = Math.min(
          99,
          (nextInv[activeRecipe.id] || 0) + activeRecipe.outputQty
        );

        let zeroWasteDelta = 0;
        if (activeRecipe.byproduct) {
          const bk = activeRecipe.byproduct.id;
          nextInv[bk] = Math.min(99, (nextInv[bk] || 0) + activeRecipe.byproduct.qty);
          zeroWasteDelta = 1;
        }
        if (activeRecipe.id === 'ricotta' || activeRecipe.id === 'biscuitBatter') {
          zeroWasteDelta += 1;
        }

        const unlocked = prev.unlockedFactIds.includes(activeRecipe.id)
          ? prev.unlockedFactIds
          : [...prev.unlockedFactIds, activeRecipe.id];

        return {
          ...prev,
          inventory: nextInv,
          stars: prev.stars + (zeroWasteDelta > 0 ? 2 : 1),
          zeroWasteSaves: prev.zeroWasteSaves + zeroWasteDelta,
          totalChurns:
            activeRecipe.id === 'butter' ? prev.totalChurns + 1 : prev.totalChurns,
          unlockedFactIds: unlocked,
        };
      });

      setCompletedBatch({
        recipe: activeRecipe,
        cheer,
        key: Date.now(),
      });
    } else {
      setCraftTaps(nextTaps);
    }
  }, [canCraftSelected, craftTaps, requiredTaps, activeRecipe, playSound]);

  const handleSelectCraft = (id: FarmResourceId) => {
    setSelectedCraftId(id);
    setCraftTaps(0);
    setCompletedBatch(null);
  };

  const handleGoToBarn = useCallback((highlightId?: FarmResourceId) => {
    if (highlightId) {
      setHighlightedBarnId(highlightId);
      if (highlightTimeoutRef.current) window.clearTimeout(highlightTimeoutRef.current);
      highlightTimeoutRef.current = window.setTimeout(() => {
        setHighlightedBarnId(null);
      }, 2800);
    }
    barnSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleScrollToWorkbench = useCallback(() => {
    workbenchRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const getShortMissingLabel = (recipe: CraftRecipe): string => {
    if ((recipe.inputs.cowMilk || 0) > (farmState.inventory.cowMilk || 0)) {
      return 'Grab cow milk';
    }
    const firstMissing = Object.entries(recipe.inputs).find(
      ([resId, qty]) => (farmState.inventory[resId as FarmResourceId] || 0) < (qty || 1)
    );
    if (!firstMissing) return 'Ready to craft';
    const resId = firstMissing[0] as FarmResourceId;
    return `Need ${FARM_RESOURCES[resId].shortName.toLowerCase()}`;
  };

  // Detect if the active workbench recipe currently needs cow milk from Ev's Meadowfarm or honey from K. K.'s Beehives
  const activeNeedsCowMilk =
    (activeRecipe.inputs.cowMilk || 0) > (farmState.inventory.cowMilk || 0);
  const activeNeedsHoney =
    (activeRecipe.inputs.honey || 0) > (farmState.inventory.honey || 0);

  const handleResetFarm = () => {
    setFarmState({
      ...INITIAL_FARM_STATE,
      inventory: { ...INITIAL_FARM_INVENTORY },
      activeTimers: { ...INITIAL_PASSIVE_TIMERS },
    });
    setCraftTaps(0);
    setCompletedBatch(null);
  };

  return (
    <div className="space-y-7 pb-10">
      {/* 1. SUNLIT STORYBOOK FARMHOUSE HERO HEADER */}
      <section className="relative rounded-3xl overflow-hidden border-2 border-[#8c5a2b]/45 shadow-md bg-[#2b3d28]">
        <div className="relative h-52 sm:h-60 w-full">
          <img
            src={farmersHeroImg}
            alt="K. K.'s sunny dairy farmhouse kitchen overlooking a clover pasture with a dairy cow and white goat"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1f160d]/90 via-[#2a1f12]/42 to-transparent" />
          <div className="pointer-events-none absolute inset-0 farm-sunbeams opacity-60" />

          <div className="absolute inset-0 p-5 sm:p-7 flex flex-col justify-between">
            {/* Top row: Parchment & Soft Gold Mode Toggle + Sound/Reset Controls */}
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="inline-flex items-center gap-1.5 p-1 rounded-2xl farm-parchment-textured farm-gold-frame backdrop-blur-xs">
                <button
                  type="button"
                  onClick={() => {
                    setPlayMode('toddler');
                    setCraftTaps(0);
                    setCompletedBatch(null);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                    playMode === 'toddler'
                      ? 'bg-gradient-to-b from-[#d9f1dd] to-[#bde2c4] text-[#154025] border border-[#72a67a] shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]'
                      : 'text-[#5b3b1e] hover:bg-[#f6e8cc]/80 border border-transparent'
                  }`}
                >
                  <span>🌱 Little Helper</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                      playMode === 'toddler'
                        ? 'bg-[#fffdf6]/90 text-[#1d5431]'
                        : 'bg-[#efe1c6] text-[#6d4a28]'
                    }`}
                  >
                    Easy
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPlayMode('junior');
                    setCraftTaps(0);
                    setCompletedBatch(null);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                    playMode === 'junior'
                      ? 'bg-gradient-to-b from-[#feebb9] to-[#f7d586] text-[#593008] border border-[#ca8f32] shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]'
                      : 'text-[#5b3b1e] hover:bg-[#f6e8cc]/80 border border-transparent'
                  }`}
                >
                  <span>🌾 Junior Farmer</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsMuted((m) => !m)}
                  className="p-2 rounded-xl farm-parchment-textured farm-gold-frame hover:bg-[#fffaf0] text-[#3c2310] transition-colors cursor-pointer"
                  title={isMuted ? 'Unmute Farm Sounds' : 'Mute Farm Sounds'}
                  aria-label={isMuted ? 'Unmute Farm Sounds' : 'Mute Farm Sounds'}
                >
                  {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={handleResetFarm}
                  className="px-3 py-2 rounded-xl farm-parchment-textured farm-gold-frame hover:bg-[#fffaf0] text-[#3c2310] text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5"
                  title="Start a fresh morning on the farm"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Fresh Day</span>
                </button>
              </div>
            </div>

            {/* Bottom headline & clean unboxed farm stats */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="space-y-2 max-w-2xl">
                <HeroFriendsMedallion />
                <div className="space-y-1">
                  <h1 className="text-2xl sm:text-4xl font-bold text-[#fffcf5] font-storybook tracking-tight text-balance leading-tight drop-shadow-xs">
                    K. K.&apos;s Farmer&apos;s Kitchen
                  </h1>
                  <p className="text-xs sm:text-sm text-amber-50/95 leading-relaxed">
                    Churn fresh golden butter, mill Meadowfarm wheat into flour, and tend K. K.&apos;s Café beehives for sweet clover honey!
                  </p>
                </div>
              </div>

              <div className="flex items-center flex-wrap gap-3 sm:gap-4 text-xs sm:text-sm font-bold text-[#fffaf0] tabular-nums shrink-0 bg-[#2d1c0d]/65 backdrop-blur-xs px-4 py-2.5 rounded-2xl border border-amber-200/25">
                <span className="inline-flex items-center gap-1.5">
                  <Star className="w-4 h-4 text-amber-300 fill-amber-300" />
                  {farmState.stars} Stars
                </span>
                <span aria-hidden="true" className="text-amber-100/45">·</span>
                <span>{farmState.totalChurns} Butter Batches</span>
                <span aria-hidden="true" className="text-amber-100/45">·</span>
                <span className="text-amber-200">{farmState.honeyHarvests || 0} Honey Harvests</span>
                <span aria-hidden="true" className="hidden sm:inline text-amber-100/45">·</span>
                <span className="hidden sm:inline text-emerald-200">{farmState.zeroWasteSaves} Zero-Waste Saves</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ILLUSTRATED STORYBOOK BUTTER & DAIRY WORKBENCH — FRONT AND CENTER AT THE TOP */}
      <section
        ref={workbenchRef}
        className="relative rounded-3xl overflow-hidden border-2 border-[#b78249] shadow-md bg-[#faf1df]"
      >
        {/* Subtle sunlit barn-window light rays across the warm limewash plaster wall */}
        <div className="pointer-events-none absolute inset-0 farm-sunbeams opacity-75" />

        {/* Overhead Cedar Timber Beam with Hanging Dried Lavender, Sage, Chamomile & Rosemary */}
        <HangingDriedHerbsBeam
          variant="workbench"
          title="Making Butter & Kitchen Workbench"
          subtitle="Pick what to make, put each ingredient inside the churn or bowl, then churn, swirl, or press!"
          rightSlot={
            <div className="flex items-center gap-3 text-xs font-bold text-amber-100 tabular-nums">
              <span>🥛 {farmState.inventory.cowMilk} Cow Milk</span>
              <span aria-hidden="true" className="text-amber-200/50">·</span>
              <span>🧈 {farmState.inventory.butter} Butter</span>
              <span aria-hidden="true" className="text-amber-200/50">·</span>
              <span>🍯 {farmState.inventory.honey} Honey</span>
            </div>
          }
        />

        <div className="relative z-10 p-4 sm:p-6 pt-3 space-y-5">
          {/* Milk / Honey Needed Notification Bar right at the top of the Workbench */}
          {!completedBatch && (activeNeedsCowMilk || activeNeedsHoney) && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-[#fff6dc] border-2 border-[#d99b38] px-4 py-3 shadow-xs">
              <div className="text-xs sm:text-sm font-bold text-[#4a2a0b]">
                {activeNeedsCowMilk
                  ? `🥛 You need Fresh Cow Milk for ${activeRecipe.name}! Unpack a chilled bottle from Ev's Meadowfarm Delivery Porch below.`
                  : `🍯 You need Golden Clover Honey for ${activeRecipe.name}! Visit K. K.'s Café Beehives below.`}
              </div>
              <button
                type="button"
                onClick={() => handleGoToBarn(activeNeedsCowMilk ? 'cowMilk' : 'honey')}
                className="self-start sm:self-center px-3.5 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-extrabold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {activeNeedsCowMilk ? '🥛 Grab Meadowfarm Milk ↓' : "🐝 Visit K. K.'s Beehives ↓"}
              </button>
            </div>
          )}

          {/* Soft Sage Gingham Cloth Runner holding Parchment & Soft-Gold Recipe Cards */}
          <div className="farm-gingham-sage rounded-2xl border border-[#a9b99e] p-2.5 sm:p-3 shadow-xs">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {CRAFT_RECIPES.map((recipe) => {
                const selected = recipe.id === activeRecipe.id;
                const ready = hasIngredientsFor(recipe);
                const stock = farmState.inventory[recipe.id] || 0;
                const medallionClass =
                  RECIPE_PASTEL_MEDALLIONS[recipe.id] || 'bg-[#fdf0cc] border-[#e0ba6c]';
                return (
                  <button
                    key={recipe.id}
                    type="button"
                    onClick={() => handleSelectCraft(recipe.id)}
                    className={`relative p-2.5 rounded-2xl text-left transition-all cursor-pointer flex flex-col justify-between gap-1.5 ${
                      selected
                        ? 'farm-parchment-textured farm-gold-frame ring-2 ring-[#f1cf80]/90 -translate-y-0.5'
                        : ready
                        ? 'farm-parchment-textured border border-[#dab574] hover:border-[#c99238] hover:-translate-y-0.5 shadow-xs'
                        : 'bg-[#f8efe0]/92 border border-[#d9c19c] opacity-90 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span
                        className={`w-8 h-8 rounded-xl border flex items-center justify-center text-base leading-none shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] ${medallionClass}`}
                      >
                        {recipe.emoji}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold tabular-nums border ${
                          stock > 0
                            ? 'bg-[#fdf0c9] border-[#dfb862] text-[#6d3e09]'
                            : 'bg-[#f5ead6] border-[#d9c29c] text-[#7a5a3a]'
                        }`}
                      >
                        {selected ? '✦ ' : ''}
                        {stock}
                      </span>
                    </div>
                    <div className="text-[13px] font-bold text-[#351e0e] font-storybook leading-tight truncate">
                      {FARM_RESOURCES[recipe.id].shortName}
                    </div>
                    <div className="flex items-center">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border truncate max-w-full ${
                          ready
                            ? 'bg-[#dff2e2] border-[#9ac3a1] text-[#1a4b2c]'
                            : 'bg-[#fde9d2] border-[#e3b482] text-[#7c3e12]'
                        }`}
                      >
                        {ready ? 'Ready to craft' : getShortMissingLabel(recipe)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* LIVE TACTILE INTERACTIVE STATION ON SUNLIT WOOD-GRAIN COUNTERTOP */}
          <InteractiveCraftStation
            recipe={activeRecipe}
            playMode={playMode}
            canCraft={canCraftSelected}
            craftTaps={craftTaps}
            requiredTaps={requiredTaps}
            inventory={farmState.inventory}
            completedBatch={completedBatch}
            onDismissCompleted={() => setCompletedBatch(null)}
            onProgressStep={handleCraftStep}
            onPlaySound={playSound}
            onGoToBarn={handleGoToBarn}
            onJumpToRecipe={handleSelectCraft}
          />

          {/* COZY RUSTIC WOODEN PANTRY HEADER & BASKET HARVESTS */}
          <div className="pt-2 space-y-2.5">
            <RusticPantryShelfHeader cowMilkCount={farmState.inventory.cowMilk} />

            {/* Meadowfarm Basket Harvest Shelf (shows redeemed crops & orchard goodies + Merino Wool Ribbon badge) */}
            {(farmState.woolRibbonUnlocked ||
              (farmState.inventory.duckEggs || 0) > 0 ||
              (farmState.inventory.strawberries || 0) > 0 ||
              (farmState.inventory.apples || 0) > 0 ||
              (farmState.inventory.sweetCorn || 0) > 0 ||
              (farmState.inventory.lettuce || 0) > 0 ||
              (farmState.inventory.carrots || 0) > 0 ||
              (farmState.inventory.tomatoes || 0) > 0 ||
              (farmState.inventory.pumpkin || 0) > 0 ||
              (farmState.inventory.sweetPeas || 0) > 0 ||
              (farmState.inventory.blueberries || 0) > 0 ||
              (farmState.inventory.sunflowerSeeds || 0) > 0) && (
              <div className="pt-1 flex flex-wrap items-center gap-1.5 text-[11px] font-bold text-[#4a2e14]">
                <span className="font-storybook text-xs mr-1">Basket Harvests:</span>
                {farmState.woolRibbonUnlocked && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#fae6ee] border border-[#dfb0c2] text-[#7a2346]">
                    🧶 Merino Wool Ribbon
                  </span>
                )}
                {(
                  [
                    'duckEggs',
                    'strawberries',
                    'apples',
                    'sweetCorn',
                    'lettuce',
                    'carrots',
                    'tomatoes',
                    'pumpkin',
                    'sweetPeas',
                    'blueberries',
                    'sunflowerSeeds',
                  ] as FarmResourceId[]
                ).map((id) => {
                  const qty = farmState.inventory[id] || 0;
                  if (qty <= 0) return null;
                  return (
                    <span
                      key={id}
                      className="px-2 py-0.5 rounded-full bg-[#fffdf7] border border-[#dab574] tabular-nums"
                    >
                      {FARM_RESOURCES[id].emoji} {qty} {FARM_RESOURCES[id].shortName}
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 3. STONE-GROUND WHEAT MILL & HONEY TREATS */}
      <WheatMillAndCulturedWorkbench
        inventory={farmState.inventory}
        millGrinds={farmState.millGrinds || 0}
        starlightTreatUnlocked={Boolean(farmState.starlightTreatUnlocked)}
        onMillWheat={handleMillWheat}
        onCraftBonusTreat={handleCraftBonusTreat}
        onGoToPorch={handleGoToBarn}
      />

      {/* 4. RESOURCEFUL DAIRY FARM DISCOVERY GUIDE — STORYBOOK FARM ALMANAC */}
      <section className="rounded-3xl overflow-hidden farm-parchment-textured farm-gold-frame">
        <GinghamClothTrim tone="rose" />
        <div className="p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <div className="w-13 h-13 rounded-2xl overflow-hidden border-2 border-[#d1a24e] shrink-0 shadow-xs">
                <img
                  src={farmChurnImg}
                  alt="Wooden butter churn with golden butter curls and buttermilk"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-bold text-[#38210f] font-storybook">
                  How a Resourceful Farm Uses Every Drop
                </h2>
                <p className="text-xs sm:text-sm text-[#634326]">
                  Explore how K. K. turns fresh cow milk, butter, buttermilk, wheat, and honey into farm-fresh treats with zero waste.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowGuide((g) => !g)}
              className="px-4 py-2 rounded-xl bg-[#fdf0c9] hover:bg-[#fae4a7] border border-[#dfb761] text-[#552f09] text-xs font-extrabold transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 self-start sm:self-center shadow-xs"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{showGuide ? 'Hide Farm Guide' : 'Read Farm Guide'}</span>
            </button>
          </div>

          {showGuide && (
            <div className="mt-5 pt-5 border-t border-[#dec196] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {CRAFT_RECIPES.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-2xl farm-parchment-textured farm-gold-frame flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="text-sm font-bold text-[#38210f] font-storybook">
                      {item.emoji} {item.name}
                    </div>
                    <p className="text-xs text-[#614227] leading-relaxed">{item.farmFact}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      handleSelectCraft(item.id);
                      handleScrollToWorkbench();
                    }}
                    className="text-xs font-bold text-amber-800 hover:text-amber-950 text-left cursor-pointer"
                  >
                    Craft this now →
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. K. K.'S CAFÉ BEEKEEPING YARD & EV'S MEADOWFARM MORNING DELIVERY PORCH */}
      <section
        ref={barnSectionRef}
        className="relative rounded-3xl overflow-hidden border-2 border-[#8c5729] shadow-md bg-[#f5e7ce] scroll-mt-4"
      >
        {/* Illustrated Sunlit Wooden Apiary & Porch Backdrop */}
        <img
          src={farmBarnBackdrop}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center opacity-50"
        />
        {/* Warm golden sunlight readability wash + sunlit window light rays */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#3d230e]/20 via-[#faf0d7]/74 to-[#f7e7c5]/90" />
        <div className="pointer-events-none absolute inset-0 farm-sunbeams opacity-90" />

        {/* Cedar Rafter Beam with Hanging Wildflowers, Wheat & Herbs */}
        <HangingDriedHerbsBeam
          variant="barn"
          title="K. K.'s Café Beehives & Meadowfarm Porch"
          subtitle="We keep the bees and harvest golden clover honey right here at K. K.'s Café, while fresh milk & eggs arrive from Ev's Meadowfarm!"
          rightSlot={
            <button
              type="button"
              onClick={handleScrollToWorkbench}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                canCraftSelected
                  ? 'bg-emerald-800 hover:bg-emerald-900 text-white border-emerald-950/30 shadow-xs'
                  : 'bg-[#fffaf0]/92 hover:bg-[#fffaf0] text-[#3c2310] border-[#cfa876]'
              }`}
            >
              {canCraftSelected
                ? `Ready for ${activeRecipe.emoji} ${FARM_RESOURCES[activeRecipe.id].shortName} ↑`
                : 'Back to Workbench ↑'}
            </button>
          }
        />

        <div className="relative z-10 p-4 sm:p-6 pt-3 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* K. K.'s Café Beekeeping Apiary (Clover Beehives & Golden Honey Spinner) */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Station 1: K. K.'s Clover Beehives */}
            <div
              className={`relative rounded-2xl border-2 overflow-hidden farm-parchment-textured flex flex-col transition-all shadow-sm ${
                highlightedBarnId === 'honey' || highlightedBarnId === 'rawHoneycomb'
                  ? 'border-amber-500 ring-4 ring-amber-300/80'
                  : 'border-[#9e6632]'
              }`}
            >
              <div className="farm-wood-beam px-3.5 py-1.5 flex items-center justify-between text-[11px] font-bold text-amber-100">
                <span>K. K.&apos;s Café Apiary</span>
                <span className="tabular-nums">
                  🐝 {farmState.inventory.rawHoneycomb || 0} comb · 🍯 {farmState.inventory.honey}
                </span>
              </div>
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#f8edd0]">
                <CloverBeehiveIllustration
                  isHarvestPulse={apiaryPulse === 'hive'}
                  honeyCount={farmState.inventory.honey}
                />
                {apiaryFloat?.station === 'hive' && (
                  <span
                    key={apiaryFloat.key}
                    className="pointer-events-none absolute top-3 right-3 px-2.5 py-1 rounded-xl bg-amber-700 text-white text-xs font-extrabold shadow-md animate-bounce"
                  >
                    {apiaryFloat.text}
                  </span>
                )}
              </div>
              <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5">
                <div>
                  <h3 className="text-base font-bold text-[#38210f] font-storybook">
                    K. K.&apos;s Clover Beehives
                  </h3>
                  <p className="text-xs text-[#664629] mt-0.5">
                    Play the Dodge the Bees task to catch golden Clover Honey &amp; fresh Honeycomb!
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowBeeDodgeGame(true)}
                  className="w-full py-2.5 px-4 bg-amber-700 hover:bg-amber-800 active:scale-97 text-white rounded-xl text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap shadow-xs"
                >
                  🐝 Dodge Bees &amp; Gather Honey!
                </button>
              </div>
            </div>

            {/* Station 2: K. K.'s Golden Honey Spinner */}
            <div
              className={`relative rounded-2xl border-2 overflow-hidden farm-parchment-textured flex flex-col transition-all shadow-sm ${
                highlightedBarnId === 'honey' || highlightedBarnId === 'beeswax'
                  ? 'border-amber-500 ring-4 ring-amber-300/80'
                  : 'border-[#9e6632]'
              }`}
            >
              <div className="farm-wood-beam px-3.5 py-1.5 flex items-center justify-between text-[11px] font-bold text-amber-100">
                <span>K. K.&apos;s Honey House</span>
                <span className="tabular-nums">🕯️ {farmState.inventory.beeswax || 0} beeswax</span>
              </div>
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#f8edd0]">
                <HoneySpinnerIllustration
                  isHarvestPulse={apiaryPulse === 'spinner'}
                  honeyCount={farmState.inventory.honey}
                />
                {apiaryFloat?.station === 'spinner' && (
                  <span
                    key={apiaryFloat.key}
                    className="pointer-events-none absolute top-3 right-3 px-2.5 py-1 rounded-xl bg-emerald-800 text-white text-xs font-extrabold shadow-md animate-bounce"
                  >
                    {apiaryFloat.text}
                  </span>
                )}
              </div>
              <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5">
                <div>
                  <h3 className="text-base font-bold text-[#38210f] font-storybook">
                    Golden Honeycomb Spinner
                  </h3>
                  <p className="text-xs text-[#664629] mt-0.5">
                    Spin Spun Golden Honey &amp; save Golden Beeswax — leaving plenty for the bees!
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleHarvestHoney('spinner', 2)}
                  className="w-full py-2.5 px-4 bg-emerald-800 hover:bg-emerald-900 active:scale-97 text-white rounded-xl text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap shadow-xs"
                >
                  🍯 Spin Honey (+2) &amp; Beeswax (+1)
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Ev's Meadowfarm Morning Delivery Porch & Saved Buttermilk */}
          <div className="lg:col-span-5 space-y-4">
            {/* Ev's Meadowfarm Morning Delivery Porch (Cow Milk, Wheat Berries & Farm Eggs — no goat milk or cream) */}
            <div className="rounded-2xl farm-parchment-textured farm-gold-frame backdrop-blur-xs p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#3c2310]">
                <span className="font-storybook text-sm">Ev&apos;s Meadowfarm Porch</span>
                <span className="text-[#7c5634] font-semibold">Tap to unpack</span>
              </div>
              <p className="text-[11px] text-[#6b4a2b] leading-snug">
                Fresh cow milk, wheat berries &amp; farm eggs delivered from Eva&apos;s farm!
              </p>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'cowMilk', label: 'Cow Milk', sub: "Ev's Meadowfarm", emoji: '🥛' },
                    { id: 'wheatBerries', label: 'Wheat Berries', sub: "Ev's Meadowfarm", emoji: '🌾' },
                    { id: 'eggs', label: 'Farm Eggs', sub: "Ev's Meadowfarm", emoji: '🥚' },
                  ] as { id: FarmResourceId; label: string; sub: string; emoji: string }[]
                ).map((crate) => (
                  <button
                    key={crate.id}
                    type="button"
                    onClick={() => handleCollectResource(crate.id, 1)}
                    className={`relative p-2.5 rounded-xl border text-left transition-all cursor-pointer active:scale-95 ${
                      highlightedBarnId === crate.id
                        ? 'bg-[#fff6dc] border-amber-500 ring-2 ring-amber-300'
                        : barnPulse === crate.id
                        ? 'bg-[#fff6dc] border-[#b77424]'
                        : 'bg-[#fffdf8] hover:bg-[#fff7e4] border-[#d3b286]'
                    }`}
                  >
                    {barnFloat?.id === crate.id && (
                      <span
                        key={barnFloat.key}
                        className="pointer-events-none absolute -top-2.5 right-1.5 px-1.5 py-0.5 rounded-lg bg-emerald-800 text-white text-[10px] font-extrabold shadow-xs animate-bounce"
                      >
                        +1
                      </span>
                    )}
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-lg leading-none">{crate.emoji}</span>
                      <span className="px-1.5 py-0.5 rounded-full text-[10px] font-extrabold tabular-nums bg-[#fdf0c9] border border-[#dfb862] text-[#6d3e09]">
                        {farmState.inventory[crate.id] || 0}
                      </span>
                    </div>
                    <div className="text-[11px] font-extrabold text-[#38210f] mt-1 leading-tight truncate">
                      {crate.label}
                    </div>
                    <div className="text-[10px] font-semibold text-[#755233] mt-0.5 truncate">
                      {crate.sub}
                    </div>
                  </button>
                ))}
              </div>
              <div className="h-2.5 rounded-full farm-wood-shelf border border-[#7c481c]/70" />
            </div>

            {/* Saved Zero-Waste Buttermilk Shortcut */}
            <div className="rounded-2xl farm-gingham-sage border-2 border-[#8ca991] p-3.5 space-y-2.5 shadow-sm">
              <div className="flex items-center justify-between text-xs font-extrabold text-[#1e462b]">
                <span className="inline-flex items-center gap-1.5">
                  <Sprout className="w-4 h-4 text-emerald-700" />
                  Saved When Making Butter
                </span>
                <span className="text-[11px] font-semibold text-emerald-800">Zero Waste!</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  handleSelectCraft('biscuitBatter');
                  handleScrollToWorkbench();
                }}
                className="w-full p-3 rounded-xl bg-[#fffdf8]/95 hover:bg-[#fffaf0] border border-[#9db9a1] text-left transition-colors cursor-pointer shadow-xs flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-xl">🫙</span>
                  <div>
                    <div className="text-xs font-extrabold text-[#38210f]">Tangy Buttermilk</div>
                    <div className="text-[11px] text-[#634326]">Saved from churning butter → Make Pancakes!</div>
                  </div>
                </div>
                <span className="text-base font-extrabold text-emerald-900 tabular-nums px-2.5 py-1 rounded-full bg-[#dff2e2] border border-[#98c2a0]">
                  {farmState.inventory.buttermilk}
                </span>
              </button>
              <div className="h-2.5 rounded-full farm-wood-shelf border border-[#7c481c]/70" />
            </div>
          </div>

          {/* 4-Emoji Farm Basket Code Redeemer Wooden Mailbox right on Ev's Meadowfarm Porch */}
          <div className="lg:col-span-12">
            <FarmBasketMailbox
              basketsRedeemed={farmState.basketsRedeemed || 0}
              woolRibbonUnlocked={Boolean(farmState.woolRibbonUnlocked)}
              starlightTreatUnlocked={Boolean(farmState.starlightTreatUnlocked)}
              onRedeemBasket={handleRedeemBasket}
            />
          </div>
        </div>
      </section>

      {/* 5. PURELY VISUAL STORYBOOK TIE-IN TO EV'S MEADOWFARM (EVA, K. K., BUTTERCUP & DAISY) */}
      <MeadowfarmStorybookTieIn />

      {/* Dodge the Bees Honey Harvest Task Modal */}
      <BeeDodgeHoneyModal
        isOpen={showBeeDodgeGame}
        playMode={playMode}
        onClose={() => setShowBeeDodgeGame(false)}
        onHarvestComplete={handleBeeDodgeComplete}
        onPlaySound={playSound}
      />
    </div>
  );
};
