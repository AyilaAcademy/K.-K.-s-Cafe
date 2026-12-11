import React, { useState, useRef, useEffect, useCallback } from 'react';
import { CraftRecipe, FARM_RESOURCES, FarmPlayMode, FarmResourceId } from './farmData';
import farmWorkbenchBackdrop from '../../assets/images/farm_workbench_backdrop_1796203113907.jpg';
import farmWoodCounterImg from '../../assets/images/farm_wood_counter_1796203113938.jpg';

export interface CompletedBatchInfo {
  recipe: CraftRecipe;
  cheer: string;
  key: number;
}

interface InteractiveCraftStationProps {
  recipe: CraftRecipe;
  playMode: FarmPlayMode;
  canCraft: boolean;
  craftTaps: number;
  requiredTaps: number;
  inventory: Record<FarmResourceId, number>;
  completedBatch?: CompletedBatchInfo | null;
  onDismissCompleted?: () => void;
  onProgressStep: () => void;
  onPlaySound: (type: 'pour' | 'churn' | 'swirl' | 'press') => void;
  onGoToBarn?: (highlightId?: FarmResourceId) => void;
  onJumpToRecipe?: (recipeId: FarmResourceId) => void;
}

interface Droplet {
  id: number;
  x: number;
  y: number;
  color: string;
}

const CompletedCraftIllustration: React.FC<{ recipeId: FarmResourceId }> = ({ recipeId }) => {
  return (
    <svg
      viewBox="0 0 240 200"
      role="img"
      aria-label={`Completed ${FARM_RESOURCES[recipeId].name}`}
      className="w-56 h-48 sm:w-60 sm:h-52 select-none"
    >
      <defs>
        <radialGradient id="comp-golden-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fef08a" stopOpacity="0.92" />
          <stop offset="52%" stopColor="#fde68a" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="comp-butter-top" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="55%" stopColor="#fef08a" />
          <stop offset="100%" stopColor="#fde047" />
        </linearGradient>
        <linearGradient id="comp-butter-front" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="100%" stopColor="#eab308" />
        </linearGradient>
        <linearGradient id="comp-butter-side" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#eab308" />
          <stop offset="100%" stopColor="#ca8a04" />
        </linearGradient>
        <linearGradient id="comp-ceramic" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="65%" stopColor="#f5efe4" />
          <stop offset="100%" stopColor="#dfd3be" />
        </linearGradient>
        <linearGradient id="comp-wood" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#c78542" />
          <stop offset="50%" stopColor="#a76325" />
          <stop offset="100%" stopColor="#854a18" />
        </linearGradient>
        <filter id="comp-soft-shadow" x="-15%" y="-15%" width="130%" height="135%">
          <feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#4a280b" floodOpacity="0.22" />
        </filter>
      </defs>

      {/* Pulsing golden cream aura behind finished treat */}
      <circle cx="118" cy="108" r="84" fill="url(#comp-golden-glow)" className="anim-farm-glow" />
      <ellipse cx="118" cy="176" rx="88" ry="12" fill="rgba(94, 48, 14, 0.2)" />

      {/* Gently floating storybook sparkles */}
      <g fill="#f59e0b" pointerEvents="none">
        <path className="anim-farm-sparkle" d="M38 44 L41 52 L49 55 L41 58 L38 66 L35 58 L27 55 L35 52 Z" />
        <path className="anim-farm-sparkle-delay-1" d="M198 32 L200.5 39 L207.5 41.5 L200.5 44 L198 51 L195.5 44 L188.5 41.5 L195.5 39 Z" />
        <path className="anim-farm-sparkle-delay-2" d="M124 22 L125.8 27 L131 28.8 L125.8 30.6 L124 35.6 L122.2 30.6 L117 28.8 L122.2 27 Z" fill="#fde047" />
        <circle className="anim-farm-sparkle-delay-1" cx="66" cy="30" r="3.2" fill="#fbbf24" />
        <circle className="anim-farm-sparkle-delay-2" cx="212" cy="76" r="2.8" fill="#fbbf24" />
      </g>

      {/* COMPLETED GOLDEN BUTTER ON CERAMIC BUTTER DISH + SAVED BUTTERMILK JAR */}
      {recipeId === 'butter' && (
        <g filter="url(#comp-soft-shadow)">
          {/* Saved Tangy Buttermilk glass jar tucked on the right */}
          <g transform="translate(158, 70)">
            <rect x="6" y="16" width="44" height="64" rx="12" fill="url(#comp-ceramic)" stroke="#6c3e18" strokeWidth="2.3" />
            <rect x="11" y="29" width="34" height="46" rx="7" fill="#fffbeb" />
            <rect x="14" y="8" width="28" height="10" rx="4" fill="#c7792b" stroke="#6c3e18" strokeWidth="2" />
            <line x1="8" y1="22" x2="48" y2="22" stroke="#9d581c" strokeWidth="2" />
            <line x1="15" y1="26" x2="15" y2="68" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" opacity="0.85" />
            <rect x="13" y="42" width="30" height="16" rx="4" fill="#fef3c7" stroke="#c7792b" strokeWidth="1.4" />
            <text x="28" y="53" textAnchor="middle" fontSize="8" fontWeight="800" fill="#6c3e18">
              MILK
            </text>
          </g>

          {/* Farmhouse oval ceramic butter dish */}
          <ellipse cx="106" cy="154" rx="84" ry="24" fill="url(#comp-ceramic)" stroke="#8b7355" strokeWidth="2.8" />
          <ellipse cx="106" cy="151" rx="72" ry="17" fill="#fdfaf2" stroke="#d9cbb8" strokeWidth="1.8" />
          {/* Hand-painted sage farmhouse rim band */}
          <ellipse cx="106" cy="154" rx="78" ry="20" fill="none" stroke="#4d8560" strokeWidth="1.8" strokeDasharray="6 4" opacity="0.65" />

          {/* Main 3D Hand-Churned Golden Butter Block */}
          <polygon points="56,102 126,86 154,104 84,120" fill="url(#comp-butter-top)" stroke="#b47b08" strokeWidth="2.4" strokeLinejoin="round" />
          <polygon points="56,102 84,120 84,154 56,136" fill="url(#comp-butter-front)" stroke="#b47b08" strokeWidth="2.4" strokeLinejoin="round" />
          <polygon points="84,120 154,104 154,138 84,154" fill="url(#comp-butter-side)" stroke="#925e07" strokeWidth="2.4" strokeLinejoin="round" />

          {/* Glossy cream butter highlights */}
          <path d="M72 103 L118 93" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" opacity="0.9" />
          <path d="M92 126 L116 120" stroke="#fef9c3" strokeWidth="2.6" strokeLinecap="round" opacity="0.75" />

          {/* Fresh Butter Curl sitting on top */}
          <path
            d="M95 96 C92 84, 108 78, 114 88 C118 95, 107 103, 100 98 C96 95, 102 89, 106 92"
            fill="url(#comp-butter-top)"
            stroke="#b47b08"
            strokeWidth="2.2"
            strokeLinecap="round"
          />

          {/* Freshly sliced golden butter pat resting in front */}
          <g transform="translate(22, 134) rotate(-8)">
            <polygon points="10,12 36,6 48,14 22,20" fill="url(#comp-butter-top)" stroke="#b47b08" strokeWidth="2" strokeLinejoin="round" />
            <polygon points="10,12 22,20 22,30 10,22" fill="url(#comp-butter-front)" stroke="#b47b08" strokeWidth="2" strokeLinejoin="round" />
            <polygon points="22,20 48,14 48,24 22,30" fill="url(#comp-butter-side)" stroke="#925e07" strokeWidth="2" strokeLinejoin="round" />
          </g>
        </g>
      )}

      {/* COMPLETED AGED COW CHEESE WHEEL + WEDGE */}
      {recipeId === 'cowCheese' && (
        <g filter="url(#comp-soft-shadow)">
          <ellipse cx="116" cy="158" rx="88" ry="20" fill="url(#comp-wood)" stroke="#623613" strokeWidth="2.8" />
          <ellipse cx="116" cy="154" rx="80" ry="15" fill="#d9944c" />

          <path d="M52 104 L52 146 A60 18 0 0 0 166 150 L166 108 Z" fill="url(#comp-butter-side)" stroke="#925e07" strokeWidth="2.6" />
          <ellipse cx="109" cy="105" rx="57" ry="19" fill="url(#comp-butter-top)" stroke="#925e07" strokeWidth="2.6" />
          <path d="M74 100 Q108 92 142 100" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.65" />
          <circle cx="80" cy="134" r="6" fill="#a16207" opacity="0.48" />
          <circle cx="112" cy="142" r="7.5" fill="#a16207" opacity="0.48" />
          <circle cx="144" cy="132" r="5" fill="#a16207" opacity="0.48" />
          <ellipse cx="102" cy="102" rx="7" ry="3.5" fill="#eab308" opacity="0.55" />
          <ellipse cx="132" cy="107" rx="5" ry="2.5" fill="#eab308" opacity="0.55" />

          <polygon points="122,126 184,136 146,162" fill="url(#comp-butter-top)" stroke="#925e07" strokeWidth="2.3" strokeLinejoin="round" />
          <polygon points="122,126 146,162 146,178 122,146" fill="url(#comp-butter-front)" stroke="#925e07" strokeWidth="2.3" strokeLinejoin="round" />
          <polygon points="146,162 184,136 184,154 146,178" fill="url(#comp-butter-side)" stroke="#925e07" strokeWidth="2.3" strokeLinejoin="round" />
          <circle cx="164" cy="158" r="4" fill="#925e07" opacity="0.42" />
        </g>
      )}

      {/* COMPLETED CREAMY HERB GOAT CHEESE LOG */}
      {recipeId === 'goatCheese' && (
        <g filter="url(#comp-soft-shadow)">
          <rect x="34" y="138" width="172" height="28" rx="14" fill="url(#comp-wood)" stroke="#623613" strokeWidth="2.8" />
          <rect x="44" y="142" width="152" height="16" rx="8" fill="#d9944c" />

          <rect x="52" y="94" width="102" height="52" rx="22" fill="url(#comp-ceramic)" stroke="#8b7a68" strokeWidth="2.6" />
          <ellipse cx="152" cy="120" rx="14" ry="26" fill="#f6f1e7" stroke="#8b7a68" strokeWidth="2.4" />
          <path d="M68 103 L134 103" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.85" />

          <g fill="#2e7d53">
            <circle cx="76" cy="112" r="3" />
            <circle cx="96" cy="106" r="2.8" />
            <circle cx="118" cy="114" r="3.2" />
            <circle cx="88" cy="128" r="2.6" />
            <circle cx="130" cy="126" r="2.5" />
            <circle cx="106" cy="122" r="2.5" fill="#4aa070" />
          </g>

          <ellipse cx="176" cy="138" rx="18" ry="12" fill="url(#comp-ceramic)" stroke="#8b7a68" strokeWidth="2.3" />
          <circle cx="172" cy="137" r="2" fill="#2e7d53" />
          <circle cx="181" cy="139" r="2" fill="#4aa070" />

          <path d="M98 94 Q106 72 126 70" fill="none" stroke="#2d6a47" strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="108" cy="82" rx="8" ry="4" transform="rotate(-30 108 82)" fill="#4aa070" stroke="#2d6a47" strokeWidth="1.5" />
          <ellipse cx="122" cy="74" rx="8" ry="4" transform="rotate(-12 122 74)" fill="#6ec292" stroke="#2d6a47" strokeWidth="1.5" />
        </g>
      )}

      {/* COMPLETED WHIPPED CREAM / RICOTTA / HONEY BUTTER / YOGURT / BATTER */}
      {recipeId !== 'butter' && recipeId !== 'cowCheese' && recipeId !== 'goatCheese' && (
        <g filter="url(#comp-soft-shadow)">
          <path
            d="M54 106 Q58 168 120 172 Q182 168 186 106 Z"
            fill={recipeId === 'honeyButter' ? '#fdecc4' : 'url(#comp-ceramic)'}
            stroke="#6e5641"
            strokeWidth="2.8"
          />
          {/* Hand-painted sage pottery stripe */}
          <path d="M58 134 Q120 144 182 134 L180 143 Q120 153 60 143 Z" fill="#63906e" opacity="0.72" />
          <ellipse cx="120" cy="106" rx="66" ry="15" fill="#e9dfd0" stroke="#6e5641" strokeWidth="2.4" />

          <path
            d="M66 106 C68 78, 92 72, 102 84 C112 60, 142 62, 146 84 C164 76, 174 90, 174 106 Z"
            fill={
              recipeId === 'honeyButter'
                ? 'url(#comp-butter-top)'
                : recipeId === 'biscuitBatter'
                ? '#fef08a'
                : recipeId === 'yogurt'
                ? '#fefce8'
                : '#ffffff'
            }
            stroke={recipeId === 'honeyButter' ? '#b47b08' : '#a89a87'}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />

          {(recipeId === 'yogurt' || recipeId === 'honeyButter') && (
            <path
              d="M90 88 Q106 104 120 88 Q134 104 150 90"
              fill="none"
              stroke="#d97706"
              strokeWidth="5"
              strokeLinecap="round"
            />
          )}

          {recipeId === 'ricotta' && (
            <ellipse cx="122" cy="78" rx="10" ry="5" transform="rotate(-15 122 78)" fill="#4aa070" stroke="#2d6a47" strokeWidth="1.5" />
          )}

          {recipeId === 'biscuitBatter' && (
            <g fill="#f59e0b" opacity="0.65">
              <circle cx="96" cy="96" r="4" />
              <circle cx="136" cy="94" r="3.5" />
              <circle cx="118" cy="84" r="3" />
            </g>
          )}
        </g>
      )}
    </svg>
  );
};

