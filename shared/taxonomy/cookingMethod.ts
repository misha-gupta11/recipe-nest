import type { TaxonomyEntry } from '../types/common.ts';

/**
 * Common cooking methods a recipe can use. Not exhaustive by design —
 * "other" keeps the taxonomy extensible without forcing a guess.
 */
export const COOKING_METHOD_IDS = [
  'bake',
  'roast',
  'boil',
  'simmer',
  'steam',
  'grill',
  'pan_fry',
  'deep_fry',
  'saute',
  'stir_fry',
  'braise',
  'stew',
  'slow_cook',
  'pressure_cook',
  'sous_vide',
  'smoke',
  'ferment',
  'pickle',
  'no_cook',
  'microwave',
  'other',
] as const;

export type CookingMethodId = (typeof COOKING_METHOD_IDS)[number];

const ENTRIES: ReadonlyArray<TaxonomyEntry<CookingMethodId>> = [
  { id: 'bake', label: 'Bake' },
  { id: 'roast', label: 'Roast' },
  { id: 'boil', label: 'Boil' },
  { id: 'simmer', label: 'Simmer' },
  { id: 'steam', label: 'Steam' },
  { id: 'grill', label: 'Grill' },
  { id: 'pan_fry', label: 'Pan-fry' },
  { id: 'deep_fry', label: 'Deep-fry' },
  { id: 'saute', label: 'Sauté' },
  { id: 'stir_fry', label: 'Stir-fry' },
  { id: 'braise', label: 'Braise' },
  { id: 'stew', label: 'Stew' },
  { id: 'slow_cook', label: 'Slow cook' },
  { id: 'pressure_cook', label: 'Pressure cook' },
  { id: 'sous_vide', label: 'Sous vide' },
  { id: 'smoke', label: 'Smoke' },
  { id: 'ferment', label: 'Ferment' },
  { id: 'pickle', label: 'Pickle' },
  { id: 'no_cook', label: 'No-cook' },
  { id: 'microwave', label: 'Microwave' },
  { id: 'other', label: 'Other' },
];

export const COOKING_METHODS: ReadonlyMap<CookingMethodId, TaxonomyEntry<CookingMethodId>> = new Map(
  ENTRIES.map((entry) => [entry.id, entry]),
);

export const COOKING_METHOD_LIST: ReadonlyArray<TaxonomyEntry<CookingMethodId>> = ENTRIES;

export function isCookingMethodId(value: string): value is CookingMethodId {
  return COOKING_METHODS.has(value as CookingMethodId);
}
