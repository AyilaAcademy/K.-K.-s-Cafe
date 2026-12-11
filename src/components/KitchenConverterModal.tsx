import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { 
  X, 
  Scale, 
  Repeat, 
  Layers, 
  Sparkles, 
  Search, 
  Check, 
  Calculator,
  ArrowRightLeft,
  Info
} from 'lucide-react';

interface KitchenConverterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface IngredientWeightRatio {
  name: string;
  category: string;
  gramsPerCup: number;
  ozPerCup: number;
  note?: string;
}

const INGREDIENT_WEIGHTS: IngredientWeightRatio[] = [
  { name: 'All-Purpose Flour (spooned & leveled)', category: 'Flour & Starches', gramsPerCup: 120, ozPerCup: 4.23, note: 'Fluff with a fork before measuring' },
  { name: 'Bread Flour', category: 'Flour & Starches', gramsPerCup: 127, ozPerCup: 4.48 },
  { name: 'Cake Flour', category: 'Flour & Starches', gramsPerCup: 114, ozPerCup: 4.02 },
  { name: 'Almond Flour', category: 'Flour & Starches', gramsPerCup: 96, ozPerCup: 3.39 },
  { name: 'Cornstarch', category: 'Flour & Starches', gramsPerCup: 128, ozPerCup: 4.52 },
  { name: 'Granulated White Sugar', category: 'Sugars & Sweeteners', gramsPerCup: 200, ozPerCup: 7.05 },
  { name: 'Brown Sugar (firmly packed)', category: 'Sugars & Sweeteners', gramsPerCup: 220, ozPerCup: 7.76 },
  { name: 'Powdered / Confectioners Sugar', category: 'Sugars & Sweeteners', gramsPerCup: 120, ozPerCup: 4.23, note: 'Sift for cloud-soft frosting' },
  { name: 'Honey or Pure Maple Syrup', category: 'Sugars & Sweeteners', gramsPerCup: 340, ozPerCup: 12.0 },
  { name: 'Unsalted Butter (1 stick = 1/2 cup)', category: 'Dairy & Fats', gramsPerCup: 227, ozPerCup: 8.0, note: '1 stick = 113.5g = 8 tbsp' },
  { name: 'Heavy Whipping Cream', category: 'Dairy & Fats', gramsPerCup: 240, ozPerCup: 8.47 },
  { name: 'Whole Milk / Water', category: 'Dairy & Fats', gramsPerCup: 240, ozPerCup: 8.47 },
  { name: 'Vegetable / Canola Oil', category: 'Dairy & Fats', gramsPerCup: 218, ozPerCup: 7.69 },
  { name: 'Dutch Cocoa Powder (unsweetened)', category: 'Mix-ins & Chocolate', gramsPerCup: 100, ozPerCup: 3.53 },
  { name: 'Semi-Sweet Chocolate Chips', category: 'Mix-ins & Chocolate', gramsPerCup: 170, ozPerCup: 6.0 },
  { name: 'Old-Fashioned Rolled Oats', category: 'Grains & Nuts', gramsPerCup: 90, ozPerCup: 3.17 },
  { name: 'Finely Chopped Walnuts / Pecans', category: 'Grains & Nuts', gramsPerCup: 115, ozPerCup: 4.06 },
];

interface SubstituteItem {
  ingredient: string;
  substitute: string;
  ratio: string;
  tip: string;
  category: 'Leavening & Dairy' | 'Eggs & Binding' | 'Sugars & Extracts' | 'Flours & Thickener';
}

