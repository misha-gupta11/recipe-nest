import type { TaxonomyEntry } from '../types/common.ts';

/**
 * Dietary lifestyles are a USER preference, not a recipe classification.
 * docs/architecture.md §11.1 is explicit that "Omnivore and flexitarian are
 * user preferences that shape filtering and ranking, not recipe
 * classifications" — see recipeDietCompatibility.ts for the (smaller) set
 * of lifestyles a recipe itself can be classified against.
 *
 * "Vegetarian" and "non_vegetarian" are both included, even though they
 * overlap conceptually with "omnivore": the architecture doc and product
 * instructions list all eight as distinct identifiers, and this layer
 * preserves that rather than silently collapsing them.
 */
export const DIETARY_LIFESTYLE_IDS = [
  'omnivore',
  'vegetarian',
  'non_vegetarian',
  'vegan',
  'eggetarian',
  'pescatarian',
  'jain',
  'flexitarian',
] as const;

export type DietaryLifestyleId = (typeof DIETARY_LIFESTYLE_IDS)[number];

const ENTRIES: ReadonlyArray<TaxonomyEntry<DietaryLifestyleId>> = [
  { id: 'omnivore', label: 'Omnivore' },
  { id: 'vegetarian', label: 'Vegetarian' },
  { id: 'non_vegetarian', label: 'Non-vegetarian' },
  { id: 'vegan', label: 'Vegan' },
  { id: 'eggetarian', label: 'Eggetarian' },
  { id: 'pescatarian', label: 'Pescatarian' },
  { id: 'jain', label: 'Jain' },
  { id: 'flexitarian', label: 'Flexitarian' },
];

export const DIETARY_LIFESTYLES: ReadonlyMap<DietaryLifestyleId, TaxonomyEntry<DietaryLifestyleId>> = new Map(
  ENTRIES.map((entry) => [entry.id, entry]),
);

export const DIETARY_LIFESTYLE_LIST: ReadonlyArray<TaxonomyEntry<DietaryLifestyleId>> = ENTRIES;

export function isDietaryLifestyleId(value: string): value is DietaryLifestyleId {
  return DIETARY_LIFESTYLES.has(value as DietaryLifestyleId);
}
