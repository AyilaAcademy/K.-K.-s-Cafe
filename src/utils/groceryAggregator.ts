import { Treat, IngredientCategory } from '../types/treat';
import { formatAmount } from './storage';

export interface AggregatedItem {
  id: string;
  name: string;
  totalAmount: number;
  unit: string;
  category: IngredientCategory;
  formattedAmount: string;
  sources: { treatTitle: string; amount: number; unit: string }[];
  isPurchased: boolean;
  isInPantry: boolean;
  isCustom?: boolean;
}

export const CATEGORY_ORDER: IngredientCategory[] = [
  'Flour & Dry',
  'Sugars',
  'Dairy & Eggs',
  'Mix-ins & Chocolate',
  'Flavor & Leavening',
  'Decorating',
  'Pantry Extras',
];

export const CATEGORY_LABELS: Record<IngredientCategory, { label: string; icon: string }> = {
  'Flour & Dry': { label: 'Flour & Dry Goods', icon: '🌾' },
  'Sugars': { label: 'Sugars & Sweeteners', icon: '🍯' },
  'Dairy & Eggs': { label: 'Dairy, Butter & Eggs', icon: '🥛' },
  'Mix-ins & Chocolate': { label: 'Chocolates & Mix-ins', icon: '🍫' },
  'Flavor & Leavening': { label: 'Flavors & Leavening', icon: '✨' },
  'Decorating': { label: 'Decorating & Liners', icon: '🧁' },
  'Pantry Extras': { label: 'Extras & Essentials', icon: '🛒' },
};

/**
 * Normalizes ingredient names for reliable grouping (e.g. "All-purpose flour" and "all purpose flour")
 */
function normalizeName(name: string): string {
  return name.trim().toLowerCase().replace(/[-_]/g, ' ');
}

/**
 * Aggregates ingredients from selected treats.
 * pantryOverrides maps item key -> boolean (true = in pantry, false = need to buy).
 */
export function aggregateIngredients(
  selectedTreats: { treat: Treat; multiplier: number }[],
  purchasedIds: Set<string>,
  pantryOverrides: Map<string, boolean>
): AggregatedItem[] {
  const map = new Map<string, AggregatedItem>();

  for (const { treat, multiplier } of selectedTreats) {
    for (const ing of treat.ingredients) {
      const key = `${normalizeName(ing.name)}_${ing.unit.toLowerCase().trim()}`;
      const scaledAmount = ing.amount * multiplier;

      // Determine in-pantry status: check user override first, otherwise ingredient default
      const inPantry = pantryOverrides.has(key)
        ? pantryOverrides.get(key)!
        : !!ing.inPantry;

      if (map.has(key)) {
        const existing = map.get(key)!;
        existing.totalAmount += scaledAmount;
        existing.formattedAmount = formatAmount(existing.totalAmount);
        existing.sources.push({
          treatTitle: treat.title,
          amount: scaledAmount,
          unit: ing.unit,
        });
      } else {
        const item: AggregatedItem = {
          id: key,
          name: ing.name,
          totalAmount: scaledAmount,
          unit: ing.unit,
          category: ing.category || 'Flour & Dry',
          formattedAmount: formatAmount(scaledAmount),
          sources: [
            {
              treatTitle: treat.title,
              amount: scaledAmount,
              unit: ing.unit,
            },
          ],
          isPurchased: purchasedIds.has(key),
          isInPantry: inPantry,
        };
        map.set(key, item);
      }
    }
  }

  return Array.from(map.values());
}