const COMMON_SUBSTITUTES: SubstituteItem[] = [
  {
    ingredient: 'Buttermilk (1 cup)',
    substitute: '1 cup Whole Milk + 1 tbsp Fresh Lemon Juice or White Vinegar',
    ratio: '1:1 replacement',
    tip: 'Stir together and let sit for 5 minutes until softly curdled. Imparts the exact same tangy tenderness!',
    category: 'Leavening & Dairy',
  },
  {
    ingredient: 'Cake Flour (1 cup)',
    substitute: '1 cup All-Purpose Flour minus 2 tbsp + 2 tbsp Cornstarch',
    ratio: '1:1 replacement',
    tip: 'Sift the flour and cornstarch together twice to aerate and mimic the low-protein softness of cake flour.',
    category: 'Flours & Thickener',
  },
  {
    ingredient: '1 Large Egg (For Moisture & Softness)',
    substitute: '¼ cup Unsweetened Applesauce OR ½ mashed ripe Banana',
    ratio: '¼ cup per egg',
    tip: 'Great for brownies, quick breads, and soft muffins. Adds wonderful natural moisture.',
    category: 'Eggs & Binding',
  },
  {
    ingredient: '1 Large Egg (For Fluffiness & Rise)',
    substitute: '¼ cup Plain Greek Yogurt OR 1 tbsp Ground Flaxseed + 3 tbsp Water',
    ratio: '¼ cup yogurt per egg',
    tip: 'If using flaxseed, let sit for 5 minutes until gelatinous and thick.',
    category: 'Eggs & Binding',
  },
  {
    ingredient: 'Baking Powder (1 tsp)',
    substitute: '¼ tsp Baking Soda + ½ tsp Cream of Tartar',
    ratio: '1:1 total leavening strength',
    tip: 'Cream of tartar provides the acid needed to activate the baking soda instantly.',
    category: 'Leavening & Dairy',
  },
  {
    ingredient: 'Dark or Light Brown Sugar (1 cup)',
    substitute: '1 cup Granulated White Sugar + 1 tbsp Molasses (or Pure Maple Syrup)',
    ratio: '1:1 cup',
    tip: 'Mix in a bowl with a fork until the sugar is moist and evenly golden brown.',
    category: 'Sugars & Extracts',
  },
  {
    ingredient: 'Powdered / Confectioners Sugar (1 cup)',
    substitute: '1 cup Granulated Sugar + 1 tsp Cornstarch blended on high for 45 sec',
    ratio: '1:1 cup',
    tip: 'Blend in a dry blender or food processor until powdery white and velvety.',
    category: 'Sugars & Extracts',
  },
  {
    ingredient: 'Heavy Whipping Cream (1 cup, for baking batter)',
    substitute: '¾ cup Whole Milk + ¼ cup Melted Unsalted Butter',
    ratio: '1:1 cup in batters',
    tip: 'Adds the rich fat content of heavy cream (note: will not whip into stiff peaks).',
    category: 'Leavening & Dairy',
  },
  {
    ingredient: 'Pure Vanilla Extract (1 tsp)',
    substitute: '½ tsp Pure Almond Extract OR 1 tbsp Maple Syrup OR pinch Cinnamon',
    ratio: 'Adjust to taste',
    tip: 'Almond extract is stronger than vanilla, so use half the amount.',
    category: 'Sugars & Extracts',
  },
  {
    ingredient: 'Unsalted Butter (1 cup / 2 sticks)',
    substitute: '1 cup Refined Coconut Oil OR ¾ cup Vegetable / Canola Oil',
    ratio: '1:1 for coconut oil',
    tip: 'Vegetable oil makes cakes and brownies extra moist and fudgy!',
    category: 'Leavening & Dairy',
  },
];

