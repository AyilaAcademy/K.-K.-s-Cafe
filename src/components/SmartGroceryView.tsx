import React, { useState, useEffect } from 'react';
import { 
  ShoppingBag, 
  CheckCircle2, 
  Circle, 
  Printer, 
  Copy, 
  Check, 
  Plus, 
  Trash2, 
  ChevronDown, 
  ChevronUp, 
  RotateCcw,
  Store,
  UtensilsCrossed,
  ShoppingCart,
  Home,
  Sparkles,
  PackageCheck,
  ArrowRight,
  ArrowLeft,
  Columns,
  List,
  HelpCircle,
  Download
} from 'lucide-react';
import { Treat, IngredientCategory } from '../types/treat';
import { 
  aggregateIngredients, 
  CATEGORY_ORDER, 
  CATEGORY_LABELS, 
  AggregatedItem 
} from '../utils/groceryAggregator';
import { ExtraGroceryItem, formatAmount } from '../utils/storage';
import { 
  BakingSupplyItem, 
  fetchSharedSupplies, 
  pushSharedSupplies, 
  pushSharedSingleSupply, 
  deleteSharedSupply 
} from '../utils/syncApi';
import { PrintModal } from './PrintModal';
import { HOLIDAY_HERO_BANNER, NATURAL_HERO_BANNER } from '../constants/assets';

interface SmartGroceryViewProps {
  treats: Treat[];
  selectedTreatIds: string[];
  onToggleSelectTreat: (treatId: string) => void;
  onSelectAllTreats: () => void;
  onClearSelectedTreats: () => void;
  onUpdateTreatMultiplier: (treatId: string, multiplier: number) => void;
  extraItems: ExtraGroceryItem[];
  onAddExtraItem: (name: string, amount: string, category: IngredientCategory, inPantry?: boolean) => void;
  onToggleExtraItem: (id: string) => void;
  onDeleteExtraItem: (id: string) => void;
  onToggleExtraPantry?: (id: string) => void;
  onMoveAllExtraToNeedToBuy?: () => void;
  onMoveAllExtraToPantry?: () => void;
  onNavigateTab?: (tab: string) => void;
  isHolidayTheme?: boolean;
}

const STORAGE_KEY_PANTRY_OVERRIDES = 'sugarcraft_pantry_overrides_v1';
const STORAGE_KEY_PURCHASED_ITEMS = 'sugarcraft_purchased_items_v1';
const STORAGE_KEY_SUPPLIES_CACHE = 'sugarcraft_supplies_cache_v1';

