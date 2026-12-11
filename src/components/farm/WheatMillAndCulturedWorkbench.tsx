import React, { useState } from 'react';
import { Sparkles, Lock } from 'lucide-react';
import {
  FARM_RESOURCES,
  FarmResourceId,
  STORYBOOK_BONUS_TREATS,
  StorybookBonusTreat,
} from './farmData';
import { HangingDriedHerbsBeam, GinghamClothTrim } from './StorybookSceneChrome';

interface WheatMillAndCulturedWorkbenchProps {
  inventory: Record<FarmResourceId, number>;
  millGrinds: number;
  starlightTreatUnlocked: boolean;
  onMillWheat: (grindType: 'pastryFlour' | 'wholeWheatFlour') => void;
  onCraftBonusTreat: (treat: StorybookBonusTreat) => void;
  onGoToPorch: (highlightId?: FarmResourceId) => void;
}

/**
 * Hand-painted SVG wooden Stone-Ground Wheat Mill with turning stone wheel,
 * wooden grain hopper, golden wheat stalks, and sifting flour sack.
 */
const StoneWheatMillIllustration: React.FC<{
  spinAngle: number;
  isMilling: boolean;
  flourTone: 'pastry' | 'whole';
}> = ({ spinAngle, isMilling, flourTone }) => (
  <svg
    viewBox="0 0 280 205"
    className="w-full h-full select-none"
    role="img"
    aria-label="Wooden stone-ground wheat mill grinding Meadowfarm wheat berries into flour and wheat bran"
  >
    <defs>
      <linearGradient id="wm-wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#fff7e2" />
        <stop offset="100%" stopColor="#f3e1bd" />
      </linearGradient>
      <linearGradient id="wm-wood" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#c98e4c" />
        <stop offset="100%" stopColor="#8b5320" />
      </linearGradient>
      <radialGradient id="wm-stone" cx="45%" cy="40%" r="60%">
        <stop offset="0%" stopColor="#e7e0d3" />
        <stop offset="65%" stopColor="#bdb3a3" />
        <stop offset="100%" stopColor="#8d8272" />
      </radialGradient>
      <linearGradient id="wm-sack" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#fffaf0" />
        <stop offset="100%" stopColor="#e8d4b0" />
      </linearGradient>
    </defs>

    <rect width="280" height="205" fill="url(#wm-wall)" />
    <rect x="0" y="160" width="280" height="45" fill="#b7793a" />
    <line x1="0" y1="160" x2="280" y2="160" stroke="#6c3f17" strokeWidth="2.2" />

    {/* Golden wheat stalks tucked behind hopper */}
    <g stroke="#a87625" strokeWidth="1.8" strokeLinecap="round" fill="#f2bd41">
      <path d="M54 156 Q44 105 32 72" fill="none" />
      <ellipse cx="32" cy="70" rx="4" ry="7.5" transform="rotate(-18 32 70)" />
      <ellipse cx="39" cy="82" rx="3.8" ry="6.5" transform="rotate(-10 39 82)" />
      <path d="M68 156 Q62 112 56 80" fill="none" />
      <ellipse cx="56" cy="78" rx="4" ry="7.5" transform="rotate(-8 56 78)" />
    </g>

    {/* Wooden Mill Base & Frame */}
    <rect x="64" y="92" width="114" height="72" rx="10" fill="url(#wm-wood)" stroke="#5c3412" strokeWidth="2" />
    {/* Wooden Grain Hopper Funnel on top */}
    <path
      d="M84 30 L158 30 L142 74 L100 74 Z"
      fill="#d89d57"
      stroke="#5c3412"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    {/* Golden Wheat Berries mounded inside the hopper */}
    <ellipse cx="121" cy="30" rx="33" ry="8" fill="#eab308" stroke="#92540d" strokeWidth="1.4" />
    <circle cx="110" cy="29" r="2.2" fill="#fef08a" />
    <circle cx="122" cy="27" r="2.2" fill="#fde047" />
    <circle cx="134" cy="30" r="2.2" fill="#fef08a" />

    {/* Rotating Granite Millstone Wheel */}
    <g
      transform={`translate(121, 118) rotate(${spinAngle})`}
      style={{ transition: 'transform 340ms cubic-bezier(0.16, 1, 0.3, 1)' }}
    >
      <circle cx="0" cy="0" r="34" fill="url(#wm-stone)" stroke="#625849" strokeWidth="2.2" />
      <circle cx="0" cy="0" r="26" fill="none" stroke="#857a69" strokeWidth="1.4" strokeDasharray="6 5" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <line
          key={deg}
          x1="0"
          y1="-10"
          x2="0"
          y2="-30"
          stroke="#726756"
          strokeWidth="1.5"
          transform={`rotate(${deg})`}
        />
      ))}
      <circle cx="0" cy="0" r="9" fill="#8b5320" stroke="#4e2c0e" strokeWidth="1.6" />
      <rect x="-3" y="-3" width="38" height="6.5" rx="3" fill="#c98e4c" stroke="#542e10" strokeWidth="1.4" />
      <circle cx="34" cy="0" r="5.5" fill="#9a5b24" stroke="#4e2c0e" strokeWidth="1.4" />
    </g>

    {/* Wooden Flour Chute Spout */}
    <path d="M174 128 L208 140 L204 150 L172 140 Z" fill="#c98e4c" stroke="#5c3412" strokeWidth="1.6" />

    {/* Falling Stone-Ground Flour Cascade */}
    <path
      d="M204 146 Q213 158 216 172"
      fill="none"
      stroke={flourTone === 'pastry' ? '#fffdf5' : '#e5c89b'}
      strokeWidth={isMilling ? '6.5' : '3.5'}
      strokeLinecap="round"
      opacity={isMilling ? 0.96 : 0.72}
    />

    {/* Linen Flour Sack & Bran Scoop */}
    <g transform="translate(192, 128)">
      <path
        d="M8 22 Q4 52 12 62 L52 62 Q60 52 56 22 Q46 14 32 14 Q18 14 8 22 Z"
        fill="url(#wm-sack)"
        stroke="#8d6538"
        strokeWidth="1.8"
      />
      <ellipse
        cx="32"
        cy="20"
        rx="18"
        ry="5.5"
        fill={flourTone === 'pastry' ? '#fffdf7' : '#e4c798'}
        stroke="#a88152"
        strokeWidth="1.2"
      />
      <path d="M12 26 Q32 30 52 26" fill="none" stroke="#c0575a" strokeWidth="2.2" />
      <text x="32" y="47" textAnchor="middle" fontSize="8" fontWeight="800" fill="#6b4420">
        {flourTone === 'pastry' ? 'PASTRY' : 'WHOLE'}
      </text>
      <text x="32" y="56" textAnchor="middle" fontSize="7" fontWeight="700" fill="#8b5e32">
        FLOUR
      </text>
    </g>

    <g fill="#fff8d6">
      <circle cx="212" cy="126" r="2.8" className="anim-farm-sparkle" />
      <circle cx="226" cy="116" r="2.2" className="anim-farm-sparkle-delay-1" />
      <circle cx="192" cy="112" r="2.4" className="anim-farm-sparkle-delay-2" />
    </g>
  </svg>
);