const PAN_COMPARISONS = [
  {
    panA: '9" Round Cake Pan',
    areaA: '63.6 sq inches',
    panB: '8" Square Baking Pan',
    areaB: '64.0 sq inches',
    relationship: 'Exact 1:1 Direct Swap! Same bake time and depth.',
    badge: '⭐ Perfect Match',
  },
  {
    panA: '9x13" Sheet Cake Pan',
    areaA: '117 sq inches',
    panB: 'Two 8" Round Cake Pans (or 24 Cupcakes)',
    areaB: '100 sq inches (2x 50)',
    relationship: 'Split batter evenly across two 8" rounds or 24 standard cupcake liners.',
    badge: '🍰 2-Layer Swap',
  },
  {
    panA: '8" Round Cake Pan',
    areaA: '50.3 sq inches',
    panB: '9" Round Cake Pan',
    areaB: '63.6 sq inches',
    relationship: 'Scale recipe by 1.25x, or bake 3-5 mins less since batter will be thinner in 9" pan.',
    badge: '📐 Scaled 1.25x',
  },
  {
    panA: '8.5x4.5" Loaf Pan (6 cups)',
    areaA: '38.2 sq inches',
    panB: '8" Round Pan or 9" Square Pan',
    areaB: '50-64 sq inches',
    relationship: 'Bakes ~10 mins faster in a square or round pan than in a deep loaf pan.',
    badge: '🍞 Loaf to Round',
  },
];