export const SmartGroceryView: React.FC<SmartGroceryViewProps> = ({
  treats,
  selectedTreatIds,
  onToggleSelectTreat,
  onSelectAllTreats,
  onClearSelectedTreats,
  onUpdateTreatMultiplier,
  extraItems,
  onAddExtraItem,
  onToggleExtraItem,
  onDeleteExtraItem,
  onToggleExtraPantry,
  onMoveAllExtraToNeedToBuy,
  onMoveAllExtraToPantry,
  onNavigateTab,
  isHolidayTheme = true,
}) => {
  // Shared Supplies List State (Separated non-food baking tools & equipment)
  const [supplies, setSupplies] = useState<BakingSupplyItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_SUPPLIES_CACHE);
      if (raw) return JSON.parse(raw);
    } catch {}
    return [
      { id: 'sup-1', name: 'Parchment Paper Sheets', amount: '1 roll / pack', inStock: true, category: 'Liners & Wraps' },
      { id: 'sup-2', name: 'Cupcake Paper Liners', amount: '50-100 count', inStock: true, category: 'Liners & Wraps' },
      { id: 'sup-3', name: 'Star Cookie Cutters', amount: '1 set', inStock: true, category: 'Cutters & Molds' },
      { id: 'sup-4', name: 'Disposable Piping Bags & Tips', amount: '1 box (12")', inStock: false, category: 'Decorating Tools' },
      { id: 'sup-5', name: 'Silicone Frosting Spatula', amount: '2 count', inStock: true, category: 'Utensils' },
      { id: 'sup-6', name: '12-Cup Muffin Pan', amount: '1 pan', inStock: true, category: 'Bakeware' },
      { id: 'sup-7', name: 'Gold Star Treat Boxes / Ribbons', amount: '1 pack', inStock: false, category: 'Packaging' },
    ];
  });
  const [isSuppliesCollapsed, setIsSuppliesCollapsed] = useState(false);
  const [newSupplyName, setNewSupplyName] = useState('');
  const [newSupplyAmount, setNewSupplyAmount] = useState('');
  const [newSupplyCategory, setNewSupplyCategory] = useState('Liners & Wraps');

  // Live Cross-Baker Sync for Supplies
  useEffect(() => {
    const loadSupplies = () => {
      fetchSharedSupplies().then((serverSupplies) => {
        if (serverSupplies && Array.isArray(serverSupplies) && serverSupplies.length > 0) {
          setSupplies(serverSupplies);
          localStorage.setItem(STORAGE_KEY_SUPPLIES_CACHE, JSON.stringify(serverSupplies));
        }
      });
    };
    loadSupplies();
    const interval = setInterval(loadSupplies, 7000);
    window.addEventListener('focus', loadSupplies);
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', loadSupplies);
    };
  }, []);

  // Purchased set
  const [purchasedItemIds, setPurchasedItemIds] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_PURCHASED_ITEMS);
      return raw ? new Set(JSON.parse(raw)) : new Set();
    } catch {
      return new Set();
    }
  });

  // Pantry state overrides: key -> true (in pantry), key -> false (need to buy)
  const [pantryOverrides, setPantryOverrides] = useState<Map<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_PANTRY_OVERRIDES);
      return raw ? new Map(JSON.parse(raw)) : new Map();
    } catch {
      return new Map();
    }
  });

  const [copied, setCopied] = useState(false);
  const [filterMode, setFilterMode] = useState<'to_buy' | 'pantry' | 'split' | 'purchased' | 'all'>('to_buy');
  const [collapsedCategories, setCollapsedCategories] = useState<Set<string>>(new Set());
  const [showHelpGuide, setShowHelpGuide] = useState(false);
  const [showPrintModal, setShowPrintModal] = useState(false);

  // Save purchased IDs to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PURCHASED_ITEMS, JSON.stringify(Array.from(purchasedItemIds)));
    } catch (e) {
      console.error(e);
    }
  }, [purchasedItemIds]);

  // Save pantry overrides to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PANTRY_OVERRIDES, JSON.stringify(Array.from(pantryOverrides.entries())));
    } catch (e) {
      console.error(e);
    }
  }, [pantryOverrides]);

  // Build selected treats list with their current multipliers
  const activeSelectedTreats = treats
    .filter((t) => selectedTreatIds.includes(t.id))
    .map((t) => ({ treat: t, multiplier: t.currentMultiplier || 1 }));

  // Aggregate ingredients
  const aggregatedIngredients = aggregateIngredients(
    activeSelectedTreats,
    purchasedItemIds,
    pantryOverrides
  );

  // Combine with extra items
  const allListItems: AggregatedItem[] = [
    ...aggregatedIngredients,
    ...extraItems.map((ex) => ({
      id: ex.id,
      name: ex.name,
      totalAmount: 1,
      unit: ex.amount,
      category: (ex.category as IngredientCategory) || 'Pantry Extras',
      formattedAmount: ex.amount,
      sources: [{ treatTitle: ex.inPantry ? 'Kitchen Pantry Item' : 'Custom Shopping Item', amount: 1, unit: ex.amount }],
      isPurchased: ex.checked,
      isInPantry: !!ex.inPantry,
      isCustom: true,
    })),
  ];

  // Toggle purchased checkbox
  const togglePurchased = (id: string, isCustom?: boolean) => {
    if (isCustom) {
      onToggleExtraItem(id);
      return;
    }
    setPurchasedItemIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // Move item between In Pantry <-> Need to Buy
  const handleTogglePantryStatus = (id: string, currentInPantry: boolean, isCustom?: boolean) => {
    if (isCustom && onToggleExtraPantry) {
      onToggleExtraPantry(id);
      return;
    }

    setPantryOverrides((prev) => {
      const next = new Map(prev);
      next.set(id, !currentInPantry);
      return next;
    });
  };

  // Bulk action: Move all items currently in pantry to "Need to Buy"
  const handleMoveAllToNeedToBuy = () => {
    setPantryOverrides((prev) => {
      const next = new Map(prev);
      allListItems.forEach((item) => {
        if (!item.isCustom) {
          next.set(item.id, false); // false = Need to Buy
        }
      });
      return next;
    });
    if (onMoveAllExtraToNeedToBuy) {
      onMoveAllExtraToNeedToBuy();
    }
  };

  // Bulk action: Mark all items as already in pantry
  const handleMarkAllAsInPantry = () => {
    setPantryOverrides((prev) => {
      const next = new Map(prev);
      allListItems.forEach((item) => {
        if (!item.isCustom) {
          next.set(item.id, true); // true = In Pantry
        }
      });
      return next;
    });
    if (onMoveAllExtraToPantry) {
      onMoveAllExtraToPantry();
    }
  };

  // Supplies Handlers (Cross-baker shared equipment & tools)
  const handleToggleSupplyStock = (id: string) => {
    setSupplies((prev) => {
      const updated = prev.map((s) => (s.id === id ? { ...s, inStock: !s.inStock } : s));
      localStorage.setItem(STORAGE_KEY_SUPPLIES_CACHE, JSON.stringify(updated));
      pushSharedSupplies(updated);
      return updated;
    });
  };

  const handleAddSupply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSupplyName.trim()) return;
    const newItem: BakingSupplyItem = {
      id: `sup-${Date.now()}`,
      name: newSupplyName.trim(),
      amount: newSupplyAmount.trim() || '1 pack',
      inStock: false,
      category: newSupplyCategory,
    };
    setSupplies((prev) => {
      const updated = [newItem, ...prev];
      localStorage.setItem(STORAGE_KEY_SUPPLIES_CACHE, JSON.stringify(updated));
      pushSharedSingleSupply(newItem);
      return updated;
    });
    setNewSupplyName('');
    setNewSupplyAmount('');
  };

  const handleDeleteSupply = (id: string) => {
    setSupplies((prev) => {
      const updated = prev.filter((s) => s.id !== id);
      localStorage.setItem(STORAGE_KEY_SUPPLIES_CACHE, JSON.stringify(updated));
      deleteSharedSupply(id);
      return updated;
    });
  };

  const handleQuickAddSupply = (name: string, amount: string, category: string) => {
    const existing = supplies.find((s) => s.name.toLowerCase() === name.toLowerCase());
    if (existing) {
      handleToggleSupplyStock(existing.id);
      return;
    }
    const newItem: BakingSupplyItem = {
      id: `sup-${Date.now()}`,
      name,
      amount,
      inStock: true,
      category,
    };
    setSupplies((prev) => {
      const updated = [...prev, newItem];
      localStorage.setItem(STORAGE_KEY_SUPPLIES_CACHE, JSON.stringify(updated));
      pushSharedSingleSupply(newItem);
      return updated;
    });
  };

  const toggleCategoryCollapse = (cat: string) => {
    setCollapsedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  };

  // Metrics
  const totalCount = allListItems.length;
  const pantryItems = allListItems.filter((i) => i.isInPantry);
  const inPantryCount = pantryItems.length;
  const toBuyItems = allListItems.filter((i) => !i.isInPantry);
  const purchasedCount = toBuyItems.filter((i) => i.isPurchased).length;
  const remainingCount = toBuyItems.length - purchasedCount;
  const progressPercent = toBuyItems.length > 0 ? Math.round((purchasedCount / toBuyItems.length) * 100) : 0;

  // Filtered items for single list view
  const filteredItems = allListItems.filter((item) => {
    if (filterMode === 'to_buy') return !item.isInPantry && !item.isPurchased;
    if (filterMode === 'purchased') return item.isPurchased;
    if (filterMode === 'pantry') return item.isInPantry;
    return true; // 'all'
  });

  // Group by category for single list view
  const groupedByCategory = CATEGORY_ORDER.reduce((acc, cat) => {
    const itemsInCat = filteredItems.filter((i) => i.category === cat);
    if (itemsInCat.length > 0) {
      acc[cat] = itemsInCat;
    }
    return acc;
  }, {} as Record<IngredientCategory, AggregatedItem[]>);

  // Generate clean HTML for Print Modal
  const generateGroceryPrintHtml = () => {
    const recipesSummary = activeSelectedTreats.map((s) => `${s.treat.title} (${s.multiplier}x)`).join(', ') || 'Custom Shopping List';
    return `
      <div style="background: #fdf2f8; padding: 12px 16px; border-radius: 8px; margin-bottom: 20px; border: 1px solid #fbcfe8;">
        <div style="font-size: 13px; font-weight: bold; color: #9d174d;">
          Recipes: ${recipesSummary}
        </div>
        <div style="font-size: 11px; color: #be185d; margin-top: 4px;">
          Summary: ${toBuyItems.length} items to buy at store · ${inPantryCount} items already stocked in kitchen pantry
        </div>
      </div>

      <div style="font-size: 15px; font-weight: bold; color: #0f172a; margin-bottom: 8px;">
        🛒 Shopping List - What You Need to Buy
      </div>

      ${CATEGORY_ORDER.map((cat) => {
        const items = allListItems.filter((i) => i.category === cat && !i.isInPantry);
        if (items.length === 0) return '';
        const { label, icon } = CATEGORY_LABELS[cat];
        return `
          <div class="section-title">${icon} ${label}</div>
          <ul class="checklist">
            ${items.map((item) => `
              <li class="check-item">
                <span class="checkbox-square"></span>
                <div style="flex: 1;">
                  <strong>${item.formattedAmount} ${item.unit}</strong> ${item.name}
                  ${item.sources && item.sources.length > 0 ? `
                    <div style="font-size: 10px; color: #64748b;">For: ${item.sources.map(s => s.treatTitle).join(', ')}</div>
                  ` : ''}
                </div>
              </li>
            `).join('')}
          </ul>
        `;
      }).join('')}

      ${supplies.filter((s) => !s.inStock).length > 0 ? `
        <div style="margin-top: 20px; padding-top: 14px; border-top: 2px dashed #c7d2fe;">
          <div style="font-size: 13px; font-weight: bold; color: #4338ca; text-transform: uppercase;">
            📦 Baking Supplies &amp; Equipment Needed (${supplies.filter((s) => !s.inStock).length} items):
          </div>
          <ul class="checklist" style="margin-top: 8px;">
            ${supplies.filter((s) => !s.inStock).map((s) => `
              <li class="check-item">
                <span class="checkbox-square"></span>
                <div style="flex: 1;">
                  <strong>${s.amount}</strong> ${s.name} <span style="font-size: 10px; color: #6366f1;">(${s.category})</span>
                </div>
              </li>
            `).join('')}
          </ul>
        </div>
      ` : ''}

      ${inPantryCount > 0 ? `
        <div style="margin-top: 24px; padding-top: 16px; border-top: 2px dashed #e2e8f0;">
          <div style="font-size: 13px; font-weight: bold; color: #92400e; text-transform: uppercase;">
            🏠 Already in Kitchen Pantry (${inPantryCount} items on hand):
          </div>
          <div style="font-size: 11px; color: #78350f; margin-top: 8px; line-height: 1.6;">
            ${allListItems.filter(i => i.isInPantry).map(i => `✓ ${i.formattedAmount} ${i.unit} ${i.name}`).join(' • ')}
          </div>
        </div>
      ` : ''}
    `;
  };

  // Generate plain text for copying
  const generateGroceryPlainText = () => {
    const lines: string[] = [];
    lines.push(`🧁 KK CAFÉ SHOPPING LIST`);
    lines.push(`Recipes: ${activeSelectedTreats.map((s) => `${s.treat.title} (${s.multiplier}x)`).join(', ') || 'Custom List'}`);
    lines.push(`Date: ${new Date().toLocaleDateString()}`);
    lines.push(`----------------------------------------`);
    lines.push(`🛒 NEED TO BUY AT STORE (${toBuyItems.length} items):`);

    CATEGORY_ORDER.forEach((cat) => {
      const items = allListItems.filter((i) => i.category === cat && !i.isInPantry);
      if (items.length > 0) {
        lines.push(`\n${CATEGORY_LABELS[cat].icon} ${CATEGORY_LABELS[cat].label}:`);
        items.forEach((item) => {
          const status = item.isPurchased ? '[x]' : '[ ]';
          lines.push(`  ${status} ${item.formattedAmount} ${item.unit} ${item.name}`);
        });
      }
    });

    const suppliesToBuy = supplies.filter((s) => !s.inStock);
    if (suppliesToBuy.length > 0) {
      lines.push(`\n----------------------------------------`);
      lines.push(`📦 BAKING SUPPLIES & TOOLS TO BUY (${suppliesToBuy.length}):`);
      suppliesToBuy.forEach((s) => {
        lines.push(`  [ ] ${s.amount} ${s.name} (${s.category})`);
      });
    }

    if (inPantryCount > 0) {
      lines.push(`\n----------------------------------------`);
      lines.push(`🏠 ALREADY IN PANTRY (${inPantryCount} items on hand):`);
      allListItems
        .filter((i) => i.isInPantry)
        .forEach((item) => {
          lines.push(`  ✓ ${item.formattedAmount} ${item.unit} ${item.name}`);
        });
    }
    return lines.join('\n');
  };

  // Copy shopping list to clipboard
  const handleCopy = () => {
    navigator.clipboard.writeText(generateGroceryPlainText());
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        
        {/* Quick Navigation Back Breadcrumb */}
        {onNavigateTab && (
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onNavigateTab('recipes')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-stone-50 active:bg-stone-100 text-stone-800 font-bold rounded-xl text-xs border border-stone-200 shadow-2xs transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 text-pink-600" />
              <span>← Back to Recipe Book</span>
            </button>
            <span className="text-xs text-stone-500 font-medium hidden sm:inline">
              K. K.&apos;s Café Smart Grocery List
            </span>
          </div>
        )}

        {/* 1. Header Banner */}
        <div className={`rounded-3xl p-5 sm:p-6 shadow-xs relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-all text-white ${
          isHolidayTheme
            ? 'bg-gradient-to-br from-[#0d3b2e] via-[#5c1625] to-[#124232] border-2 border-amber-300/45'
            : 'bg-gradient-to-br from-[#4a2617] via-[#7e2449] to-[#b82562] border-2 border-amber-300/55'
        }`}>
          <img
            src={isHolidayTheme ? HOLIDAY_HERO_BANNER : NATURAL_HERO_BANNER}
            alt={isHolidayTheme ? 'Holiday Bakery' : "K. K.'s Café Bakery"}
            className="absolute inset-0 w-full h-full object-cover opacity-25 mix-blend-overlay pointer-events-none"
          />
          <div className="relative z-10 flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-xs shrink-0 bg-amber-300/20 border border-amber-300/50 text-amber-200">
              <Store className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold font-display text-white">
                  {isHolidayTheme ? "🎄 K. K.'s Café Holiday Smart Grocery List" : "K. K.'s Café Smart Grocery List"}
                </h1>
                <button
                  onClick={() => setShowHelpGuide(!showHelpGuide)}
                  className="transition-colors p-1 cursor-pointer text-amber-200 hover:text-white"
                  title="How does Pantry vs Need to Buy work?"
                >
                  <HelpCircle className="w-4 h-4" />
                </button>
              </div>
              <p className={`text-xs sm:text-sm mt-0.5 ${
                isHolidayTheme ? 'text-amber-100/90' : 'text-[#ffe8f0]'
              }`}>
                Auto-build your store shopping list from selected recipes, check off ingredients, and print or export your list.
              </p>
            </div>
          </div>

          {/* Action Buttons: Print & Copy */}
          <div className="relative z-10 flex items-center gap-2 self-stretch sm:self-auto justify-end no-print">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg shadow-2xs transition-colors cursor-pointer bg-white/15 hover:bg-white/25 text-white border border-white/25"
              title="Copy formatted list for text message or notes"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied to Clipboard!' : 'Copy Text'}</span>
            </button>

            <button
              onClick={() => setShowPrintModal(true)}
              className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg shadow-xs transition-colors cursor-pointer ${
                isHolidayTheme
                  ? 'bg-amber-300 hover:bg-amber-200 text-emerald-950'
                  : 'bg-amber-300 hover:bg-amber-200 text-[#3b2014]'
              }`}
              title="Print clean shopping list or download printable sheet"
            >
              <Printer className="w-4 h-4" />
              <span>Print Sheet / PDF</span>
            </button>
          </div>
        </div>

        {/* 2. Interactive Help Guide: How Pantry vs Need to Buy works */}
        {showHelpGuide && (
          <div className="p-4 bg-white rounded-2xl border-2 border-pink-200 shadow-sm space-y-2.5 animate-in fade-in">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-pink-900 flex items-center gap-1.5 uppercase tracking-wide">
                <Sparkles className="w-4 h-4 text-pink-600" />
                How the Pantry vs Need to Buy System Works
              </span>
              <button
                onClick={() => setShowHelpGuide(false)}
                className="text-xs text-stone-400 hover:text-stone-700 cursor-pointer"
              >
                Close ×
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-stone-700 pt-1">
              <div className="p-3 bg-amber-50/80 rounded-xl border border-amber-200">
                <div className="font-bold text-amber-900 flex items-center gap-1.5 mb-1">
                  <Home className="w-3.5 h-3.5 text-amber-600" />
                  <span>1. In Pantry (At Home)</span>
                </div>
                <p className="text-[11px] text-amber-800 leading-relaxed">
                  Items you already have stocked in your kitchen cabinets or fridge. They won&apos;t clutter your shopping list.
                </p>
              </div>

              <div className="p-3 bg-rose-50/80 rounded-xl border border-rose-200">
                <div className="font-bold text-rose-900 flex items-center gap-1.5 mb-1">
                  <ShoppingCart className="w-3.5 h-3.5 text-rose-600" />
                  <span>2. Need to Buy (Store Run)</span>
                </div>
                <p className="text-[11px] text-rose-800 leading-relaxed">
                  Items you need to purchase at the grocery store. Check them off as you place them in your cart!
                </p>
              </div>

              <div className="p-3 bg-pink-50/80 rounded-xl border border-pink-200">
                <div className="font-bold text-pink-900 flex items-center gap-1.5 mb-1">
                  <ArrowRight className="w-3.5 h-3.5 text-pink-600" />
                  <span>3. Moving Items Easily</span>
                </div>
                <p className="text-[11px] text-pink-800 leading-relaxed">
                  Click <strong>&ldquo;🛒 Move to Need to Buy&rdquo;</strong> when running low, or click <strong>&ldquo;🏠 Already in Pantry&rdquo;</strong> if you already have it. Or use <strong>&ldquo;Side-by-Side View&rdquo;</strong> to see both at once!
                </p>
              </div>
            </div>
          </div>
        )}

        {/* 3. Recipe Selector Strip */}
        <div className={`rounded-2xl border p-5 shadow-xs no-print ${
          isHolidayTheme ? 'bg-white border-emerald-800/15' : 'bg-[#fffdf9] border-[#dfc0a5]/90'
        }`}>
          <div className="flex items-center justify-between gap-3 mb-3.5">
            <div className="flex items-center gap-2">
              <UtensilsCrossed className={`w-4 h-4 ${isHolidayTheme ? 'text-emerald-700' : 'text-pink-600'}`} />
              <h2 className={`text-sm font-bold font-display ${isHolidayTheme ? 'text-emerald-950' : 'text-[#3b2014]'}`}>
                Recipes Included in Shopping List ({selectedTreatIds.length} of {treats.length} selected)
              </h2>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <button
                onClick={onSelectAllTreats}
                className={`font-semibold cursor-pointer underline underline-offset-2 ${
                  isHolidayTheme ? 'text-emerald-800 hover:text-emerald-950' : 'text-pink-700 hover:text-pink-800'
                }`}
              >
                Select All
              </button>
              <span className="text-stone-300">·</span>
              <button
                onClick={onClearSelectedTreats}
                className="text-stone-500 hover:text-stone-700 font-medium cursor-pointer"
              >
                Clear
              </button>
            </div>
          </div>

          {/* Recipe Cards Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {treats.map((treat) => {
              const isSelected = selectedTreatIds.includes(treat.id);
              const multiplier = treat.currentMultiplier || 1;

              return (
                <div
                  key={treat.id}
                  onClick={() => onToggleSelectTreat(treat.id)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? (isHolidayTheme
                          ? 'bg-emerald-50/70 border-emerald-300 ring-1 ring-emerald-500/40 shadow-xs'
                          : 'bg-[#fff2f7] border-pink-300 ring-1 ring-pink-400/50 shadow-xs')
                      : 'bg-stone-50/70 border-stone-200 hover:border-stone-300 opacity-75 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <div className={`mt-0.5 w-4 h-4 rounded-md flex items-center justify-center shrink-0 ${
                      isSelected
                        ? (isHolidayTheme ? 'bg-emerald-700 text-white' : 'bg-pink-600 text-white')
                        : 'border border-stone-300 bg-white'
                    }`}>
                      {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="text-xs font-bold text-stone-900 truncate">
                        {treat.title}
                      </h3>
                      <p className="text-[11px] text-stone-500 truncate mt-0.5">
                        {treat.category} · {treat.servings * multiplier} treats
                      </p>
                    </div>
                  </div>

                  {/* Batch Scale Multiplier */}
                  {isSelected && (
                    <div 
                      onClick={(e) => e.stopPropagation()}
                      className="mt-2.5 pt-2 border-t border-pink-200/60 flex items-center justify-between"
                    >
                      <span className="text-[10px] font-medium text-stone-500">Batch Scale:</span>
                      <div className="flex items-center gap-1">
                        {[0.5, 1, 2].map((m) => (
                          <button
                            key={m}
                            onClick={() => onUpdateTreatMultiplier(treat.id, m)}
                            className={`px-1.5 py-0.5 text-[10px] font-semibold rounded-sm transition-colors cursor-pointer ${
                              multiplier === m
                                ? 'bg-pink-600 text-white'
                                : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-100'
                            }`}
                          >
                            {m}x
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* 4. FOOD INGREDIENTS & GROCERY SHOPPING LIST */}
        <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs">
          
          {/* Metric Summary row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pb-4 border-b border-stone-100">
            <div className="p-3 bg-stone-50 rounded-xl">
              <span className="text-[11px] font-medium text-stone-500 block">Total Ingredients</span>
              <span className="text-xl font-bold text-stone-900 font-display tabular-nums mt-0.5 block">
                {totalCount}
              </span>
            </div>

            <div className="p-3 bg-rose-50/60 rounded-xl">
              <span className="text-[11px] font-medium text-rose-700 block">Need to Buy</span>
              <span className="text-xl font-bold text-rose-900 font-display tabular-nums mt-0.5 block">
                {remainingCount}
              </span>
            </div>

            <div className="p-3 bg-amber-50/60 rounded-xl">
              <span className="text-[11px] font-medium text-amber-800 block font-semibold flex items-center gap-1">
                <Home className="w-3.5 h-3.5 text-amber-600" />
                <span>Already in Pantry</span>
              </span>
              <span className="text-xl font-bold text-amber-900 font-display tabular-nums mt-0.5 block">
                {inPantryCount}
              </span>
            </div>

            <div className="p-3 bg-emerald-50/60 rounded-xl">
              <span className="text-[11px] font-medium text-emerald-700 block">In Cart / Checked</span>
              <span className="text-xl font-bold text-emerald-900 font-display tabular-nums mt-0.5 block">
                {purchasedCount}
              </span>
            </div>
          </div>

          {/* Progress Bar */}
          {toBuyItems.length > 0 && (
            <div className="py-4 border-b border-stone-100 no-print">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-semibold text-stone-700">Grocery Cart Progress</span>
                <span className="font-bold text-pink-700 tabular-nums">
                  {purchasedCount} of {toBuyItems.length} purchased ({progressPercent}%)
                </span>
              </div>
              <div className="w-full h-2.5 bg-stone-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-pink-500 to-rose-500 rounded-full transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          )}

          {/* Segmented Filter Controls & Bulk Move Actions */}
          <div className="pt-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 no-print">
            
            <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-xl overflow-x-auto">
              <button
                onClick={() => setFilterMode('to_buy')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                  filterMode === 'to_buy'
                    ? 'bg-white text-pink-900 shadow-xs font-bold'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <ShoppingCart className="w-3.5 h-3.5 text-pink-600" />
                <span>Need to Buy ({remainingCount})</span>
              </button>

              <button
                onClick={() => setFilterMode('pantry')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                  filterMode === 'pantry'
                    ? 'bg-white text-amber-950 shadow-xs font-bold ring-1 ring-amber-300'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <Home className="w-3.5 h-3.5 text-amber-600" />
                <span>In Pantry ({inPantryCount})</span>
              </button>

              {/* NEW: Side-by-Side Dual View */}
              <button
                onClick={() => setFilterMode('split')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                  filterMode === 'split'
                    ? 'bg-white text-purple-900 shadow-xs font-bold ring-1 ring-purple-300'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
                title="View Pantry and Need to Buy columns side-by-side"
              >
                <Columns className="w-3.5 h-3.5 text-purple-600" />
                <span>Side-by-Side View</span>
              </button>

              <button
                onClick={() => setFilterMode('purchased')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  filterMode === 'purchased'
                    ? 'bg-white text-stone-900 shadow-xs font-bold'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Checked Off ({purchasedCount})
              </button>

              <button
                onClick={() => setFilterMode('all')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  filterMode === 'all'
                    ? 'bg-white text-stone-900 shadow-xs font-bold'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                All Items ({totalCount})
              </button>
            </div>

            {/* Quick Bulk Shift Actions */}
            <div className="flex items-center gap-2 text-xs flex-wrap">
              {(filterMode === 'pantry' || filterMode === 'split') && inPantryCount > 0 && (
                <button
                  onClick={handleMoveAllToNeedToBuy}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-pink-600 hover:bg-pink-700 text-white rounded-lg font-bold transition-colors cursor-pointer shadow-xs active:scale-95"
                  title="Move all pantry items to your Need to Buy grocery list"
                >
                  <ShoppingCart className="w-3.5 h-3.5" />
                  <span>Move All to Need to Buy</span>
                </button>
              )}

              {(filterMode === 'to_buy' || filterMode === 'split') && toBuyItems.length > 0 && (
                <button
                  onClick={handleMarkAllAsInPantry}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-lg font-semibold transition-colors cursor-pointer active:scale-95"
                  title="Mark all items as already in your pantry"
                >
                  <Home className="w-3.5 h-3.5 text-amber-600" />
                  <span>Mark All as In Pantry</span>
                </button>
              )}

              {purchasedCount > 0 && (
                <button
                  onClick={() => setPurchasedItemIds(new Set())}
                  className="flex items-center gap-1 text-stone-500 hover:text-stone-700 font-medium cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Checks</span>
                </button>
              )}
            </div>
          </div>

          {/* Helpful Explanation Callout */}
          {filterMode === 'pantry' && (
            <div className="mt-3.5 p-3.5 bg-amber-50/80 border border-amber-200 rounded-xl text-xs text-amber-950 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <PackageCheck className="w-5 h-5 text-amber-600 shrink-0" />
                <span>
                  <strong>Your Kitchen Pantry Inventory:</strong> Below are ingredients currently stocked in your kitchen. If you ever run out, click <strong>&ldquo;🛒 Move to Need to Buy&rdquo;</strong> to add it to your shopping trip!
                </span>
              </div>
              {inPantryCount > 0 && (
                <button
                  onClick={handleMoveAllToNeedToBuy}
                  className="px-3 py-1.5 bg-pink-600 text-white font-bold rounded-lg hover:bg-pink-700 shrink-0 cursor-pointer shadow-xs flex items-center gap-1"
                >
                  <ShoppingCart className="w-3.5 h-3.5" />
                  <span>Move All to Need to Buy</span>
                </button>
              )}
            </div>
          )}

          {filterMode === 'to_buy' && (
            <div className="mt-3.5 p-3 bg-pink-50/60 border border-pink-200 rounded-xl text-xs text-pink-950 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <ShoppingCart className="w-4 h-4 text-pink-600 shrink-0" />
                <span>
                  <strong>Need to Buy:</strong> Items to purchase at the grocery store. If you already have an item at home, click <strong>&ldquo;🏠 Already in Pantry&rdquo;</strong>.
                </span>
              </div>
              <button
                onClick={() => setFilterMode('pantry')}
                className="text-pink-700 hover:text-pink-900 font-bold underline shrink-0 cursor-pointer text-xs"
              >
                View Pantry ({inPantryCount}) →
              </button>
            </div>
          )}
        </div>

        {/* 6. LIST DISPLAY: EITHER DUAL-COLUMN SPLIT VIEW OR CATEGORIZED SINGLE LIST */}
        {filterMode === 'split' ? (
          /* DUAL-COLUMN SIDE-BY-SIDE VIEW */
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            
            {/* LEFT COLUMN: IN PANTRY */}
            <div className="bg-white rounded-2xl border-2 border-amber-200 p-5 shadow-xs space-y-4 flex flex-col">
              <div className="flex items-center justify-between pb-3 border-b border-amber-100">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-amber-500 text-white flex items-center justify-center">
                    <Home className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-stone-900 font-display">
                      In Your Pantry ({inPantryCount} items)
                    </h3>
                    <p className="text-[11px] text-stone-500">Already in kitchen cabinets</p>
                  </div>
                </div>

                {inPantryCount > 0 && (
                  <button
                    onClick={handleMoveAllToNeedToBuy}
                    className="px-2.5 py-1 text-[11px] font-bold bg-pink-600 hover:bg-pink-700 text-white rounded-lg transition-colors flex items-center gap-1 shadow-2xs"
                  >
                    <span>Move All ➡️</span>
                  </button>
                )}
              </div>

              {pantryItems.length === 0 ? (
                <div className="py-12 text-center text-xs text-stone-400 space-y-2">
                  <Home className="w-8 h-8 mx-auto text-amber-200" />
                  <p>Your pantry inventory is empty.</p>
                  <p className="text-[11px] text-stone-400">
                    Click &ldquo;In Pantry&rdquo; on any item in your shopping list to mark it as stocked at home.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-stone-100 flex-1 overflow-y-auto max-h-[600px] pr-1">
                  {pantryItems.map((item) => (
                    <div key={item.id} className="py-2.5 flex items-center justify-between gap-2.5 hover:bg-amber-50/40 rounded-lg px-2 transition-colors">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline gap-1.5 flex-wrap">
                          <span className="text-xs font-bold text-stone-900 tabular-nums">
                            {item.formattedAmount} {item.unit}
                          </span>
                          <span className="text-xs font-medium text-stone-800">
                            {item.name}
                          </span>
                        </div>
                        <div className="text-[10px] text-stone-400 truncate">
                          {item.category}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => handleTogglePantryStatus(item.id, true, item.isCustom)}
                          className="px-2.5 py-1 text-[11px] font-bold text-white bg-pink-600 hover:bg-pink-700 active:scale-95 rounded-lg transition-all flex items-center gap-1 shadow-2xs cursor-pointer"
                          title="Move to Need to Buy grocery list"
                        >
                          <span>Move to Buy</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>

                        {item.isCustom && (
                          <button
                            onClick={() => onDeleteExtraItem(item.id)}
                            className="p-1 text-stone-300 hover:text-rose-500 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* RIGHT COLUMN: NEED TO BUY */}
            <div className="bg-white rounded-2xl border-2 border-pink-200 p-5 shadow-xs space-y-4 flex flex-col">
              <div className="flex items-center justify-between pb-3 border-b border-pink-100">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-pink-600 text-white flex items-center justify-center">
                    <ShoppingCart className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-stone-900 font-display">
                      Need to Buy at Store ({toBuyItems.length} items)
                    </h3>
                    <p className="text-[11px] text-stone-500">Pick up on your grocery run</p>
                  </div>
                </div>

                {toBuyItems.length > 0 && (
                  <button
                    onClick={handleMarkAllAsInPantry}
                    className="px-2.5 py-1 text-[11px] font-bold bg-amber-100 hover:bg-amber-200 text-amber-900 rounded-lg transition-colors flex items-center gap-1 shadow-2xs"
                  >
                    <span>⬅️ All In Pantry</span>
                  </button>
                )}
              </div>

              {toBuyItems.length === 0 ? (
                <div className="py-12 text-center text-xs text-stone-400 space-y-2">
                  <ShoppingCart className="w-8 h-8 mx-auto text-pink-200" />
                  <p>No items to buy! All ingredients are currently in your pantry.</p>
                </div>
              ) : (
                <div className="divide-y divide-stone-100 flex-1 overflow-y-auto max-h-[600px] pr-1">
                  {toBuyItems.map((item) => (
                    <div 
                      key={item.id} 
                      className={`py-2.5 flex items-center justify-between gap-2.5 rounded-lg px-2 transition-colors ${
                        item.isPurchased ? 'bg-stone-50/60 opacity-60' : 'hover:bg-pink-50/40'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <button
                          onClick={() => togglePurchased(item.id, item.isCustom)}
                          className="text-stone-400 hover:text-pink-600 transition-colors shrink-0 cursor-pointer"
                        >
                          {item.isPurchased ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 fill-emerald-100" />
                          ) : (
                            <Circle className="w-4 h-4 text-stone-300 hover:text-stone-400" />
                          )}
                        </button>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline gap-1.5 flex-wrap">
                            <span className={`text-xs font-bold tabular-nums ${item.isPurchased ? 'line-through text-stone-400' : 'text-stone-900'}`}>
                              {item.formattedAmount} {item.unit}
                            </span>
                            <span className={`text-xs ${item.isPurchased ? 'line-through text-stone-400' : 'font-medium text-stone-800'}`}>
                              {item.name}
                            </span>
                          </div>
                          <div className="text-[10px] text-stone-400 truncate">
                            {item.sources?.[0]?.treatTitle || item.category}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => handleTogglePantryStatus(item.id, false, item.isCustom)}
                          className="px-2.5 py-1 text-[11px] font-bold text-amber-900 bg-amber-100 hover:bg-amber-200 active:scale-95 rounded-lg transition-all flex items-center gap-1 shadow-2xs cursor-pointer"
                          title="Move to Pantry"
                        >
                          <ArrowLeft className="w-3 h-3 text-amber-600" />
                          <span>In Pantry</span>
                        </button>

                        {item.isCustom && (
                          <button
                            onClick={() => onDeleteExtraItem(item.id)}
                            className="p-1 text-stone-300 hover:text-rose-500 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        ) : (
          /* STANDARD CATEGORIZED SINGLE LIST VIEW */
          <div className="space-y-4">
            {Object.keys(groupedByCategory).length === 0 ? (
              <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center shadow-xs">
                <ShoppingBag className="w-12 h-12 text-stone-300 mx-auto mb-3" />
                <h3 className="text-base font-bold text-stone-800 font-display">
                  {filterMode === 'to_buy' && inPantryCount > 0
                    ? 'All ingredients are currently in your pantry!'
                    : filterMode === 'pantry'
                    ? 'Your pantry inventory is currently empty'
                    : 'No items in this view'}
                </h3>
                <p className="text-xs text-stone-500 max-w-sm mx-auto mt-1 mb-4">
                  {filterMode === 'pantry'
                    ? 'Click "Already in Pantry" on any ingredient in your Need to Buy list to move it here.'
                    : filterMode === 'to_buy' && inPantryCount > 0
                    ? 'Looking for ingredients to buy? Click the "In Pantry" tab above or "Move All to Need to Buy" below!'
                    : 'Select recipes in the strip above to automatically create your shopping list.'}
                </p>
                {filterMode === 'to_buy' && inPantryCount > 0 && (
                  <button
                    onClick={handleMoveAllToNeedToBuy}
                    className="px-4 py-2 text-xs font-bold text-white bg-pink-600 hover:bg-pink-700 rounded-xl shadow-xs transition-colors cursor-pointer"
                  >
                    🛒 Move All Pantry Items to Need to Buy
                  </button>
                )}
              </div>
            ) : (
              CATEGORY_ORDER.map((category) => {
                const items = groupedByCategory[category];
                if (!items || items.length === 0) return null;

                const isCollapsed = collapsedCategories.has(category);
                const { label, icon } = CATEGORY_LABELS[category];

                return (
                  <div
                    key={category}
                    className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs"
                  >
                    {/* Category Header */}
                    <button
                      onClick={() => toggleCategoryCollapse(category)}
                      className="w-full px-5 py-3.5 bg-stone-50/80 hover:bg-stone-50 border-b border-stone-200/80 flex items-center justify-between text-left transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="text-lg">{icon}</span>
                        <span className="text-sm font-bold text-stone-900 font-display">{label}</span>
                        <span className="text-xs font-mono text-stone-500 tabular-nums">
                          ({items.length} {items.length === 1 ? 'item' : 'items'})
                        </span>
                      </div>

                      <div className="text-stone-400 no-print">
                        {isCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
                      </div>
                    </button>

                    {/* Category Items List */}
                    {!isCollapsed && (
                      <div className="divide-y divide-stone-100">
                        {items.map((item) => {
                          return (
                            <div
                              key={item.id}
                              className={`px-5 py-3 flex items-center justify-between gap-3 transition-colors ${
                                item.isPurchased ? 'bg-stone-50/40 text-stone-400' : 'hover:bg-stone-50/60'
                              }`}
                            >
                              {/* Checkbox & Item Name */}
                              <div className="flex items-center gap-3.5 min-w-0 flex-1">
                                <button
                                  onClick={() => togglePurchased(item.id, item.isCustom)}
                                  className="text-stone-400 hover:text-pink-600 transition-colors shrink-0 cursor-pointer focus:outline-hidden"
                                  title={item.isPurchased ? 'Mark as needed' : 'Mark as purchased in cart'}
                                >
                                  {item.isPurchased ? (
                                    <CheckCircle2 className="w-5 h-5 text-emerald-600 fill-emerald-100" />
                                  ) : (
                                    <Circle className="w-5 h-5 text-stone-300 hover:text-stone-400" />
                                  )}
                                </button>

                                <div className="min-w-0 flex-1">
                                  <div className="flex items-baseline gap-2 flex-wrap">
                                    <span
                                      className={`text-sm font-semibold tabular-nums ${
                                        item.isPurchased ? 'line-through text-stone-400' : 'text-stone-900'
                                      }`}
                                    >
                                      {item.formattedAmount} {item.unit}
                                    </span>

                                    <span
                                      className={`text-sm ${
                                        item.isPurchased ? 'line-through text-stone-400' : 'font-medium text-stone-800'
                                      }`}
                                    >
                                      {item.name}
                                    </span>

                                    {/* Current Status Tag */}
                                    {item.isInPantry ? (
                                      <span className="text-[10px] font-bold px-2 py-0.5 bg-amber-100 text-amber-900 rounded-md border border-amber-200">
                                        ✓ In Pantry
                                      </span>
                                    ) : (
                                      <span className="text-[10px] font-bold px-2 py-0.5 bg-pink-100 text-pink-900 rounded-md border border-pink-200">
                                        🛒 Need to Buy
                                      </span>
                                    )}
                                  </div>

                                  {/* Unboxed Source reference */}
                                  {item.sources && item.sources.length > 0 && (
                                    <div className="text-[11px] text-stone-500 mt-0.5 truncate">
                                      <span>From: </span>
                                      {item.sources.map((s, idx) => (
                                        <span key={idx}>
                                          {idx > 0 && ' · '}
                                          <span className="font-medium text-stone-600">{s.treatTitle}</span>
                                          {item.sources.length > 1 && !item.isCustom && (
                                            <span className="text-stone-400"> ({formatAmount(s.amount)} {s.unit})</span>
                                          )}
                                        </span>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* Action Button: Two-Way Pantry/Need-To-Buy Shift */}
                              <div className="flex items-center gap-2 shrink-0 no-print">
                                <button
                                  onClick={() => handleTogglePantryStatus(item.id, item.isInPantry, item.isCustom)}
                                  className={`px-3 py-1.5 text-xs font-bold rounded-xl border transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs active:scale-95 ${
                                    item.isInPantry
                                      ? 'bg-pink-600 border-pink-600 text-white hover:bg-pink-700'
                                      : 'bg-amber-50 border-amber-300 text-amber-900 hover:bg-amber-100'
                                  }`}
                                  title={
                                    item.isInPantry
                                      ? 'Click to move this item to your Need to Buy grocery list'
                                      : 'Click to mark as already at home in your pantry'
                                  }
                                >
                                  {item.isInPantry ? (
                                    <>
                                      <ShoppingCart className="w-3.5 h-3.5" />
                                      <span>Move to Need to Buy</span>
                                    </>
                                  ) : (
                                    <>
                                      <Home className="w-3.5 h-3.5 text-amber-600" />
                                      <span>Already in Pantry</span>
                                    </>
                                  )}
                                </button>

                                {item.isCustom && (
                                  <button
                                    onClick={() => onDeleteExtraItem(item.id)}
                                    className="p-1.5 text-stone-400 hover:text-rose-600 transition-colors cursor-pointer"
                                    title="Remove item"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* 6. BAKING SUPPLIES & EQUIPMENT LIST (NON-FOOD TOOLS, PLACED BELOW FOOD) */}
        <div className="bg-gradient-to-br from-indigo-50/70 via-purple-50/40 to-white rounded-2xl border-2 border-indigo-200/90 p-4 sm:p-5 shadow-xs space-y-3 no-print">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs shrink-0">
                <PackageCheck className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-sm font-bold text-stone-900 font-display">
                    Baking Supplies &amp; Equipment
                  </h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 bg-rose-100 text-rose-800 rounded-md">
                    🛒 Need: {supplies.filter((s) => !s.inStock).length}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-md">
                    🏠 In Kitchen: {supplies.filter((s) => s.inStock).length}
                  </span>
                </div>
                <p className="text-[11px] text-stone-500">
                  Non-food baking tools · Liners, cutters, pans &amp; utensils · Syncs live across all bakers
                </p>
              </div>
            </div>

            {/* Collapse / Expand Toggle */}
            <button
              type="button"
              onClick={() => setIsSuppliesCollapsed(!isSuppliesCollapsed)}
              className="px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:text-indigo-900 bg-white hover:bg-indigo-50 border border-indigo-200 rounded-lg shadow-2xs transition-colors flex items-center gap-1 cursor-pointer"
            >
              {isSuppliesCollapsed ? (
                <>
                  <ChevronDown className="w-3.5 h-3.5" />
                  <span>Show Supplies ({supplies.length})</span>
                </>
              ) : (
                <>
                  <ChevronUp className="w-3.5 h-3.5" />
                  <span>Collapse Area</span>
                </>
              )}
            </button>
          </div>

          {!isSuppliesCollapsed && (
            <div className="space-y-3 pt-1 border-t border-indigo-100">
              {/* Quick-Add 1-Click Common Supplies */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] text-indigo-900 font-bold flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-indigo-600" />
                  Quick Supplies:
                </span>
                {[
                  { name: 'Parchment Paper', amount: '1 roll', cat: 'Liners & Wraps' },
                  { name: 'Cupcake Liners', amount: '100 ct', cat: 'Liners & Wraps' },
                  { name: 'Star Cookie Cutters', amount: '1 set', cat: 'Cutters & Molds' },
                  { name: 'Piping Bags & Tips', amount: '1 pack', cat: 'Decorating Tools' },
                  { name: 'Silicone Spatula', amount: '2 ct', cat: 'Utensils' },
                  { name: 'Muffin Pan', amount: '1 pan', cat: 'Bakeware' },
                  { name: 'Treat Boxes & Ribbon', amount: '1 pack', cat: 'Packaging' },
                ].map((s) => {
                  const hasIt = supplies.some((sup) => sup.name.toLowerCase().includes(s.name.toLowerCase()));
                  return (
                    <button
                      key={s.name}
                      type="button"
                      onClick={() => handleQuickAddSupply(s.name, s.amount, s.cat)}
                      className={`text-[11px] px-2 py-0.5 rounded-lg border transition-all flex items-center gap-1 cursor-pointer ${
                        hasIt
                          ? 'bg-indigo-100 border-indigo-300 text-indigo-950 font-semibold'
                          : 'bg-white hover:bg-indigo-50 border-stone-200 text-stone-700'
                      }`}
                    >
                      <Plus className="w-3 h-3 text-indigo-600" />
                      <span>{s.name}</span>
                    </button>
                  );
                })}
              </div>

              {/* Compact Supplies Checklist Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {supplies.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => handleToggleSupplyStock(item.id)}
                    className={`px-3 py-2 rounded-xl border text-xs flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                      item.inStock
                        ? 'bg-white/80 border-stone-200 text-stone-600'
                        : 'bg-rose-50/70 border-rose-200 text-rose-950 font-bold shadow-2xs'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div
                        className={`w-4 h-4 rounded-md flex items-center justify-center shrink-0 border ${
                          item.inStock
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'border-rose-400 bg-white text-rose-600'
                        }`}
                      >
                        {item.inStock && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                      <div className="min-w-0">
                        <span className={`block truncate ${item.inStock ? 'line-through text-stone-400 font-normal' : ''}`}>
                          {item.name}
                        </span>
                        <span className="text-[10px] text-stone-400 font-normal block">
                          {item.amount} · {item.inStock ? '✓ Stocked in kitchen' : '🛒 Store buy'}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteSupply(item.id);
                      }}
                      className="p-1 text-stone-300 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer shrink-0"
                      title="Delete supply"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Inline Add Supply Form */}
              <form onSubmit={handleAddSupply} className="flex flex-col sm:flex-row items-center gap-2 pt-1">
                <input
                  type="text"
                  value={newSupplyName}
                  onChange={(e) => setNewSupplyName(e.target.value)}
                  placeholder="Add custom supply (e.g. Toothpicks, Piping tips, Foil, Food scale...)"
                  className="w-full sm:flex-1 px-3 py-1.5 text-xs border border-indigo-200 rounded-xl bg-white focus:outline-hidden focus:border-indigo-500 font-medium"
                  required
                />
                <input
                  type="text"
                  value={newSupplyAmount}
                  onChange={(e) => setNewSupplyAmount(e.target.value)}
                  placeholder="Qty (e.g. 1 box)"
                  className="w-full sm:w-28 px-3 py-1.5 text-xs border border-indigo-200 rounded-xl bg-white focus:outline-hidden focus:border-indigo-500"
                />
                <select
                  value={newSupplyCategory}
                  onChange={(e) => setNewSupplyCategory(e.target.value)}
                  className="w-full sm:w-36 px-2.5 py-1.5 text-xs border border-indigo-200 rounded-xl bg-white focus:outline-hidden focus:border-indigo-500"
                >
                  <option value="Liners & Wraps">Liners &amp; Wraps</option>
                  <option value="Cutters & Molds">Cutters &amp; Molds</option>
                  <option value="Decorating Tools">Decorating Tools</option>
                  <option value="Utensils">Utensils</option>
                  <option value="Bakeware">Bakeware</option>
                  <option value="Packaging">Packaging</option>
                </select>
                <button
                  type="submit"
                  className="w-full sm:w-auto px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-2xs transition-colors flex items-center justify-center gap-1 shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[3]" />
                  <span>Add Supply</span>
                </button>
              </form>
            </div>
          )}
        </div>

      </div>

      {/* Dedicated Print & Export Preview Modal for Grocery List */}
      <PrintModal
        isOpen={showPrintModal}
        onClose={() => setShowPrintModal(false)}
        title="K. K. Café Grocery Shopping List"
        subtitle={`Printed ${new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })} · ${toBuyItems.length} items to buy · ${inPantryCount} in pantry`}
        htmlContent={generateGroceryPrintHtml()}
        plainTextContent={generateGroceryPlainText()}
        documentType="grocery"
      />
    </>
  );
};
