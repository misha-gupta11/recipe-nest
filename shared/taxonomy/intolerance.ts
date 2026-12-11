import type { TaxonomyEntry } from '../types/common.ts';

/**
 * Intolerances and sensitivities. Celiac disease is intentionally NOT in
 * this list: docs/architecture.md §11.1 requires it be "separate from
 * allergies and intolerances" — it is represented by its own
 * `celiacStatus` field on the recipe allergen/safety classification
 * (schemas/allergenClassification.ts), distinct from both wheat allergy
 * (taxonomy/allergen.ts, id "wheat") and non-celiac gluten sensitivity
 * (this file, id "non_celiac_gluten_sensitivity").
 */
export const INTOLERANCE_IDS = [
  'lactose_intolerance',
  'non_celiac_gluten_sensitivity',
  'fructose_intolerance',
  'histamine_intolerance',
  'sulfite_sensitivity',
  'fodmap_sensitivity',
  'caffeine_sensitivity',
  'salicylate_sensitivity',
] as const;

export type IntoleranceId = (typeof INTOLERANCE_IDS)[number];

/** Prefix for a user-defined custom restriction not in the fixed taxonomy. */
export const CUSTOM_INTOLERANCE_PREFIX = 'custom:';

const ENTRIES: ReadonlyArray<TaxonomyEntry<IntoleranceId>> = [
  { id: 'lactose_intolerance', label: 'Lactose intolerance' },
  { id: 'non_celiac_gluten_sensitivity', label: 'Non-celiac gluten sensitivity' },
  { id: 'fructose_intolerance', label: 'Fructose intolerance' },
  { id: 'histamine_intolerance', label: 'Histamine intolerance' },
  { id: 'sulfite_sensitivity', label: 'Sulfite sensitivity' },
  { id: 'fodmap_sensitivity', label: 'FODMAP sensitivity' },
  { id: 'caffeine_sensitivity', label: 'Caffeine sensitivity' },
  { id: 'salicylate_sensitivity', label: 'Salicylate sensitivity' },
];

export const INTOLERANCES: ReadonlyMap<IntoleranceId, TaxonomyEntry<IntoleranceId>> = new Map(
  ENTRIES.map((entry) => [entry.id, entry]),
);

export const INTOLERANCE_LIST: ReadonlyArray<TaxonomyEntry<IntoleranceId>> = ENTRIES;

export function isIntoleranceId(value: string): value is IntoleranceId {
  return INTOLERANCES.has(value as IntoleranceId);
}

export function isIntoleranceReference(value: string): boolean {
  if (isIntoleranceId(value)) {
    return true;
  }
  return value.startsWith(CUSTOM_INTOLERANCE_PREFIX) && value.length > CUSTOM_INTOLERANCE_PREFIX.length;
}
