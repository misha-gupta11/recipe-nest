import type { TaxonomyEntry } from '../types/common.ts';

/**
 * Top-level ingredient categories used to organize the canonical ingredient
 * library (shared/reference/ingredientLibraryData.ts).
 */
export const INGREDIENT_CATEGORY_IDS = [
  'vegetables',
  'fruits',
  'herbs',
  'spices',
  'grains',
  'rice',
  'flours',
  'pulses_and_legumes',
  'nuts_and_seeds',
  'dairy',
  'eggs',
  'meat',
  'poultry',
  'fish_and_seafood',
  'oils_and_fats',
  'sweeteners',
  'sauces_and_condiments',
  'baking',
  'beverages',
  'packaged_and_composite',
] as const;

export type IngredientCategoryId = (typeof INGREDIENT_CATEGORY_IDS)[number];

const ENTRIES: ReadonlyArray<TaxonomyEntry<IngredientCategoryId>> = [
  { id: 'vegetables', label: 'Vegetables' },
  { id: 'fruits', label: 'Fruits' },
  { id: 'herbs', label: 'Herbs' },
  { id: 'spices', label: 'Spices' },
  { id: 'grains', label: 'Grains' },
  { id: 'rice', label: 'Rice' },
  { id: 'flours', label: 'Flours' },
  { id: 'pulses_and_legumes', label: 'Pulses & legumes' },
  { id: 'nuts_and_seeds', label: 'Nuts & seeds' },
  { id: 'dairy', label: 'Dairy' },
  { id: 'eggs', label: 'Eggs' },
  { id: 'meat', label: 'Meat' },
  { id: 'poultry', label: 'Poultry' },
  { id: 'fish_and_seafood', label: 'Fish & seafood' },
  { id: 'oils_and_fats', label: 'Oils & fats' },
  { id: 'sweeteners', label: 'Sweeteners' },
  { id: 'sauces_and_condiments', label: 'Sauces & condiments' },
  { id: 'baking', label: 'Baking' },
  { id: 'beverages', label: 'Beverages' },
  { id: 'packaged_and_composite', label: 'Packaged & composite' },
];

export const INGREDIENT_CATEGORIES: ReadonlyMap<IngredientCategoryId, TaxonomyEntry<IngredientCategoryId>> = new Map(
  ENTRIES.map((entry) => [entry.id, entry]),
);

export const INGREDIENT_CATEGORY_LIST: ReadonlyArray<TaxonomyEntry<IngredientCategoryId>> = ENTRIES;

export function isIngredientCategoryId(value: string): value is IngredientCategoryId {
  return INGREDIENT_CATEGORIES.has(value as IngredientCategoryId);
}