export const WheatMillAndCulturedWorkbench: React.FC<WheatMillAndCulturedWorkbenchProps> = ({
  inventory,
  millGrinds,
  starlightTreatUnlocked,
  onMillWheat,
  onCraftBonusTreat,
  onGoToPorch,
}) => {
  const [millMode, setMillMode] = useState<'pastryFlour' | 'wholeWheatFlour'>('pastryFlour');
  const [millAngle, setMillAngle] = useState(0);
  const [isMillingPulse, setIsMillingPulse] = useState(false);
  const [wheatAddedToHopper, setWheatAddedToHopper] = useState(false);
  const [millBanner, setMillBanner] = useState<string | null>(null);
  const [treatBanner, setTreatBanner] = useState<string | null>(null);
  const [treatBowlAdded, setTreatBowlAdded] = useState<Record<string, FarmResourceId[]>>({});

  const hasWheat = (inventory.wheatBerries || 0) >= 1;

  const handleTurnMill = () => {
    if (!hasWheat) {
      onGoToPorch('wheatBerries');
      return;
    }
    if (!wheatAddedToHopper) {
      setWheatAddedToHopper(true);
      setMillBanner('🌾 Wheat Berries poured into the hopper! Now turn the millstone!');
      window.setTimeout(() => setMillBanner(null), 2200);
      return;
    }
    setMillAngle((a) => a + 135);
    setIsMillingPulse(true);
    setWheatAddedToHopper(false);
    onMillWheat(millMode);
    setMillBanner(
      millMode === 'pastryFlour'
        ? '+1 Pastry Flour & +1 Wheat Bran saved!'
        : '+1 Whole Wheat Flour & +1 Wheat Bran saved!'
    );
    window.setTimeout(() => setIsMillingPulse(false), 380);
    window.setTimeout(() => setMillBanner(null), 2400);
  };

  const hasInputs = (inputs: Partial<Record<FarmResourceId, number>>) =>
    Object.entries(inputs).every(
      ([resId, qty]) => (inventory[resId as FarmResourceId] || 0) >= (qty || 1)
    );

  const handleToggleTreatIngredient = (treatId: string, resId: FarmResourceId) => {
    setTreatBowlAdded((prev) => {
      const current = prev[treatId] || [];
      if (current.includes(resId)) return prev;
      return {
        ...prev,
        [treatId]: [...current, resId],
      };
    });
  };

  return (
    <section className="relative rounded-3xl overflow-hidden border-2 border-[#b78249] shadow-md bg-[#faf1df]">
      <div className="pointer-events-none absolute inset-0 farm-sunbeams opacity-70" />

      <HangingDriedHerbsBeam
        variant="workbench"
        title="Stone-Ground Wheat Mill & Honey Treats"
        subtitle="Pour Meadowfarm wheat berries into the hopper, turn the stone mill for flour & bran, then pair them with Butter and K. K.'s Beehive honey!"
        rightSlot={
          <div className="flex items-center gap-2.5 text-xs font-bold text-amber-100 tabular-nums">
            <span>🌾 {inventory.wheatBerries || 0} Wheat</span>
            <span aria-hidden="true" className="text-amber-200/50">·</span>
            <span>🧁 {inventory.pastryFlour || 0} Pastry</span>
            <span aria-hidden="true" className="text-amber-200/50">·</span>
            <span>🥖 {inventory.wholeWheatFlour || 0} Whole</span>
            <span aria-hidden="true" className="hidden sm:inline text-amber-200/50">·</span>
            <span className="hidden sm:inline">🥣 {inventory.wheatBran || 0} Bran</span>
          </div>
        }
      />

      <div className="relative z-10 p-4 sm:p-6 pt-3 space-y-5">
        {/* ROW 1: WOODEN STONE-GROUND WHEAT MILL */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-5 rounded-2xl overflow-hidden border-2 border-[#a87139] bg-[#f7ebd2] flex flex-col shadow-xs">
            <div className="farm-wood-beam px-3.5 py-1.5 flex items-center justify-between text-[11px] font-bold text-amber-100">
              <span>Wooden Stone-Ground Mill</span>
              <span className="tabular-nums">{millGrinds} sacks milled</span>
            </div>
            <div className="relative flex-1 min-h-[195px]">
              <StoneWheatMillIllustration
                spinAngle={millAngle}
                isMilling={isMillingPulse}
                flourTone={millMode === 'pastryFlour' ? 'pastry' : 'whole'}
              />
              {millBanner && (
                <div className="pointer-events-none absolute bottom-2.5 inset-x-3 px-3 py-1.5 rounded-xl bg-emerald-800/95 text-white text-xs font-extrabold text-center shadow-md animate-bounce">
                  {millBanner}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl farm-parchment-textured farm-gold-frame p-4 sm:p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base sm:text-lg font-bold text-[#38210f] font-storybook">
                  🌾 Grind Meadowfarm Wheat Berries
                </h3>
                <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-[#e2f2e5] border border-[#96bf9d] text-[#184829]">
                  Zero-Waste: Saves Wheat Bran!
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#634326] leading-relaxed">
                Step 1: Pour <strong>Wheat Berries</strong> into the wooden hopper. Step 2: Turn the millstone for <strong>Pastry Flour</strong> or <strong>Whole Wheat Flour</strong> — every grind saves <strong>Wheat Bran</strong> too!
              </p>

              {/* Grind Setting Toggle */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setMillMode('pastryFlour')}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    millMode === 'pastryFlour'
                      ? 'bg-[#fef2cf] border-[#cf9434] ring-2 ring-[#f3d485] shadow-xs'
                      : 'bg-[#fffdf8] border-[#dcc091] hover:border-[#c89645]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#38210f] font-storybook">
                      🧁 Fine Pastry Flour
                    </span>
                    <span className="text-[11px] font-extrabold text-[#78460b] tabular-nums">
                      {inventory.pastryFlour || 0}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#6d4b2a] mt-0.5">
                    Silky flour for tarts, shortbread &amp; galettes
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setMillMode('wholeWheatFlour')}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    millMode === 'wholeWheatFlour'
                      ? 'bg-[#fef2cf] border-[#cf9434] ring-2 ring-[#f3d485] shadow-xs'
                      : 'bg-[#fffdf8] border-[#dcc091] hover:border-[#c89645]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#38210f] font-storybook">
                      🥖 Whole Wheat Flour
                    </span>
                    <span className="text-[11px] font-extrabold text-[#78460b] tabular-nums">
                      {inventory.wholeWheatFlour || 0}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#6d4b2a] mt-0.5">
                    Hearty stone-ground grain for honey bran muffins
                  </div>
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#e2c79a]">
              <div className="flex items-center flex-wrap gap-2 text-xs font-bold tabular-nums">
                <span
                  className={`px-2.5 py-1 rounded-full border ${
                    hasWheat
                      ? 'bg-[#e3f3e6] border-[#9bc4a2] text-[#1a4b2c]'
                      : 'bg-[#fde9e6] border-[#e2a7a1] text-[#8a2626]'
                  }`}
                >
                  🌾 {inventory.wheatBerries || 0}/1 Wheat Berries
                  {wheatAddedToHopper ? ' · ✓ In Hopper' : ''}
                </span>
                <span className="px-2.5 py-1 rounded-full border bg-[#fdf0c9] border-[#dfb862] text-[#6d3e09]">
                  🥣 {inventory.wheatBran || 0} Wheat Bran
                </span>
              </div>

              <button
                type="button"
                onClick={handleTurnMill}
                className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all active:scale-97 whitespace-nowrap shrink-0 cursor-pointer shadow-xs ${
                  !hasWheat
                    ? 'bg-[#fdf0c9] hover:bg-[#fae4a7] border border-[#dfb761] text-[#552f09]'
                    : !wheatAddedToHopper
                    ? 'bg-emerald-800 hover:bg-emerald-900 text-white'
                    : 'bg-amber-700 hover:bg-amber-800 text-white'
                }`}
              >
                {!hasWheat
                  ? '🌾 Grab Wheat Berries on Porch ↓'
                  : !wheatAddedToHopper
                  ? '🌾 Step 1: Pour Wheat Berries In!'
                  : millMode === 'pastryFlour'
                  ? '⚙️ Step 2: Grind Pastry Flour + Bran'
                  : '⚙️ Step 2: Grind Whole Wheat + Bran'}
              </button>
            </div>
          </div>
        </div>

        {/* ROW 2: BONUS STORYBOOK TREATS (WHEAT + BUTTER + BEEHIVE HONEY) */}
        <div className="rounded-2xl overflow-hidden farm-parchment-textured farm-gold-frame">
          <GinghamClothTrim tone="rose" />
          <div className="p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-[#38210f] font-storybook inline-flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-600" />
                  <span>Wheat, Butter &amp; Honey Treats</span>
                </h3>
                <p className="text-xs text-[#664629] mt-0.5">
                  Tap each ingredient to put it in the mixing bowl, then bake sweet treats with your flour, butter &amp; honey!
                </p>
              </div>
              <div className="flex items-center gap-2 text-[11px] font-bold text-[#5e3a17] tabular-nums shrink-0">
                <span className="px-2 py-0.5 rounded-full bg-[#fef1bf] border border-[#e0ba64]">
                  🧈 {inventory.butter || 0} Butter
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#fde8c3] border border-[#dfae60]">
                  🍯 {inventory.honey || 0} Honey
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#f6ecd2] border border-[#d6b676]">
                  🐝 {inventory.rawHoneycomb || 0} Comb
                </span>
              </div>
            </div>

            {treatBanner && (
              <div className="px-3.5 py-2 rounded-xl bg-[#e2f3e6] border border-[#8cbf97] text-[#174a29] text-xs font-extrabold">
                ✨ {treatBanner}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {STORYBOOK_BONUS_TREATS.map((treat) => {
                const isLocked = Boolean(treat.requiresStarlightUnlock && !starlightTreatUnlocked);
                const ready = !isLocked && hasInputs(treat.inputs);
                const count = inventory[treat.id] || 0;
                const inputKeys = Object.keys(treat.inputs) as FarmResourceId[];
                const addedKeys = treatBowlAdded[treat.id] || [];
                const allAdded = ready && inputKeys.every((k) => addedKeys.includes(k));
                const nextMissingToDrop = inputKeys.find((k) => !addedKeys.includes(k));

                return (
                  <div
                    key={treat.id}
                    className={`rounded-2xl p-3.5 border flex flex-col justify-between gap-2.5 transition-all ${
                      isLocked
                        ? 'bg-[#f4efe9] border-[#cfc2db] opacity-90'
                        : ready
                        ? 'bg-[#fffdf8] border-[#cf9940] shadow-xs'
                        : 'bg-[#fcf6ea] border-[#dec394]'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-1.5">
                        <span
                          className={`w-8 h-8 rounded-xl border flex items-center justify-center text-base leading-none ${treat.accentBg} ${treat.accentBorder}`}
                        >
                          {isLocked ? <Lock className="w-4 h-4 text-violet-700" /> : treat.emoji}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold tabular-nums bg-[#fdf0c9] border border-[#dfb862] text-[#6d3e09]">
                          {count} baked
                        </span>
                      </div>
                      <div className="text-xs font-bold text-[#38210f] font-storybook leading-snug">
                        {treat.name}
                      </div>
                      <p className="text-[11px] text-[#664629] leading-snug">{treat.description}</p>
                    </div>

                    {isLocked ? (
                      <div className="px-2.5 py-2 rounded-xl bg-violet-50 border border-violet-200 text-[10px] font-bold text-violet-900 leading-snug">
                        Redeem a 🌙 Night Harvest basket code in the Meadowfarm Mailbox below to unlock!
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div className="flex flex-wrap gap-1">
                          {Object.entries(treat.inputs).map(([resId, qty]) => {
                            const k = resId as FarmResourceId;
                            const have = inventory[k] || 0;
                            const ok = have >= (qty || 1);
                            const isInBowl = ok && addedKeys.includes(k);

                            return (
                              <button
                                key={k}
                                type="button"
                                disabled={!ok || isInBowl}
                                onClick={() => handleToggleTreatIngredient(treat.id, k)}
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border tabular-nums transition-all ${
                                  isInBowl
                                    ? 'bg-emerald-700 border-emerald-800 text-white cursor-default'
                                    : ok
                                    ? 'bg-[#e3f3e6] hover:bg-[#cde9d3] border-[#78ad83] text-[#1a4a2a] cursor-pointer'
                                    : 'bg-[#fde9e6] border-[#e2a7a1] text-[#8a2626] cursor-not-allowed'
                                }`}
                              >
                                {isInBowl ? '✓ ' : '+ '}
                                {FARM_RESOURCES[k].emoji} {FARM_RESOURCES[k].shortName} ({have}/{qty})
                              </button>
                            );
                          })}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            if (!ready) return;
                            if (!allAdded && nextMissingToDrop) {
                              handleToggleTreatIngredient(treat.id, nextMissingToDrop);
                              return;
                            }
                            onCraftBonusTreat(treat);
                            setTreatBowlAdded((prev) => ({ ...prev, [treat.id]: [] }));
                            setTreatBanner(
                              `${treat.emoji} ${treat.name} baked for your Storybook Pantry (+${treat.starReward} Stars)!`
                            );
                            window.setTimeout(() => setTreatBanner(null), 3200);
                          }}
                          disabled={!ready}
                          className={`w-full py-2 px-2.5 rounded-xl text-[11px] font-extrabold transition-colors ${
                            !ready
                              ? 'bg-[#efe4ce] text-[#8a6a44] cursor-not-allowed'
                              : allAdded
                              ? 'bg-amber-700 hover:bg-amber-800 text-white cursor-pointer shadow-xs'
                              : 'bg-emerald-800 hover:bg-emerald-900 text-white cursor-pointer shadow-xs'
                          }`}
                        >
                          {!ready
                            ? 'Gather Items'
                            : allAdded
                            ? `Bake ${treat.emoji} (+${treat.starReward} ★)`
                            : nextMissingToDrop
                            ? `Put ${FARM_RESOURCES[nextMissingToDrop].emoji} ${FARM_RESOURCES[nextMissingToDrop].shortName} In`
                            : 'Bake Treat'}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
