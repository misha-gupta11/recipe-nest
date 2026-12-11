import type { TaxonomyEntry } from '../types/common.ts';

/**
 * Quantitative nutritional preference tags. Per docs/architecture.md §11.1,
 * these "require reliable nutrition data and documented criteria;
 * otherwise they are 'unknown'" — the exact thresholds are an open question
 * (architecture §21.2, docs/classification-criteria.md) and are not decided
 * by this taxonomy or schema layer.
 */
export const NUTRITIONAL_PREFERENCE_IDS = [
  'keto',
  'low_carb',
  'high_protein',
  'low_calorie',
  'low_sodium',
  'low_added_sugar',
  'paleo',
  'mediterranean',
] as const;

export type NutritionalPreferenceId = (typeof NUTRITIONAL_PREFERENCE_IDS)[number];

const ENTRIES: ReadonlyArray<TaxonomyEntry<NutritionalPreferenceId>> = [
  { id: 'keto', label: 'Keto' },
  { id: 'low_carb', label: 'Low-carb' },
  { id: 'high_protein', label: 'High-protein' },
  { id: 'low_calorie', label: 'Low-calorie' },
  { id: 'low_sodium', label: 'Low-sodium' },
  { id: 'low_added_sugar', label: 'Low-added-sugar' },
  { id: 'paleo', label: 'Paleo' },
  { id: 'mediterranean', label: 'Mediterranean' },
];

export const NUTRITIONAL_PREFERENCES: ReadonlyMap<NutritionalPreferenceId, TaxonomyEntry<NutritionalPreferenceId>> =
  new Map(ENTRIES.map((entry) => [entry.id, entry]));

export const NUTRITIONAL_PREFERENCE_LIST: ReadonlyArray<TaxonomyEntry<NutritionalPreferenceId>> = ENTRIES;

export function isNutritionalPreferenceId(value: string): value is NutritionalPreferenceId {
  return NUTRITIONAL_PREFERENCES.has(value as NutritionalPreferenceId);
}
