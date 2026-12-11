import type { TaxonomyEntry } from '../types/common.ts';

/**
 * "Free-from" ingredient restriction labels. Per docs/architecture.md
 * §11.1, these labels are **derived** from allergen/hazard statuses and
 * are "never stored independently" once a classification engine exists.
 * This taxonomy only names the stable identifiers; it does not implement
 * that derivation (explicitly out of scope for Phase 0 Step 4).
 *
 * Egg-free and dairy-free are kept independently configurable, and milk
 * allergy (see allergen.ts, id "milk") is a distinct concept from lactose
 * intolerance (see intolerance.ts, id "lactose_intolerance") and from
 * dairy-free/lactose-free labels here — they are never merged into one id.
 */
export const INGREDIENT_RESTRICTION_IDS = [
  'gluten_free',
  'dairy_free',
  'lactose_free',
  'egg_free',
  'nut_free',
  'soy_free',
] as const;

export type IngredientRestrictionId = (typeof INGREDIENT_RESTRICTION_IDS)[number];

const ENTRIES: ReadonlyArray<TaxonomyEntry<IngredientRestrictionId>> = [
  { id: 'gluten_free', label: 'Gluten-free' },
  { id: 'dairy_free', label: 'Dairy-free' },
  { id: 'lactose_free', label: 'Lactose-free' },
  { id: 'egg_free', label: 'Egg-free' },
  { id: 'nut_free', label: 'Nut-free' },
  { id: 'soy_free', label: 'Soy-free' },
];

export const INGREDIENT_RESTRICTIONS: ReadonlyMap<IngredientRestrictionId, TaxonomyEntry<IngredientRestrictionId>> =
  new Map(ENTRIES.map((entry) => [entry.id, entry]));

export const INGREDIENT_RESTRICTION_LIST: ReadonlyArray<TaxonomyEntry<IngredientRestrictionId>> = ENTRIES;

export function isIngredientRestrictionId(value: string): value is IngredientRestrictionId {
  return INGREDIENT_RESTRICTIONS.has(value as IngredientRestrictionId);
}
