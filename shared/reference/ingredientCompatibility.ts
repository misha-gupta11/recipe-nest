import type { Ingredient } from '../schemas/ingredient.ts';
import type { MeasurementUnitId } from '../schemas/quantity.ts';
import type { IngredientFormId } from '../taxonomy/ingredientForm.ts';
import { normalizeIngredientName } from './ingredientNormalization.ts';

/**
 * Reusable identity/compatibility helpers for FUTURE shopping-list
 * aggregation (docs/architecture.md §13). These are advisory predicates
 * only — no aggregation, summing, persistence or UI is implemented here
 * (explicitly deferred to Phase 3).
 */

/** Measurement dimension for each of the legacy Step 4 unit ids (shared/schemas/quantity.ts). */
const LEGACY_UNIT_DIMENSION: Record<MeasurementUnitId, 'mass' | 'volume' | 'count'> = {
  teaspoon: 'volume',
  tablespoon: 'volume',
  fluid_ounce: 'volume',
  cup: 'volume',
  pint: 'volume',
  quart: 'volume',
  gallon: 'volume',
  milliliter: 'volume',
  liter: 'volume',
  ounce: 'mass',
  pound: 'mass',
  gram: 'mass',
  kilogram: 'mass',
  piece: 'count',
  slice: 'count',
  clove: 'count',
  pinch: 'count',
  dash: 'count',
  can: 'count',
  package: 'count',
  other: 'count',
};

/**
 * True only if BOTH ingredients carry a `canonicalIngredientId` and it
 * matches. Two ingredients are never treated as the same ingredient
 * because their `food` text merely looks similar — only an explicit,
 * shared canonical reference counts.
 */
export function haveSameCanonicalIngredient(a: Ingredient, b: Ingredient): boolean {
  if (!a.canonicalIngredientId || !b.canonicalIngredientId) {
    return false;
  }
  return a.canonicalIngredientId === b.canonicalIngredientId;
}

/** True if both ingredients' units resolve to the same measurement dimension (mass/mass or volume/volume). Count-dimension units and missing units are never considered compatible with anything. */
export function haveCompatibleMeasurementDimensions(a: Ingredient, b: Ingredient): boolean {
  if (!a.unit || !b.unit) {
    return false;
  }
  const dimensionA = LEGACY_UNIT_DIMENSION[a.unit];
  const dimensionB = LEGACY_UNIT_DIMENSION[b.unit];
  return dimensionA === dimensionB && dimensionA !== 'count';
}

/**
 * Best-effort form detection from an ingredient's own text (`food`, then
 * `preparationNote`), via the same alias data used for name normalization.
 * Returns undefined when no form is implied by the matched alias — that
 * is a real "we don't know," not a guess.
 */
export function detectIngredientForm(ingredient: Ingredient): IngredientFormId | undefined {
  const fromFood = normalizeIngredientName(ingredient.food);
  if (fromFood.type === 'alias' && fromFood.matchedForm) {
    return fromFood.matchedForm;
  }
  if (ingredient.preparationNote) {
    const fromNote = normalizeIngredientName(ingredient.preparationNote);
    if (fromNote.type === 'alias' && fromNote.matchedForm) {
      return fromNote.matchedForm;
    }
  }
  return undefined;
}

/** True only when both ingredients have a DETECTED form and those forms differ. Two ingredients with no detected form are not considered "distinct" by this check — that is unknown, not a difference. */
export function haveDistinctForms(a: Ingredient, b: Ingredient): boolean {
  const formA = detectIngredientForm(a);
  const formB = detectIngredientForm(b);
  if (!formA || !formB) {
    return false;
  }
  return formA !== formB;
}

export interface CombinabilityResult {
  readonly combinable: boolean;
  readonly reason?: string;
}

/**
 * Advisory-only combinability check for a future shopping-list aggregator.
 * Never combines ingredients on name similarity alone — requires a shared
 * canonical ingredient reference, compatible measurement dimensions, and
 * no detected, differing preparation forms.
 */
export function canCombineIngredients(a: Ingredient, b: Ingredient): CombinabilityResult {
  if (!haveSameCanonicalIngredient(a, b)) {
    return { combinable: false, reason: 'no shared canonical ingredient reference' };
  }
  if (!haveCompatibleMeasurementDimensions(a, b)) {
    return { combinable: false, reason: 'incompatible or missing measurement dimensions' };
  }
  if (haveDistinctForms(a, b)) {
    return { combinable: false, reason: 'distinct preparation/processing forms' };
  }
  return { combinable: true };
}
