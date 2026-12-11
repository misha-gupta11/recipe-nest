import type { Ingredient, IngredientGroup } from '../schemas/ingredient.ts';
import type { Quantity } from '../schemas/quantity.ts';

export type ServingScaleUnsupportedReason =
  | 'unknown_original_servings'
  | 'invalid_original_servings'
  | 'invalid_target_servings'
  | 'non_finite_scaled_amount';

/**
 * Advisory raised when a count-style ingredient (no `unit`, e.g. "2 eggs")
 * scales to a non-integer amount. The scaled quantity itself is never
 * rounded — rounding is a display concern (see `formatAmount`,
 * `formatQuantity`) — this only flags the ingredient for a human to judge
 * (round up, round down, or substitute).
 */
export interface ScaleAdvisory {
  readonly ingredientId: string;
  readonly scaledAmount: number;
  readonly reason: 'non_integer_count';
}

export type ServingScaleResult =
  | { type: 'scaled'; ingredientGroups: readonly IngredientGroup[]; advisories: readonly ScaleAdvisory[] }
  | { type: 'unsupported'; reason: ServingScaleUnsupportedReason };

function decimalValueOf(quantity: Quantity): number | undefined {
  switch (quantity.kind) {
    case 'exact':
      return quantity.amount;
    case 'fraction':
      return (quantity.wholeNumber ?? 0) + quantity.numerator / quantity.denominator;
    default:
      return undefined;
  }
}

/**
 * Scales one `Quantity` by `factor`. `exact` and `fraction` amounts always
 * scale to a new `exact` decimal — never re-fractionalized, since the
 * original data carried no basis for picking a new denominator. `range`
 * scales both bounds, keeping the `range` kind. `to_taste`, `as_needed` and
 * `unspecified` carry no numeric amount and pass through unchanged, exactly
 * as the spec requires (never inventing a number for a qualitative amount).
 */
function scaleQuantity(quantity: Quantity, factor: number): Quantity {
  switch (quantity.kind) {
    case 'exact':
      return { kind: 'exact', amount: quantity.amount * factor };
    case 'fraction': {
      const decimalValue = decimalValueOf(quantity);
      return { kind: 'exact', amount: (decimalValue ?? 0) * factor };
    }
    case 'range':
      return { kind: 'range', minAmount: quantity.minAmount * factor, maxAmount: quantity.maxAmount * factor };
    case 'to_taste':
    case 'as_needed':
    case 'unspecified':
      return quantity;
  }
}

/** True unless scaling produced a non-finite numeric amount (e.g. an extreme factor overflowing `Number.MAX_VALUE`). Quantity kinds with no numeric amount are always finite by definition. */
function isFiniteQuantity(quantity: Quantity): boolean {
  switch (quantity.kind) {
    case 'exact':
      return Number.isFinite(quantity.amount);
    case 'range':
      return Number.isFinite(quantity.minAmount) && Number.isFinite(quantity.maxAmount);
    default:
      return true;
  }
}

function scaleIngredient(
  ingredient: Ingredient,
  factor: number,
  advisories: ScaleAdvisory[],
  nonFiniteIngredientIds: string[],
): Ingredient {
  const scaledQuantity = scaleQuantity(ingredient.quantity, factor);

  if (!isFiniteQuantity(scaledQuantity)) {
    nonFiniteIngredientIds.push(ingredient.id);
    return { ...ingredient, quantity: scaledQuantity };
  }

  if (ingredient.unit === undefined) {
    const scaledAmount = decimalValueOf(scaledQuantity);
    if (scaledAmount !== undefined && !Number.isInteger(scaledAmount)) {
      advisories.push({ ingredientId: ingredient.id, scaledAmount, reason: 'non_integer_count' });
    }
  }

  return { ...ingredient, quantity: scaledQuantity };
}

/**
 * Scales every ingredient's quantity in `ingredientGroups` from
 * `fromServings` to `toServings`, returning a brand-new array of groups —
 * the input is never mutated. Only ingredient quantities are touched:
 * ids, canonical ingredient references, preparation notes, original text
 * and units are preserved exactly, and nothing outside `ingredientGroups`
 * (instructions, cook/rest times, temperatures, equipment) is scaled,
 * because this function is never given access to any of that.
 *
 * Returns an explicit `unsupported` result — never a guess — when the
 * original servings are unknown, either serving count is invalid
 * (non-finite, zero or negative), or the scale factor would overflow a
 * scaled quantity's amount to a non-finite value (`non_finite_scaled_amount`)
 * — scaled quantities always stay valid under `QuantitySchema`, never an
 * `Infinity`/`NaN` amount.
 */
export function scaleIngredientGroups(
  ingredientGroups: readonly IngredientGroup[],
  fromServings: number | undefined,
  toServings: number,
): ServingScaleResult {
  if (fromServings === undefined) {
    return { type: 'unsupported', reason: 'unknown_original_servings' };
  }
  if (!Number.isFinite(fromServings) || fromServings <= 0) {
    return { type: 'unsupported', reason: 'invalid_original_servings' };
  }
  if (!Number.isFinite(toServings) || toServings <= 0) {
    return { type: 'unsupported', reason: 'invalid_target_servings' };
  }

  const factor = toServings / fromServings;
  const advisories: ScaleAdvisory[] = [];
  const nonFiniteIngredientIds: string[] = [];

  const scaledGroups = ingredientGroups.map((group) => ({
    ...group,
    ingredients: group.ingredients.map((ingredient) =>
      scaleIngredient(ingredient, factor, advisories, nonFiniteIngredientIds),
    ),
  }));

  if (nonFiniteIngredientIds.length > 0) {
    return { type: 'unsupported', reason: 'non_finite_scaled_amount' };
  }

  return { type: 'scaled', ingredientGroups: scaledGroups, advisories };
}
