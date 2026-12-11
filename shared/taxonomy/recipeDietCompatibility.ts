import type { TaxonomyEntry } from '../types/common.ts';

/**
 * Recipe-level dietary compatibility, per docs/architecture.md §11.1:
 * "Recipe-level compatibility: vegetarian, vegan, eggetarian, pescatarian,
 * Jain. Omnivore and flexitarian are user preferences... not recipe
 * classifications." Deliberately excludes omnivore/non_vegetarian/
 * flexitarian, which belong only to dietaryLifestyle.ts.
 *
 * Open question preserved, not resolved here (architecture §21.1): whether
 * Jain excludes root vegetables, honey and mushrooms, and whether animal
 * rennet makes a recipe "uncertain" for vegetarian. Classification logic
 * that would need an answer is out of scope for this schema step.
 */
export const RECIPE_DIET_IDS = ['vegetarian', 'vegan', 'eggetarian', 'pescatarian', 'jain'] as const;

export type RecipeDietId = (typeof RECIPE_DIET_IDS)[number];

const ENTRIES: ReadonlyArray<TaxonomyEntry<RecipeDietId>> = [
  { id: 'vegetarian', label: 'Vegetarian' },
  { id: 'vegan', label: 'Vegan' },
  { id: 'eggetarian', label: 'Eggetarian' },
  { id: 'pescatarian', label: 'Pescatarian' },
  { id: 'jain', label: 'Jain' },
];

export const RECIPE_DIETS: ReadonlyMap<RecipeDietId, TaxonomyEntry<RecipeDietId>> = new Map(
  ENTRIES.map((entry) => [entry.id, entry]),
);

export const RECIPE_DIET_LIST: ReadonlyArray<TaxonomyEntry<RecipeDietId>> = ENTRIES;

export function isRecipeDietId(value: string): value is RecipeDietId {
  return RECIPE_DIETS.has(value as RecipeDietId);
}
