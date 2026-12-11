import type { TaxonomyEntry } from '../types/common.ts';

/**
 * Meal categories a recipe can belong to. A recipe may carry more than one
 * (e.g. a frittata can be both "breakfast" and "brunch").
 */
export const MEAL_CATEGORY_IDS = [
  'breakfast',
  'brunch',
  'lunch',
  'dinner',
  'snacks',
  'appetizers',
  'side_dishes',
  'desserts',
  'drinks',
  'soups',
  'salads',
  'sauces_and_dips',
  'breads_and_baked_goods',
] as const;

export type MealCategoryId = (typeof MEAL_CATEGORY_IDS)[number];

const ENTRIES: ReadonlyArray<TaxonomyEntry<MealCategoryId>> = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'brunch', label: 'Brunch' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'dinner', label: 'Dinner' },
  { id: 'snacks', label: 'Snacks' },
  { id: 'appetizers', label: 'Appetizers' },
  { id: 'side_dishes', label: 'Side dishes' },
  { id: 'desserts', label: 'Desserts' },
  { id: 'drinks', label: 'Drinks' },
  { id: 'soups', label: 'Soups' },
  { id: 'salads', label: 'Salads' },
  { id: 'sauces_and_dips', label: 'Sauces & dips' },
  { id: 'breads_and_baked_goods', label: 'Breads & baked goods' },
];

export const MEAL_CATEGORIES: ReadonlyMap<MealCategoryId, TaxonomyEntry<MealCategoryId>> = new Map(
  ENTRIES.map((entry) => [entry.id, entry]),
);

export const MEAL_CATEGORY_LIST: ReadonlyArray<TaxonomyEntry<MealCategoryId>> = ENTRIES;

export function isMealCategoryId(value: string): value is MealCategoryId {
  return MEAL_CATEGORIES.has(value as MealCategoryId);
}