export const InteractiveCraftStation: React.FC<InteractiveCraftStationProps> = ({
  recipe,
  playMode,
  canCraft,
  craftTaps,
  requiredTaps,
  inventory,
  completedBatch,
  onDismissCompleted,
  onProgressStep,
  onPlaySound,
  onGoToBarn,
  onJumpToRecipe,
}) => {
  // Phase 1: Put each required ingredient into the vessel one by one!
  const [addedCounts, setAddedCounts] = useState<Partial<Record<FarmResourceId, number>>>({});
  const [pouringIngredient, setPouringIngredient] = useState<FarmResourceId | null>(null);

  // Interactive gesture states
  const [dasherOffset, setDasherOffset] = useState(0); // 0 (top) to 38 (bottom)
  const [wheelAngle, setWheelAngle] = useState(0); // degrees for cheese press / whisk orbit
  const [squeezeScale, setSqueezeScale] = useState(1);
  const [droplets, setDroplets] = useState<Droplet[]>([]);
  const [gestureHint, setGestureHint] = useState<string>('');

  const svgRef = useRef<SVGSVGElement | null>(null);
  const draggingRef = useRef(false);
  const dragTriggeredStepRef = useRef(false);
  const dasherOffsetRef = useRef(0);
  const lastYRef = useRef(0);
  const pumpPhaseRef = useRef<'up' | 'down'>('up');
  const lastAngleRef = useRef<number | null>(null);
  const angleAccumRef = useRef(0);
  const dropletIdRef = useRef(1);
  const resetAnimTimeoutRef = useRef<number | null>(null);
  const pourTimeoutRef = useRef<number | null>(null);

  const requiredEntries = Object.entries(recipe.inputs).filter(
    ([, qty]) => (qty || 0) > 0
  ) as [FarmResourceId, number][];
  const totalRequiredUnits = requiredEntries.reduce((sum, [, qty]) => sum + qty, 0);
  const addedUnits = requiredEntries.reduce(
    (sum, [id, qty]) => sum + Math.min(qty, addedCounts[id] || 0),
    0
  );
  const allIngredientsAdded =
    requiredEntries.length > 0 &&
    requiredEntries.every(([id, qty]) => (addedCounts[id] || 0) >= qty);
  const nextUnaddedEntry = requiredEntries.find(
    ([id, qty]) => (addedCounts[id] || 0) < qty
  );

  // Keep existing variable name semantics for SVG illumination once at least 1 ingredient is inside
  const isPoured = allIngredientsAdded;
  const hasAnyInside = addedUnits > 0;
  const pourAnimating = pouringIngredient !== null;

  // Reset added ingredients & gesture state when switching recipes or completing a batch
  useEffect(() => {
    if (craftTaps === 0) {
      setAddedCounts({});
      setPouringIngredient(null);
      setDasherOffset(0);
      dasherOffsetRef.current = 0;
      setWheelAngle(0);
      setSqueezeScale(1);
      setGestureHint('');
      angleAccumRef.current = 0;
      pumpPhaseRef.current = 'up';
    }
  }, [recipe.id, craftTaps]);

  useEffect(() => {
    return () => {
      if (resetAnimTimeoutRef.current) window.clearTimeout(resetAnimTimeoutRef.current);
      if (pourTimeoutRef.current) window.clearTimeout(pourTimeoutRef.current);
    };
  }, []);

  const stageIdx = Math.min(
    3,
    craftTaps === 0 ? 0 : Math.floor((craftTaps / requiredTaps) * 3.1)
  );
  const progressPct = Math.min(100, Math.round((craftTaps / requiredTaps) * 100));

  const getStageFill = () => {
    if (recipe.id === 'butter') return ['#fffbeb', '#fef3c7', '#fde047', '#f59e0b'][stageIdx];
    if (recipe.id === 'cowCheese') return ['#fffbeb', '#fef08a', '#facc15', '#eab308'][stageIdx];
    if (recipe.id === 'honeyButter') return ['#fef3c7', '#fde68a', '#fbbf24', '#f59e0b'][stageIdx];
    return ['#ffffff', '#fef9c3', '#fde68a', '#fbbf24'][stageIdx];
  };

  const spawnSplash = useCallback((color: string) => {
    const id = dropletIdRef.current++;
    const x = 75 + Math.random() * 70;
    const y = 62 + Math.random() * 24;
    setDroplets((prev) => [...prev.slice(-5), { id, x, y, color }]);
    window.setTimeout(() => {
      setDroplets((prev) => prev.filter((d) => d.id !== id));
    }, 360);
  }, []);

  const getIngredientPourColor = (resId: FarmResourceId | null): string => {
    if (resId === 'honey') return '#f59e0b';
    if (resId === 'butter') return '#fde047';
    if (resId === 'eggs') return '#facc15';
    return '#fffdf0';
  };

  // Step 1: Put a specific ingredient visibly into the churn / bowl / press
  const handlePutIngredientIn = useCallback(
    (resId: FarmResourceId) => {
      if (!canCraft) return;
      const targetQty = recipe.inputs[resId] || 0;
      const currentQty = addedCounts[resId] || 0;
      if (currentQty >= targetQty) return;

      setAddedCounts((prev) => ({
        ...prev,
        [resId]: Math.min(targetQty, (prev[resId] || 0) + 1),
      }));
      setPouringIngredient(resId);
      onPlaySound('pour');
      spawnSplash(getIngredientPourColor(resId));
      setGestureHint(`Put ${FARM_RESOURCES[resId].shortName} inside!`);

      if (pourTimeoutRef.current) window.clearTimeout(pourTimeoutRef.current);
      pourTimeoutRef.current = window.setTimeout(() => {
        setPouringIngredient(null);
      }, playMode === 'toddler' ? 320 : 400);
    },
    [canCraft, recipe.inputs, addedCounts, onPlaySound, spawnSplash, playMode]
  );

  // Helper to put the next unadded ingredient in (when tapping vessel or Spacebar)
  const handleAddNextIngredient = useCallback(() => {
    if (!canCraft || !nextUnaddedEntry) return;
    handlePutIngredientIn(nextUnaddedEntry[0]);
  }, [canCraft, nextUnaddedEntry, handlePutIngredientIn]);

  // Trigger a single craft step (called by gesture OR accessible tap/Space fallback)
  const triggerStepFeedback = useCallback(() => {
    if (!canCraft) return;
    if (!isPoured) {
      handleAddNextIngredient();
      return;
    }

    if (recipe.stationType === 'churn') {
      onPlaySound('churn');
      spawnSplash(getStageFill());
      setGestureHint('Great pump!');
    } else if (recipe.stationType === 'press') {
      onPlaySound('press');
      spawnSplash('#fef08a');
      setGestureHint('Nice turn!');
    } else if (recipe.stationType === 'strain') {
      onPlaySound('press');
      spawnSplash('#d1fae5');
      setGestureHint('Gentle squeeze!');
    } else {
      onPlaySound('swirl');
      spawnSplash(getStageFill());
      setGestureHint('Smooth swirl!');
    }
    onProgressStep();
  }, [canCraft, isPoured, handleAddNextIngredient, recipe.stationType, onPlaySound, spawnSplash, onProgressStep]);

  // Accessible one-tap button handler (animates the handle/wheel/whisk visibly!)
  const handleOneTapAction = useCallback(() => {
    if (!canCraft) return;
    if (!isPoured) {
      handleAddNextIngredient();
      return;
    }

    if (recipe.stationType === 'churn') {
      setDasherOffset(34);
      if (resetAnimTimeoutRef.current) window.clearTimeout(resetAnimTimeoutRef.current);
      resetAnimTimeoutRef.current = window.setTimeout(() => setDasherOffset(0), 130);
    } else if (recipe.stationType === 'press') {
      setWheelAngle((a) => a + 90);
    } else if (recipe.stationType === 'strain') {
      setSqueezeScale(0.84);
      if (resetAnimTimeoutRef.current) window.clearTimeout(resetAnimTimeoutRef.current);
      resetAnimTimeoutRef.current = window.setTimeout(() => setSqueezeScale(1), 150);
    } else {
      setWheelAngle((a) => a + 120);
    }

    triggerStepFeedback();
  }, [canCraft, isPoured, handleAddNextIngredient, recipe.stationType, triggerStepFeedback]);

  const isShowingCompleted = Boolean(completedBatch && completedBatch.recipe.id === recipe.id);

  // Spacebar shortcut for easy keyboard play (paused while celebrating a completed batch)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isShowingCompleted) return;
      if (
        e.code === 'Space' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        if (canCraft) {
          e.preventDefault();
          handleOneTapAction();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [canCraft, handleOneTapAction, isShowingCompleted]);

  // Pointer Gesture Handlers (Drag Up/Down for Churn · Spin Circle for Press & Whisk · Squeeze for Strain)
  const getPointerCoords = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return { x: 110, y: 110 };
    const rect = svg.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * 220,
      y: ((e.clientY - rect.top) / rect.height) * 220,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!canCraft) return;
    if (!isPoured) {
      handleAddNextIngredient();
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = true;
    dragTriggeredStepRef.current = false;
    const pt = getPointerCoords(e);
    lastYRef.current = pt.y;

    if (
      recipe.stationType === 'press' ||
      recipe.stationType === 'whisk' ||
      recipe.stationType === 'swirl' ||
      recipe.stationType === 'simmer' ||
      recipe.stationType === 'fold'
    ) {
      const cx = 110;
      const cy = recipe.stationType === 'press' ? 68 : 118;
      lastAngleRef.current = Math.atan2(pt.y - cy, pt.x - cx);
    } else if (recipe.stationType === 'strain') {
      setSqueezeScale(0.84);
      dragTriggeredStepRef.current = true;
      triggerStepFeedback();
    }
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingRef.current || !canCraft || !isPoured) return;
    const pt = getPointerCoords(e);

    if (recipe.stationType === 'churn') {
      // Map vertical drag smoothly onto wooden dasher handle (0..36px)
      const dy = pt.y - lastYRef.current;
      lastYRef.current = pt.y;
      const next = Math.max(0, Math.min(36, dasherOffsetRef.current + dy * 1.15));
      dasherOffsetRef.current = next;
      setDasherOffset(next);

      if (next >= 28 && pumpPhaseRef.current === 'up') {
        pumpPhaseRef.current = 'down';
        dragTriggeredStepRef.current = true;
        triggerStepFeedback();
      } else if (next <= 8 && pumpPhaseRef.current === 'down') {
        pumpPhaseRef.current = 'up';
      }
    } else if (
      recipe.stationType === 'press' ||
      recipe.stationType === 'whisk' ||
      recipe.stationType === 'swirl' ||
      recipe.stationType === 'simmer' ||
      recipe.stationType === 'fold'
    ) {
      // Track circular spin around the press wheel or mixing bowl!
      const cx = 110;
      const cy = recipe.stationType === 'press' ? 68 : 118;
      const angle = Math.atan2(pt.y - cy, pt.x - cx);
      if (lastAngleRef.current !== null) {
        let delta = angle - lastAngleRef.current;
        if (delta > Math.PI) delta -= Math.PI * 2;
        if (delta < -Math.PI) delta += Math.PI * 2;
        const deg = (delta * 180) / Math.PI;
        setWheelAngle((prev) => prev + deg);
        angleAccumRef.current += Math.abs(deg);

        const degreesPerStep = playMode === 'toddler' ? 95 : 145;
        if (angleAccumRef.current >= degreesPerStep) {
          angleAccumRef.current = 0;
          dragTriggeredStepRef.current = true;
          triggerStepFeedback();
        }
      }
      lastAngleRef.current = angle;
    }
  };

  const handlePointerUp = () => {
    const wasDragging = draggingRef.current;
    const alreadyStepped = dragTriggeredStepRef.current;
    draggingRef.current = false;
    dragTriggeredStepRef.current = false;
    lastAngleRef.current = null;

    if (recipe.stationType === 'churn' && wasDragging) {
      // If a young child tapped instead of dragging far, still give a friendly pump!
      if (!alreadyStepped && dasherOffsetRef.current < 14) {
        handleOneTapAction();
      } else {
        dasherOffsetRef.current = 0;
        setDasherOffset(0);
        pumpPhaseRef.current = 'up';
      }
    } else if (recipe.stationType === 'strain') {
      setSqueezeScale(1);
    } else if (wasDragging && !alreadyStepped && angleAccumRef.current < 25) {
      // Short tap on wheel/bowl still advances smoothly for toddlers!
      handleOneTapAction();
    }
  };

  // Interactive gesture instruction tailored per station
  const gesturePrompt = !isPoured
    ? nextUnaddedEntry
      ? `Tap to put ${FARM_RESOURCES[nextUnaddedEntry[0]].emoji} ${FARM_RESOURCES[nextUnaddedEntry[0]].shortName} in!`
      : 'Put your ingredients in first!'
    : recipe.stationType === 'churn'
    ? 'Drag the wooden handle UP & DOWN (or tap below!)'
    : recipe.stationType === 'press'
    ? 'Spin the wooden press wheel in a circle (or tap below!)'
    : 'Swirl the whisk in circles inside the bowl (or tap below!)';

  // Identify exact missing ingredients so we can clearly notify kids to grab supplies!
  const missingResourceIds = Object.entries(recipe.inputs)
    .filter(([resId, qty]) => (inventory[resId as FarmResourceId] || 0) < (qty || 1))
    .map(([resId]) => resId as FarmResourceId);

  const primaryMissingId: FarmResourceId | undefined = missingResourceIds.includes('cowMilk')
    ? 'cowMilk'
    : missingResourceIds[0];

  const getMissingGuidance = () => {
    if (!primaryMissingId) return null;
    if (primaryMissingId === 'cowMilk') {
      return {
        headline: 'Time to grab Fresh Cow Milk!',
        detail: "Unpack a chilled bottle from Ev's Meadowfarm Delivery Porch below.",
        cta: '🥛 Grab Meadowfarm Milk ↓',
        action: () => onGoToBarn?.('cowMilk'),
      };
    }
    if (primaryMissingId === 'honey') {
      return {
        headline: 'Time for Fresh Clover Honey!',
        detail: "Tend K. K.'s Café Beehives below to gather golden clover honey.",
        cta: "🐝 Visit K. K.'s Beehives ↓",
        action: () => onGoToBarn?.('honey'),
      };
    }
    if (primaryMissingId === 'eggs' || primaryMissingId === 'herbs') {
      const meta = FARM_RESOURCES[primaryMissingId];
      return {
        headline: `Need ${meta.name}!`,
        detail: `${meta.sourceHint}.`,
        cta: `${meta.emoji} Go Grab ${meta.shortName} ↓`,
        action: () => onGoToBarn?.(primaryMissingId),
      };
    }
    if (primaryMissingId === 'buttermilk' || primaryMissingId === 'butter') {
      return {
        headline: `Need ${FARM_RESOURCES[primaryMissingId].name}!`,
        detail: 'Churn a batch of Golden Cow Butter first to get fresh butter & tangy buttermilk.',
        cta: '🧈 Switch to Churn Butter',
        action: () => onJumpToRecipe?.('butter'),
      };
    }
    if (primaryMissingId === 'whey') {
      return {
        headline: 'Need Sweet Farm Whey!',
        detail: 'Make Cow Cheese or Goat Cheese first so we save the sweet whey.',
        cta: '🧀 Switch to Make Cheese',
        action: () => onJumpToRecipe?.('cowCheese'),
      };
    }
    return {
      headline: `Need ${FARM_RESOURCES[primaryMissingId].name}!`,
      detail: FARM_RESOURCES[primaryMissingId].sourceHint,
      cta: "Go to K. K.'s Beehives & Porch ↓",
      action: () => onGoToBarn?.(primaryMissingId),
    };
  };

  const missingGuidance = !canCraft ? getMissingGuidance() : null;

  const pressDropY = Math.min(26, (progressPct / 100) * 26);
  const whiskRad = (wheelAngle * Math.PI) / 180;
  const whiskX = 110 + Math.cos(whiskRad) * 28;
  const whiskY = 118 + Math.sin(whiskRad) * 18;

  // COMPLETED BUTTER / DAIRY CRAFT SHOWCASE right after finishing a batch!
  if (isShowingCompleted && completedBatch) {
    const finishedRecipe = completedBatch.recipe;
    const totalInPantry = inventory[finishedRecipe.id] || 0;
    const makeAnotherLabel =
      finishedRecipe.id === 'butter'
        ? '🧈 Churn Another Batch!'
        : `${finishedRecipe.emoji} Make Another Batch!`;

    return (
      <div
        key={completedBatch.key}
        className="relative rounded-3xl overflow-hidden border-2 border-[#c68f4d] shadow-sm bg-[#fbf2df]"
      >
        {/* Illustrated sunlit barn-window & rustic shelves backdrop */}
        <img
          src={farmWorkbenchBackdrop}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover object-left opacity-85"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#fff8e6]/25 via-[#fff9ec]/72 to-[#fff9ec]/92" />
        <div className="pointer-events-none absolute inset-0 farm-sunbeams" />

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch p-4 sm:p-5">
          {/* LEFT: COMPLETED PRODUCT RESTING ON WARM WOOD COUNTERTOP & GINGHAM CLOTH */}
          <div className="md:col-span-5 relative flex flex-col items-center justify-end rounded-2xl overflow-hidden border border-[#b98449]/70 bg-gradient-to-b from-amber-50/30 via-transparent to-transparent min-h-[275px] pt-3">
            {/* Warm wood-grain countertop surface beneath the completed butter dish */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 overflow-hidden">
              <img
                src={farmWoodCounterImg}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-[#6e3f1c]/20 via-transparent to-[#47250c]/30" />
              {/* Soft stitched rose gingham cloth mat under the freshly made butter */}
              <div className="absolute left-1/2 -translate-x-1/2 top-3 w-[82%] h-14 rounded-xl farm-gingham-rose border border-[#c46d52]/40 shadow-xs" />
              {/* Beveled honey-oak countertop front lip */}
              <div className="absolute inset-x-0 bottom-0 h-2.5 farm-wood-shelf border-t border-amber-200/45" />
            </div>

            <div className="relative z-10 flex flex-col items-center pb-3 px-3">
              <CompletedCraftIllustration recipeId={finishedRecipe.id} />
              {/* Heirloom Gilded Showcase Plaque beneath the finished butter/cheese */}
              <div className="farm-plaque text-center mt-1 px-4 py-2 rounded-2xl max-w-[230px]">
                <span className="text-xs sm:text-sm font-bold text-[#3b210d] font-storybook block leading-snug">
                  ✦{' '}
                  {finishedRecipe.id === 'butter'
                    ? 'Golden Churned Butter'
                    : finishedRecipe.name}{' '}
                  ✦
                </span>
                <span className="mt-1 inline-flex items-center px-2 py-0.5 rounded-full bg-[#fdf0c9] border border-[#dfb761] text-[10px] font-extrabold text-[#6b3c0a] tabular-nums">
                  {totalInPantry} on K. K.&apos;s Pantry Shelf
                </span>
              </div>
            </div>
          </div>

          {/* RIGHT: HEIRLOOM PARCHMENT & SOFT GOLD SHOWCASE PLAQUE */}
          <div className="md:col-span-7 farm-parchment-textured farm-gold-frame backdrop-blur-xs rounded-2xl p-4 sm:p-5 flex flex-col justify-center space-y-3.5">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#fdf0c9] border border-[#dfb862] text-[11px] font-bold text-[#6e3e09]">
                <span aria-hidden="true">✦</span>
                <span>Fresh From K. K.&apos;s Dairy Workbench</span>
                <span aria-hidden="true">✦</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-[#351e0e] font-storybook leading-tight">
                {finishedRecipe.emoji} {finishedRecipe.name} Ready!
              </h3>
              <p className="text-sm text-[#593b22] font-medium">
                {completedBatch.cheer} Placed safely on your Farmhouse Pantry Shelf.
              </p>
            </div>

            {finishedRecipe.byproduct && (
              <div className="inline-flex flex-wrap items-center gap-1.5 rounded-xl bg-[#dff2e2] border border-[#96c09e] px-3.5 py-2 text-xs font-bold text-[#19472a]">
                <span>🌱 Zero-Waste Bonus:</span>
                <span>{finishedRecipe.byproduct.label}</span>
              </div>
            )}

            <div className="rounded-xl bg-[#fffdf7]/90 border border-[#e3c588] px-3.5 py-2.5 text-xs sm:text-sm text-[#5a3d24] leading-relaxed">
              <strong className="text-[#351e0e] font-storybook">Did you know?</strong>{' '}
              {finishedRecipe.farmFact}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {canCraft ? (
                <button
                  type="button"
                  onClick={() => onDismissCompleted?.()}
                  className="flex-1 sm:flex-none py-3 px-6 rounded-xl bg-amber-700 hover:bg-amber-800 active:scale-98 text-white text-sm sm:text-base font-extrabold shadow-sm border border-[#e7bd6d]/50 transition-all cursor-pointer whitespace-nowrap"
                >
                  {makeAnotherLabel}
                </button>
              ) : missingGuidance ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      onDismissCompleted?.();
                      missingGuidance.action();
                    }}
                    className="flex-1 sm:flex-none py-3 px-5 rounded-xl bg-emerald-800 hover:bg-emerald-900 active:scale-98 text-white text-sm font-extrabold shadow-sm border border-emerald-400/30 transition-all cursor-pointer whitespace-nowrap"
                  >
                    {missingGuidance.cta}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDismissCompleted?.()}
                    className="py-3 px-4 rounded-xl farm-parchment-textured farm-gold-frame hover:bg-amber-50 text-[#4c2e16] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Back to Workbench
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => onDismissCompleted?.()}
                  className="py-3 px-6 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-sm font-extrabold transition-all cursor-pointer"
                >
                  Back to Workbench
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative rounded-3xl overflow-hidden border-2 border-[#c68f4d] shadow-sm bg-[#fbf2df]">
      {/* Illustrated sunlit barn-window, hanging herbs & rustic wall shelves backdrop */}
      <img
        src={farmWorkbenchBackdrop}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 w-full h-full object-cover object-left opacity-85"
      />
      {/* Gentle readability veil preserving sunlit window view on the left */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#fff8e6]/22 via-[#fff9ec]/68 to-[#fff9ec]/92" />
      {/* Sunlit barn-window diagonal golden light rays */}
      <div className="pointer-events-none absolute inset-0 farm-sunbeams" />

      <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch p-4 sm:p-5">
        {/* LEFT: TACTILE INTERACTIVE SVG STAGE RESTING ON WARM WOOD-GRAIN COUNTERTOP */}
        <div className="md:col-span-5 relative flex flex-col items-center justify-end rounded-2xl overflow-hidden border border-[#b98449]/70 bg-gradient-to-b from-amber-50/20 via-transparent to-transparent min-h-[285px] pt-3">
          {/* Warm honey-oak wood-grain countertop surface beneath the churn / press / bowl */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 overflow-hidden">
            <img
              src={farmWoodCounterImg}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#6e3f1c]/20 via-transparent to-[#47250c]/30" />
            {/* Soft sage gingham linen tea-towel mat under the interactive vessel */}
            <div className="absolute left-1/2 -translate-x-1/2 top-3 w-[80%] h-14 rounded-xl farm-gingham-sage border border-[#6e9176]/45 shadow-xs" />
            {/* Beveled wooden countertop front edge */}
            <div className="absolute inset-x-0 bottom-0 h-2.5 farm-wood-shelf border-t border-amber-200/45" />
          </div>

          <div className="relative z-10 flex flex-col items-center pb-3 px-3">
            <svg
              ref={svgRef}
              viewBox="0 0 220 220"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              role="application"
              aria-label={`${recipe.name} interactive craft station`}
              className={`w-56 h-56 select-none touch-none ${
                canCraft ? 'cursor-grab active:cursor-grabbing' : 'cursor-not-allowed opacity-75'
              }`}
            >
              <defs>
                {/* Lush hand-painted cedar wood, hammered brass, linen & stoneware gradients */}
                <linearGradient id="st-wood-barrel" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#d9944d" />
                  <stop offset="28%" stopColor="#c27834" />
                  <stop offset="72%" stopColor="#9d581f" />
                  <stop offset="100%" stopColor="#773e12" />
                </linearGradient>
                <linearGradient id="st-wood-lid" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#eab16d" />
                  <stop offset="55%" stopColor="#ca823b" />
                  <stop offset="100%" stopColor="#94511c" />
                </linearGradient>
                <linearGradient id="st-wood-handle" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#b97233" />
                  <stop offset="45%" stopColor="#8d4e1b" />
                  <stop offset="100%" stopColor="#5e310d" />
                </linearGradient>
                <linearGradient id="st-brass" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#fde68a" />
                  <stop offset="32%" stopColor="#f5c43b" />
                  <stop offset="72%" stopColor="#d49312" />
                  <stop offset="100%" stopColor="#966109" />
                </linearGradient>
                <linearGradient id="st-ceramic" x1="0.1" y1="0" x2="0.9" y2="1">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="55%" stopColor="#f6efe2" />
                  <stop offset="100%" stopColor="#dfd1bc" />
                </linearGradient>
                <linearGradient id="st-linen" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#fffef8" />
                  <stop offset="60%" stopColor="#f8f0dc" />
                  <stop offset="100%" stopColor="#e5d7bd" />
                </linearGradient>
                <radialGradient id="st-cream-glow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#fef08a" stopOpacity={isPoured ? 0.92 : 0.45} />
                  <stop offset="55%" stopColor="#fde68a" stopOpacity={isPoured ? 0.42 : 0.18} />
                  <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
                </radialGradient>
                <filter id="st-soft-shadow" x="-15%" y="-15%" width="130%" height="135%">
                  <feDropShadow dx="0" dy="5" stdDeviation="3.5" floodColor="#45250c" floodOpacity="0.25" />
                </filter>
              </defs>

              {/* Soft golden cream glow radiating behind the craft station */}
              <circle
                cx="110"
                cy="118"
                r={isPoured ? 78 + stageIdx * 5 : 64}
                fill="url(#st-cream-glow)"
                className="anim-farm-glow"
              />

              {/* Grounded tabletop shadow */}
              <ellipse cx="110" cy="201" rx="74" ry="11" fill="rgba(78, 40, 12, 0.24)" />

              {/* Gentle floating storybook sparkles around the station */}
              {canCraft && (
                <g fill="#f59e0b" pointerEvents="none">
                  <path
                    className="anim-farm-sparkle"
                    d="M32 76 L34 82 L40 84 L34 86 L32 92 L30 86 L24 84 L30 82 Z"
                  />
                  <path
                    className="anim-farm-sparkle-delay-1"
                    d="M190 98 L191.8 103 L197 104.8 L191.8 106.6 L190 111.6 L188.2 106.6 L183 104.8 L188.2 103 Z"
                    fill="#fde047"
                  />
                  {isPoured && (
                    <path
                      className="anim-farm-sparkle-delay-2"
                      d="M48 34 L49.6 38.5 L54 40 L49.6 41.5 L48 46 L46.4 41.5 L42 40 L46.4 38.5 Z"
                      fill="#fbbf24"
                    />
                  )}
                </g>
              )}

              {/* STEP A: ANIMATED INGREDIENT GOING INTO THE CHURN / BOWL / PRESS! */}
              {(!isPoured || pourAnimating) && canCraft && (pouringIngredient || nextUnaddedEntry) && (
                <g className={pourAnimating ? '' : 'anim-farm-bob'}>
                  <g
                    filter="url(#st-soft-shadow)"
                    style={{
                      transform: pourAnimating
                        ? 'translate(-22px, 14px) rotate(-52deg)'
                        : 'translate(0px, 0px) rotate(-14deg)',
                      transformOrigin: '175px 46px',
                      transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                  >
                    {/* Vintage glass dairy bottle / ingredient jar */}
                    <rect x="157" y="24" width="34" height="55" rx="11" fill="url(#st-ceramic)" stroke="#6c3e18" strokeWidth="2.3" />
                    <rect x="166" y="11" width="16" height="15" rx="4" fill="#fffdf6" stroke="#6c3e18" strokeWidth="2.2" />
                    <rect
                      x="164"
                      y="9"
                      width="20"
                      height="6"
                      rx="3"
                      fill={(pouringIngredient || nextUnaddedEntry?.[0]) === 'honey' ? '#d97706' : '#c75b3f'}
                      stroke="#592e12"
                      strokeWidth="1.5"
                    />
                    <rect
                      x="161"
                      y="37"
                      width="26"
                      height="37"
                      rx="7"
                      fill={getIngredientPourColor(pouringIngredient || nextUnaddedEntry?.[0] || null)}
                    />
                    <line x1="164" y1="31" x2="164" y2="70" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" opacity="0.9" />
                    <text x="174" y="61" textAnchor="middle" fontSize="15">
                      {FARM_RESOURCES[pouringIngredient || nextUnaddedEntry![0]].emoji}
                    </text>
                  </g>
                </g>
              )}

              {/* Ingredient Pour Stream when putting an ingredient in! */}
              {pourAnimating && (
                <g>
                  <path
                    d="M148 56 Q120 74 110 112"
                    fill="none"
                    stroke="#fef08a"
                    strokeWidth="13"
                    strokeLinecap="round"
                    opacity="0.45"
                  />
                  <path
                    d="M148 56 Q120 74 110 112"
                    fill="none"
                    stroke={getIngredientPourColor(pouringIngredient)}
                    strokeWidth="9"
                    strokeLinecap="round"
                  />
                </g>
              )}

              {/* STATION 1: LUSH HAND-PAINTED WOODEN BUTTER CHURN */}
              {recipe.stationType === 'churn' && (
                <g filter="url(#st-soft-shadow)">
                  {/* Gentle Vertical Drag Guide Arrows when ready */}
                  {isPoured && canCraft && (
                    <g opacity="0.65" className="anim-farm-bob">
                      <path d="M35 50 L35 28 M29 34 L35 28 L41 34" stroke="#9d581f" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                      <path d="M35 62 L35 84 M29 78 L35 84 L41 78" stroke="#9d581f" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                    </g>
                  )}

                  {/* Draggable Hand-Turned Wooden Dasher Stick */}
                  <g
                    style={{
                      transform: `translateY(${dasherOffset}px)`,
                      transition: draggingRef.current ? 'none' : 'transform 120ms cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                  >
                    <rect x="103" y="16" width="14" height="90" rx="7" fill="url(#st-wood-handle)" stroke="#4c260a" strokeWidth="2.6" />
                    <line x1="107" y1="24" x2="107" y2="88" stroke="#e4a867" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
                    <circle cx="110" cy="20" r="13.5" fill="url(#st-wood-lid)" stroke="#4c260a" strokeWidth="2.6" />
                    <circle cx="106" cy="16" r="4" fill="#fef3c7" opacity="0.55" />
                    {/* Turned grip rings */}
                    <line x1="104" y1="38" x2="116" y2="38" stroke="#4c260a" strokeWidth="2" />
                    <line x1="104" y1="45" x2="116" y2="45" stroke="#4c260a" strokeWidth="2" />
                  </g>

                  {/* Hand-Painted Cedar Stave Barrel */}
                  <path d="M60 94 L50 192 Q110 207 170 192 L160 94 Z" fill="url(#st-wood-barrel)" stroke="#4c260a" strokeWidth="3" />
                  {/* Cedar stave seams & subtle wood grain */}
                  <line x1="82" y1="97" x2="75" y2="196" stroke="#62320e" strokeWidth="1.8" opacity="0.7" />
                  <line x1="110" y1="98" x2="110" y2="199" stroke="#62320e" strokeWidth="1.8" opacity="0.7" />
                  <line x1="138" y1="97" x2="145" y2="196" stroke="#62320e" strokeWidth="1.8" opacity="0.7" />
                  {/* Warm sunlit specular highlight on left staves */}
                  <path d="M71 106 L64 184" stroke="#f7cfa0" strokeWidth="4" strokeLinecap="round" opacity="0.4" />
                  <path d="M95 108 L92 186" stroke="#f7cfa0" strokeWidth="2.5" strokeLinecap="round" opacity="0.25" />

                  {/* Hammered Brass Hoops with Rivets & Specular Gleam */}
                  <path d="M56 125 Q110 135 164 125 L165 137 Q110 147 55 137 Z" fill="url(#st-brass)" stroke="#6e4308" strokeWidth="2" />
                  <path d="M66 131 Q110 139 148 131" stroke="#fef9c3" strokeWidth="1.8" fill="none" strokeLinecap="round" opacity="0.75" />
                  <circle cx="80" cy="133" r="2" fill="#7c4b09" />
                  <circle cx="140" cy="133" r="2" fill="#7c4b09" />

                  <path d="M52 165 Q110 175 168 165 L169 177 Q110 187 51 177 Z" fill="url(#st-brass)" stroke="#6e4308" strokeWidth="2" />
                  <path d="M62 171 Q110 179 152 171" stroke="#fef9c3" strokeWidth="1.8" fill="none" strokeLinecap="round" opacity="0.75" />
                  <circle cx="77" cy="173" r="2" fill="#7c4b09" />
                  <circle cx="143" cy="173" r="2" fill="#7c4b09" />

                  {/* Turned Wooden Lid & Glowing Live Cream Window */}
                  <ellipse cx="110" cy="94" rx="52" ry="13.5" fill="url(#st-wood-lid)" stroke="#4c260a" strokeWidth="2.8" />
                  <ellipse cx="110" cy="94" rx="22" ry="7.2" fill={isPoured ? getStageFill() : '#6a3813'} stroke="#5c300f" strokeWidth="2" />
                  {isPoured && (
                    <ellipse cx="105" cy="93" rx="9" ry="2.6" fill="#ffffff" opacity="0.6" />
                  )}

                  {/* Gleaming Inside-the-Churn Preview Medallion */}
                  {isPoured && (
                    <g className="anim-farm-bob">
                      <circle cx="176" cy="58" r="25" fill="#fffdf6" stroke="#c88128" strokeWidth="2.5" />
                      <circle cx="176" cy="58" r="18" fill={getStageFill()} />
                      <circle cx="170" cy="51" r="4" fill="#ffffff" opacity="0.55" />
                      <text x="176" y="65" textAnchor="middle" fontSize="18">
                        {stageIdx >= 3 ? '🧈' : stageIdx >= 2 ? '✨' : '🥛'}
                      </text>
                    </g>
                  )}
                </g>
              )}

              {/* STATION 2: LUSH HAND-PAINTED WOODEN CHEESE PRESS */}
              {recipe.stationType === 'press' && (
                <g filter="url(#st-soft-shadow)">
                  {/* Hand-Planed Oak Frame Pillars & Crossbeams */}
                  <rect x="44" y="68" width="15" height="124" rx="5" fill="url(#st-wood-handle)" stroke="#4c260a" strokeWidth="2.6" />
                  <rect x="161" y="68" width="15" height="124" rx="5" fill="url(#st-wood-handle)" stroke="#4c260a" strokeWidth="2.6" />
                  <line x1="49" y1="74" x2="49" y2="184" stroke="#e2a666" strokeWidth="2" opacity="0.45" />
                  <line x1="166" y1="74" x2="166" y2="184" stroke="#e2a666" strokeWidth="2" opacity="0.45" />
                  <rect x="35" y="182" width="150" height="16" rx="6" fill="url(#st-wood-barrel)" stroke="#4c260a" strokeWidth="2.6" />
                  <rect x="37" y="64" width="146" height="16" rx="6" fill="url(#st-wood-lid)" stroke="#4c260a" strokeWidth="2.6" />

                  {/* Threaded Brass-Edged Press Screw */}
                  <rect x="103" y={42 + pressDropY} width="14" height="72" rx="4" fill="url(#st-brass)" stroke="#5c320b" strokeWidth="2.2" />
                  {[0, 10, 20, 30, 40, 50].map((off) => (
                    <line
                      key={off}
                      x1="104"
                      y1={50 + pressDropY + off}
                      x2="116"
                      y2={53 + pressDropY + off}
                      stroke="#78440c"
                      strokeWidth="1.4"
                    />
                  ))}
                  {/* Press Plate */}
                  <rect x="69" y={108 + pressDropY} width="82" height="12" rx="4" fill="url(#st-wood-barrel)" stroke="#4c260a" strokeWidth="2.4" />

                  {/* Slotted Cheese Wheel Mold with Warm Golden Glow */}
                  <rect
                    x="66"
                    y="128"
                    width="88"
                    height="54"
                    rx="11"
                    fill={isPoured ? getStageFill() : 'url(#st-ceramic)'}
                    stroke="#754316"
                    strokeWidth="2.8"
                  />
                  {/* Wooden slatted mold bands */}
                  <path d="M67 146 L153 146 M67 166 L153 166" stroke="#b47a38" strokeWidth="2" opacity="0.45" />
                  {isPoured && (
                    <>
                      <path d="M74 136 L124 136" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.65" />
                      <circle cx="88" cy="152" r="6" fill="rgba(161, 88, 12, 0.25)" />
                      <circle cx="122" cy="164" r="8" fill="rgba(161, 88, 12, 0.25)" />
                      <circle cx="136" cy="144" r="5" fill="rgba(161, 88, 12, 0.25)" />
                    </>
                  )}

                  {/* Spinnable Hand-Crafted Wooden Press Wheel */}
                  <g
                    style={{
                      transform: `rotate(${wheelAngle}deg)`,
                      transformOrigin: '110px 44px',
                      transition: draggingRef.current ? 'none' : 'transform 160ms ease-out',
                    }}
                  >
                    <circle cx="110" cy="44" r="28" fill="none" stroke="url(#st-wood-barrel)" strokeWidth="7.5" />
                    <circle cx="110" cy="44" r="28" fill="none" stroke="#4c260a" strokeWidth="1.4" />
                    <line x1="82" y1="44" x2="138" y2="44" stroke="#6e3a12" strokeWidth="5.5" strokeLinecap="round" />
                    <line x1="110" y1="16" x2="110" y2="72" stroke="#6e3a12" strokeWidth="5.5" strokeLinecap="round" />
                    <circle cx="110" cy="44" r="9.5" fill="url(#st-brass)" stroke="#4c260a" strokeWidth="2.2" />
                    <circle cx="136" cy="44" r="6.5" fill="url(#st-wood-lid)" stroke="#4c260a" strokeWidth="2" />
                  </g>
                </g>
              )}

              {/* STATION 3: SQUEEZABLE STORYBOOK LINEN CHEESECLOTH FOR GOAT CHEESE */}
              {recipe.stationType === 'strain' && (
                <g filter="url(#st-soft-shadow)">
                  {/* Cedar Hanging Bar */}
                  <rect x="42" y="23" width="136" height="13" rx="6" fill="url(#st-wood-barrel)" stroke="#4c260a" strokeWidth="2.4" />
                  <line x1="50" y1="27" x2="170" y2="27" stroke="#f0be82" strokeWidth="1.6" opacity="0.55" />

                  {/* Gently Swaying & Squeezable Woven Linen Bundle */}
                  <g className={squeezeScale === 1 ? 'anim-farm-sway' : ''} style={{ transformOrigin: '110px 36px' }}>
                    <g
                      style={{
                        transform: `scale(${squeezeScale}, ${2 - squeezeScale})`,
                        transformOrigin: '110px 92px',
                        transition: 'transform 140ms cubic-bezier(0.16, 1, 0.3, 1)',
                      }}
                    >
                      <path d="M104 36 L116 36 L124 68 Q156 88 148 122 Q110 146 72 122 Q64 88 96 68 Z" fill="url(#st-linen)" stroke="#8b7a68" strokeWidth="2.6" />
                      {/* Woven linen fold lines */}
                      <path d="M98 76 Q92 104 96 124 M122 76 Q128 104 124 124" stroke="#d5c4a8" strokeWidth="1.8" fill="none" strokeLinecap="round" />
                      {/* Sage ribbon tie & bow */}
                      <path d="M93 64 Q110 73 127 64" fill="none" stroke="#3e7a56" strokeWidth="4.5" strokeLinecap="round" />
                      <path d="M110 68 L103 77 M110 68 L117 77" stroke="#3e7a56" strokeWidth="2.5" strokeLinecap="round" />
                      {isPoured && (
                        <>
                          <circle cx="96" cy="102" r="3.5" fill="#2e7d53" />
                          <circle cx="122" cy="96" r="3" fill="#4aa070" />
                          <circle cx="110" cy="116" r="3.5" fill="#3e7a56" />
                        </>
                      )}
                    </g>
                  </g>

                  {/* Hand-Thrown Stoneware Whey Catch Bowl */}
                  <path d="M62 158 Q68 195 110 197 Q152 195 158 158 Z" fill="url(#st-ceramic)" stroke="#6c543e" strokeWidth="2.6" />
                  <path d="M66 174 Q110 182 154 174" fill="none" stroke="#5e8c6a" strokeWidth="3" opacity="0.7" />
                  <ellipse cx="110" cy="158" rx="48" ry="11.5" fill={isPoured ? '#d8f3dc' : '#e8dfd0'} stroke="#6c543e" strokeWidth="2.3" />
                  {isPoured && (
                    <ellipse cx="102" cy="157" rx="18" ry="3.5" fill="#ffffff" opacity="0.6" />
                  )}
                  <text x="110" y="187" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e462b">
                    Saved Whey
                  </text>
                </g>
              )}

              {/* STATION 4: LUSH HAND-PAINTED FARMHOUSE WHISK / SWIRL BOWL */}
              {(recipe.stationType === 'whisk' ||
                recipe.stationType === 'swirl' ||
                recipe.stationType === 'simmer' ||
                recipe.stationType === 'fold') && (
                <g filter="url(#st-soft-shadow)">
                  {/* Hand-Painted Stoneware Bowl Rim & Glaze */}
                  <circle cx="110" cy="118" r="75" fill="url(#st-ceramic)" stroke="#6c523b" strokeWidth="3.2" />
                  {/* Delicate painted farmhouse sage rim ring */}
                  <circle cx="110" cy="118" r="69" fill="none" stroke="#62906d" strokeWidth="2.5" strokeDasharray="8 5" opacity="0.65" />
                  {/* Inner creamy batter / yogurt / whipped cream surface */}
                  <circle cx="110" cy="118" r="61" fill={isPoured ? getStageFill() : '#ebe2d3'} stroke="#a69279" strokeWidth="2" />

                  {/* Glossy rim specular reflection */}
                  <path d="M60 72 A68 68 0 0 1 112 50" fill="none" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" opacity="0.8" />

                  {/* Rotating Creamy Swirl Ribbons inside the bowl */}
                  {isPoured && (
                    <g
                      style={{
                        transform: `rotate(${wheelAngle}deg)`,
                        transformOrigin: '110px 118px',
                        transition: draggingRef.current ? 'none' : 'transform 140ms ease-out',
                      }}
                    >
                      <path
                        d="M110 72 A46 46 0 0 1 156 118"
                        fill="none"
                        stroke={recipe.accentColor}
                        strokeOpacity="0.48"
                        strokeWidth="7"
                        strokeLinecap="round"
                      />
                      <path
                        d="M110 164 A46 46 0 0 1 64 118"
                        fill="none"
                        stroke={recipe.accentColor}
                        strokeOpacity="0.38"
                        strokeWidth="7"
                        strokeLinecap="round"
                      />
                      <path
                        d="M90 92 Q110 108 132 100"
                        fill="none"
                        stroke="#ffffff"
                        strokeWidth="4"
                        strokeLinecap="round"
                        opacity="0.78"
                      />
                      <circle cx="136" cy="96" r="5" fill="#ffffff" opacity="0.82" />
                      <circle cx="84" cy="138" r="4" fill="#ffffff" opacity="0.82" />
                    </g>
                  )}

                  {/* Interactive Hand-Turned Wooden & Wire Whisk Orbiting with Pointer */}
                  <g>
                    <line
                      x1={whiskX}
                      y1={whiskY}
                      x2={whiskX + 26}
                      y2={whiskY - 46}
                      stroke="url(#st-wood-handle)"
                      strokeWidth="9.5"
                      strokeLinecap="round"
                    />
                    <line
                      x1={whiskX + 3}
                      y1={whiskY - 5}
                      x2={whiskX + 23}
                      y2={whiskY - 41}
                      stroke="#eab16d"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      opacity="0.65"
                    />
                    <circle
                      cx={whiskX}
                      cy={whiskY}
                      r="14.5"
                      fill="none"
                      stroke="#57534e"
                      strokeWidth="2.4"
                    />
                    <ellipse
                      cx={whiskX}
                      cy={whiskY}
                      rx="7"
                      ry="14.5"
                      fill="none"
                      stroke="#57534e"
                      strokeWidth="2"
                    />
                    <circle cx={whiskX + 26} cy={whiskY - 46} r="7.5" fill="url(#st-brass)" stroke="#4c260a" strokeWidth="2" />
                  </g>
                </g>
              )}

              {/* Animated Creamy Droplet & Golden Sparkle Bursts */}
              {droplets.map((d) => (
                <g key={d.id}>
                  <circle
                    cx={d.x}
                    cy={d.y}
                    r="6"
                    fill={d.color}
                    stroke="#c77d19"
                    strokeWidth="1.5"
                  />
                  <circle cx={d.x - 1.5} cy={d.y - 1.5} r="1.8" fill="#ffffff" opacity="0.85" />
                </g>
              ))}
            </svg>

            <div className="farm-plaque text-center space-y-1 px-3.5 py-2 rounded-2xl mt-1">
              <span className="text-xs font-bold text-[#3b210d] font-storybook block">
                {!canCraft && missingGuidance
                  ? missingGuidance.headline
                  : !isPoured
                  ? `Step 1: Put Ingredients In (${addedUnits}/${totalRequiredUnits})`
                  : recipe.stages[stageIdx]}
              </span>
              {hasAnyInside && (
                <div className="flex flex-wrap items-center justify-center gap-1 pt-0.5">
                  <span className="text-[10px] font-bold text-[#1a4a2b]">Inside:</span>
                  {requiredEntries.map(([id]) => {
                    const count = addedCounts[id] || 0;
                    if (count <= 0) return null;
                    return (
                      <span
                        key={id}
                        className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-[#dff2e2] border border-[#96c09e] text-[10px] font-extrabold text-[#174a29]"
                      >
                        {FARM_RESOURCES[id].emoji} {count}
                      </span>
                    );
                  })}
                </div>
              )}
              <span className="text-[11px] font-semibold text-[#6b4829] block">
                {!canCraft && missingGuidance
                  ? missingGuidance.detail
                  : gestureHint || gesturePrompt}
              </span>
            </div>
          </div>
        </div>

        {/* RIGHT: STORYBOOK PARCHMENT & SOFT GOLD RECIPE CARD RESTING ON THE WORKBENCH */}
        <div className="md:col-span-7 farm-parchment-textured farm-gold-frame backdrop-blur-xs rounded-2xl p-4 sm:p-5 flex flex-col justify-center space-y-3.5">
          <div>
            <h3 className="text-xl sm:text-2xl font-bold text-[#351e0e] font-storybook leading-tight">
              {recipe.emoji} {recipe.name}
            </h3>
            <p className="text-xs sm:text-sm text-[#5c3e24] mt-1 leading-relaxed">
              {recipe.actionInstruction}
            </p>
          </div>

          {/* STEP 1: PUT INGREDIENTS IN — Explicit Kid-Friendly Ingredient Buttons */}
          <div className="rounded-2xl bg-[#fffaf0]/95 border border-[#dfc188] p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-[#3c2310] font-storybook">
                Step 1 · Tap each ingredient to put it in:
              </span>
              <span className="text-[11px] font-bold text-[#755130] tabular-nums">
                {addedUnits} / {totalRequiredUnits} in vessel
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {requiredEntries.map(([resId, qty]) => {
                const meta = FARM_RESOURCES[resId];
                const have = inventory[resId] || 0;
                const enough = have >= qty;
                const added = addedCounts[resId] || 0;
                const done = added >= qty;

                return (
                  <button
                    key={resId}
                    type="button"
                    disabled={!canCraft || done}
                    onClick={() => handlePutIngredientIn(resId)}
                    className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border text-left transition-all ${
                      done
                        ? 'bg-[#dff2e2] border-[#84b98f] text-[#154527] cursor-default'
                        : canCraft
                        ? 'bg-[#fffdf7] hover:bg-[#fef2cf] active:scale-97 border-[#cf9940] text-[#38210f] cursor-pointer shadow-xs'
                        : enough
                        ? 'bg-[#f6efe2] border-[#d6be96] text-[#6d4f2f] opacity-85 cursor-not-allowed'
                        : 'bg-[#fce9e9] border-[#e4a6a6] text-[#842020] cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-xl leading-none shrink-0">{meta.emoji}</span>
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold truncate">
                          {qty > 1 ? `${qty}× ` : ''}
                          {meta.shortName}
                        </div>
                        <div className="text-[10px] font-semibold opacity-85 tabular-nums">
                          {done
                            ? 'In the bowl!'
                            : !enough
                            ? `Need ${qty} (have ${have})`
                            : qty > 1
                            ? `Tap to add (${added}/${qty} in)`
                            : `Have ${have} · Tap to put in!`}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 ${
                        done
                          ? 'bg-emerald-700 text-white'
                          : canCraft
                          ? 'bg-amber-600 text-white'
                          : 'bg-[#e6d5b8] text-[#6c4c29]'
                      }`}
                    >
                      {done ? '✓ In!' : canCraft ? '+ Put In' : 'Missing'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {recipe.byproduct && (
            <div className="inline-flex flex-wrap items-center gap-1.5 self-start px-3 py-1 rounded-full bg-[#e3f3e6] border border-[#9cc4a4] text-[11px] font-bold text-[#1c4b2d]">
              <span>🌱 Zero-Waste Bonus:</span>
              <span>{recipe.byproduct.label}</span>
            </div>
          )}

          {/* STEP 2: VISUAL PROGRESS METER FRAMED IN SOFT GOLD */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold text-[#4e3018] tabular-nums">
              <span>{isPoured ? 'Step 2 · Craft Progress' : 'Step 1 · Put Ingredients In'}</span>
              <span>
                {isPoured
                  ? `${craftTaps} / ${requiredTaps} (${progressPct}%)`
                  : `${addedUnits} / ${totalRequiredUnits} added`}
              </span>
            </div>
            <div className="h-3.5 w-full rounded-full bg-[#f2e4c7] border border-[#d6a954] overflow-hidden shadow-[inset_0_1px_2px_rgba(92,51,14,0.12)]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-500 to-emerald-600 transition-all duration-150"
                style={{
                  width: `${
                    isPoured
                      ? progressPct
                      : totalRequiredUnits > 0
                      ? Math.round((addedUnits / totalRequiredUnits) * 28)
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>

          {/* Big Kid-Friendly Primary Action Button OR Clear Missing Guidance */}
          {canCraft ? (
            <button
              type="button"
              onClick={handleOneTapAction}
              className={`w-full py-3.5 px-6 rounded-xl text-white text-base font-extrabold shadow-sm border transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-98 ${
                !isPoured
                  ? 'bg-emerald-800 hover:bg-emerald-900 border-emerald-400/35'
                  : 'bg-amber-700 hover:bg-amber-800 border-[#f0c774]/45'
              }`}
            >
              {!isPoured && nextUnaddedEntry ? (
                <span>
                  {FARM_RESOURCES[nextUnaddedEntry[0]].emoji} Put{' '}
                  {FARM_RESOURCES[nextUnaddedEntry[0]].shortName} In!
                </span>
              ) : (
                <>
                  <span>
                    {recipe.emoji}{' '}
                    {recipe.stationType === 'churn'
                      ? 'Pump Butter Churn!'
                      : recipe.stationType === 'press'
                      ? 'Turn Cheese Press!'
                      : `${recipe.actionVerb}!`}
                  </span>
                  <span className="text-xs font-semibold text-amber-100 hidden sm:inline">
                    (drag above or press Space)
                  </span>
                </>
              )}
            </button>
          ) : missingGuidance ? (
            <div className="p-3.5 rounded-xl bg-[#fff3d6] border border-[#dfa74d] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="text-sm font-bold text-[#3c2310] font-storybook">
                  {missingGuidance.headline}
                </div>
                <p className="text-xs font-medium text-[#684321]">
                  {missingGuidance.detail}
                </p>
              </div>
              <button
                type="button"
                onClick={missingGuidance.action}
                className="px-4 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 active:scale-97 text-white text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap shrink-0"
              >
                {missingGuidance.cta}
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