export const KitchenConverterModal: React.FC<KitchenConverterModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'weights' | 'subs' | 'pans'>('weights');

  // Converter state
  const [selectedIngredientName, setSelectedIngredientName] = useState<string>(INGREDIENT_WEIGHTS[0].name);
  const [inputValue, setInputValue] = useState<string>('1');
  const [inputUnit, setInputUnit] = useState<'cups' | 'grams'>('cups');

  // Search filter for substitutes
  const [subSearch, setSubSearch] = useState('');

  if (!isOpen) return null;

  const currentItem = INGREDIENT_WEIGHTS.find((i) => i.name === selectedIngredientName) || INGREDIENT_WEIGHTS[0];
  const numVal = parseFloat(inputValue) || 0;

  // Calculated conversions
  let cupsCalculated = 0;
  let gramsCalculated = 0;
  let ozCalculated = 0;

  if (inputUnit === 'cups') {
    cupsCalculated = numVal;
    gramsCalculated = Math.round(numVal * currentItem.gramsPerCup * 10) / 10;
    ozCalculated = Math.round(numVal * currentItem.ozPerCup * 100) / 100;
  } else {
    gramsCalculated = numVal;
    cupsCalculated = currentItem.gramsPerCup > 0 ? Math.round((numVal / currentItem.gramsPerCup) * 100) / 100 : 0;
    ozCalculated = Math.round((numVal / 28.3495) * 100) / 100;
  }

  const filteredSubs = COMMON_SUBSTITUTES.filter((s) =>
    s.ingredient.toLowerCase().includes(subSearch.toLowerCase()) ||
    s.substitute.toLowerCase().includes(subSearch.toLowerCase()) ||
    s.category.toLowerCase().includes(subSearch.toLowerCase())
  );

  const modalContent = (
    <div 
      className="fixed inset-0 z-[99999] bg-stone-900/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto animate-in fade-in"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-3xl border border-stone-200 shadow-2xl w-full max-w-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col relative z-10 transition-all ring-1 ring-black/10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-pink-600 via-rose-600 to-amber-600 p-4 sm:p-5 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-xl shadow-xs shrink-0">
              ⚖️
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-200 block">
                K. K. Café Kitchen Tools
              </span>
              <h3 className="text-base sm:text-lg font-bold font-display text-white">
                Baker&apos;s Converter &amp; Substitutions
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-black/20 hover:bg-black/35 flex items-center justify-center text-white transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Segmented Mode Tabs */}
        <div className="px-4 sm:px-6 pt-3 pb-2 border-b border-stone-100 bg-stone-50/60 shrink-0">
          <div className="grid grid-cols-3 gap-1.5 p-1 bg-stone-200/70 rounded-2xl">
            <button
              type="button"
              onClick={() => setActiveTab('weights')}
              className={`py-2 px-2 sm:px-3 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'weights'
                  ? 'bg-white text-pink-950 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Scale className="w-3.5 h-3.5 text-pink-600" />
              <span>Weight ⇄ Cups</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('subs')}
              className={`py-2 px-2 sm:px-3 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'subs'
                  ? 'bg-white text-pink-950 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Repeat className="w-3.5 h-3.5 text-rose-600" />
              <span>Substitutions</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('pans')}
              className={`py-2 px-2 sm:px-3 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'pans'
                  ? 'bg-white text-pink-950 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Layers className="w-3.5 h-3.5 text-amber-600" />
              <span>Pan Sizes</span>
            </button>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="p-4 sm:p-6 overflow-y-auto max-h-[calc(92vh-150px)] space-y-5">
          
          {/* TAB 1: WEIGHT & VOLUME CONVERTER */}
          {activeTab === 'weights' && (
            <div className="space-y-4 animate-in fade-in">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-stone-700 flex items-center justify-between">
                  <span>Select Ingredient:</span>
                  <span className="text-[10px] text-stone-400 font-normal">Based on standard bakery density</span>
                </label>
                <select
                  value={selectedIngredientName}
                  onChange={(e) => setSelectedIngredientName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs font-semibold border border-stone-200 rounded-xl bg-white focus:outline-hidden focus:ring-2 focus:ring-pink-500 shadow-2xs"
                >
                  {INGREDIENT_WEIGHTS.map((item) => (
                    <option key={item.name} value={item.name}>
                      {item.name} ({item.gramsPerCup}g / cup)
                    </option>
                  ))}
                </select>
                {currentItem.note && (
                  <p className="text-[11px] text-pink-700 font-medium">
                    💡 {currentItem.note}
                  </p>
                )}
              </div>

              {/* Input Card */}
              <div className="p-4 bg-gradient-to-br from-pink-50/70 via-rose-50/40 to-amber-50/40 rounded-2xl border border-pink-200/80 space-y-3">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex-1 min-w-[140px]">
                    <label className="text-[11px] font-bold text-stone-700 block mb-1">
                      Enter Amount:
                    </label>
                    <input
                      type="number"
                      step="any"
                      min="0"
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      className="w-full px-3 py-2 text-base font-bold text-stone-900 border border-pink-300 rounded-xl bg-white focus:outline-hidden focus:ring-2 focus:ring-pink-500 font-mono shadow-2xs"
                    />
                  </div>

                  <div className="w-36">
                    <label className="text-[11px] font-bold text-stone-700 block mb-1">
                      Unit:
                    </label>
                    <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-pink-200">
                      <button
                        type="button"
                        onClick={() => setInputUnit('cups')}
                        className={`flex-1 py-1 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                          inputUnit === 'cups'
                            ? 'bg-pink-600 text-white'
                            : 'text-stone-600 hover:text-stone-900'
                        }`}
                      >
                        Cups
                      </button>
                      <button
                        type="button"
                        onClick={() => setInputUnit('grams')}
                        className={`flex-1 py-1 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                          inputUnit === 'grams'
                            ? 'bg-pink-600 text-white'
                            : 'text-stone-600 hover:text-stone-900'
                        }`}
                      >
                        Grams
                      </button>
                    </div>
                  </div>
                </div>

                {/* Quick Fractions Buttons (when in cups) */}
                {inputUnit === 'cups' && (
                  <div className="flex items-center gap-1.5 flex-wrap pt-1">
                    <span className="text-[10px] font-bold text-stone-500">Quick Cups:</span>
                    {['0.25', '0.33', '0.5', '0.75', '1', '1.5', '2'].map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setInputValue(val)}
                        className={`px-2 py-0.5 text-[11px] font-semibold rounded-md border transition-all cursor-pointer ${
                          inputValue === val
                            ? 'bg-pink-600 text-white border-pink-600 font-bold'
                            : 'bg-white hover:bg-pink-100/60 border-stone-200 text-stone-700'
                        }`}
                      >
                        {val === '0.25' ? '¼' : val === '0.33' ? '⅓' : val === '0.5' ? '½' : val === '0.75' ? '¾' : val} cup
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Conversion Result Cards */}
              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="p-3 bg-stone-50 rounded-2xl border border-stone-200">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block">
                    Volume
                  </span>
                  <span className="text-base sm:text-lg font-bold text-stone-900 font-mono mt-0.5 block tabular-nums">
                    {cupsCalculated} {cupsCalculated === 1 ? 'cup' : 'cups'}
                  </span>
                </div>

                <div className="p-3 bg-pink-50 rounded-2xl border border-pink-200">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-pink-700 block">
                    Metric Weight
                  </span>
                  <span className="text-base sm:text-lg font-bold text-pink-950 font-mono mt-0.5 block tabular-nums">
                    {gramsCalculated} g
                  </span>
                </div>

                <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 block">
                    Ounces
                  </span>
                  <span className="text-base sm:text-lg font-bold text-amber-950 font-mono mt-0.5 block tabular-nums">
                    {ozCalculated} oz
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: INGREDIENT SUBSTITUTIONS */}
          {activeTab === 'subs' && (
            <div className="space-y-4 animate-in fade-in">
              <div className="relative">
                <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={subSearch}
                  onChange={(e) => setSubSearch(e.target.value)}
                  placeholder="Search ingredient (e.g. buttermilk, egg, vanilla, cake flour...)"
                  className="w-full pl-9 pr-3.5 py-2 text-xs border border-stone-200 rounded-xl bg-stone-50/70 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-pink-500"
                />
              </div>

              <div className="space-y-2.5">
                {filteredSubs.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 bg-stone-50 hover:bg-pink-50/40 rounded-2xl border border-stone-200 transition-colors space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-xs font-bold text-pink-950 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-pink-600" />
                        <span>Out of: <strong>{item.ingredient}</strong></span>
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-white border border-stone-200 text-stone-600">
                        {item.ratio}
                      </span>
                    </div>

                    <p className="text-xs font-semibold text-emerald-800 bg-emerald-50/90 border border-emerald-200 p-2 rounded-xl">
                      ✓ Use: {item.substitute}
                    </p>

                    <p className="text-[11px] text-stone-600 leading-relaxed italic">
                      💡 {item.tip}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: PAN SIZES SCALING */}
          {activeTab === 'pans' && (
            <div className="space-y-4 animate-in fade-in">
              <div className="p-3.5 bg-amber-50/80 rounded-2xl border border-amber-200 text-xs text-amber-950 space-y-1">
                <span className="font-bold block flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-amber-700" />
                  Baker Pan Conversion Rule of Thumb:
                </span>
                <p className="text-[11px] text-amber-900 leading-relaxed">
                  As long as the surface area of two pans is close (within 10%), you can directly swap pans without changing baking temperature!
                </p>
              </div>

              <div className="space-y-2.5">
                {PAN_COMPARISONS.map((comp, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 bg-white rounded-2xl border border-stone-200 shadow-2xs space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-pink-100 text-pink-800">
                        {comp.badge}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-2.5 bg-stone-50 rounded-xl border border-stone-100">
                        <span className="text-[10px] font-bold text-stone-400 block">Pan A:</span>
                        <span className="font-bold text-stone-800">{comp.panA}</span>
                        <span className="text-[10px] text-stone-500 block">({comp.areaA})</span>
                      </div>

                      <div className="p-2.5 bg-stone-50 rounded-xl border border-stone-100">
                        <span className="text-[10px] font-bold text-stone-400 block">Swap For Pan B:</span>
                        <span className="font-bold text-stone-800">{comp.panB}</span>
                        <span className="text-[10px] text-stone-500 block">({comp.areaB})</span>
                      </div>
                    </div>

                    <p className="text-xs text-stone-700 leading-relaxed font-medium">
                      🧁 {comp.relationship}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-stone-50 border-t border-stone-100 flex items-center justify-between shrink-0">
          <span className="text-[11px] text-stone-500 font-medium">
            K. K. Café Baking Studio
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-pink-600 hover:bg-pink-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );

  if (typeof document !== 'undefined') {
    return createPortal(modalContent, document.body);
  }

  return modalContent;
};
