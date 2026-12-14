import type { Ingredient } from '../schemas/ingredient.ts';
import { normalizeIngredientName } from '../reference/ingredientNormalization.ts';

/**
 * Resolves whether an ingredient line's free-text `food` (and, if present,
 * `preparationNote`) agree with its own, separately-supplied
 * `canonicalIngredientId` — see docs/architecture.md §11.5 and the worked
 * example in the Step 6 brief: `food: "sugar"` with
 * `canonicalIngredientId: "salt"` parses successfully against
 * `IngredientSchema` (shared/schemas/ingredient.ts) because that schema
 * only checks the id is REAL, never that it matches this same ingredient's
 * own text. This module is where that cross-check actually happens, using
 * ONLY shared/reference/ingredientNormalization.ts's exact/alias/ambiguous/
 * unknown matching — never fuzzy or substring matching, and never
 * rewriting `food` or `canonicalIngredientId` on the ingredient itself.
 */
export const INGREDIENT_IDENTITY_STATUS_IDS = [
  'consistent',
  'conflict',
  'ambiguous',
  'unverifiable',
  'unresolved',
] as const;

export type IngredientIdentityStatus = (typeof INGREDIENT_IDENTITY_STATUS_IDS)[number];

export interface IngredientIdentityResolution {
  readonly ingredientId: string;
  readonly originalFoodText: string;
  readonly declaredCanonicalIngredientId?: string;
  /**
   * - `consistent`: exactly one candidate id, and it may be used for BOTH
   *   favorable and unfavorable classification conclusions.
   * - `conflict`: the declared id and the id implied by `food` disagree.
   *   `candidateCanonicalIds` lists both — usable only to RAISE caution
   *   (e.g. a `possible` allergen signal), never to produce a favorable
   *   result for either candidate.
   * - `ambiguous`: `food` (or the declared id, considered together with
   *   `food`'s ambiguous candidates) cannot be narrowed to one id.
   *   `candidateCanonicalIds` lists every candidate — same restriction as
   *   `conflict`.
   * - `unverifiable`: a `canonicalIngredientId` is declared, but `food`
   *   does not resolve to anything this engine recognizes, so the
   *   declared id can be neither confirmed nor refuted.
   *   `candidateCanonicalIds` contains just the declared id, used only
   *   cautiously (same restriction as `conflict`).
   * - `unresolved`: no declared id, and `food` does not resolve either.
   *   `candidateCanonicalIds` is empty.
   */
  readonly status: IngredientIdentityStatus;
  readonly candidateCanonicalIds: readonly string[];
  /**
   * True when `food` and `preparationNote`, normalized independently, each
   * resolve to a DIFFERENT detected form (e.g. `food: "raw chicken"` with
   * `preparationNote: "cooked and shredded"`). False whenever either side's
   * form is undetected — an undetected form is "unknown," never treated as
   * a conflict (mirrors shared/reference/ingredientCompatibility.ts's
   * `haveDistinctForms`).
   */
  readonly formInconsistency: boolean;
  readonly reason?: string;
}

function detectFormInconsistency(ingredient: Ingredient): boolean {
  if (!ingredient.preparationNote) {
    return false;
  }
  const foodResult = normalizeIngredientName(ingredient.food);
  const foodForm = foodResult.type === 'alias' ? foodResult.matchedForm : undefined;
  if (foodForm === undefined) {
    return false;
  }
  const noteResult = normalizeIngredientName(ingredient.preparationNote);
  const noteForm = noteResult.type === 'alias' ? noteResult.matchedForm : undefined;
  if (noteForm === undefined) {
    return false;
  }
  return foodForm !== noteForm;
}

export function resolveIngredientIdentity(ingredient: Ingredient): IngredientIdentityResolution {
  const foodResult = normalizeIngredientName(ingredient.food);
  const declaredId = ingredient.canonicalIngredientId;
  const formInconsistency = detectFormInconsistency(ingredient);
  const shared = {
    ingredientId: ingredient.id,
    originalFoodText: ingredient.food,
    declaredCanonicalIngredientId: declaredId,
    formInconsistency,
  };

  if (declaredId === undefined) {
    if (foodResult.type === 'exact' || foodResult.type === 'alias') {
      return { ...shared, status: 'consistent', candidateCanonicalIds: [foodResult.canonicalId] };
    }
    if (foodResult.type === 'ambiguous') {
      return {
        ...shared,
        status: 'ambiguous',
        candidateCanonicalIds: foodResult.candidateIds,
        reason: foodResult.note ?? `food text "${ingredient.food}" is ambiguous among [${foodResult.candidateIds.join(', ')}]`,
      };
    }
    return {
      ...shared,
      status: 'unresolved',
      candidateCanonicalIds: [],
      reason: `food text "${ingredient.food}" does not resolve to any known canonical ingredient`,
    };
  }

  if (foodResult.type === 'exact' || foodResult.type === 'alias') {
    if (foodResult.canonicalId === declaredId) {
      return { ...shared, status: 'consistent', candidateCanonicalIds: [declaredId] };
    }
    return {
      ...shared,
      status: 'conflict',
      candidateCanonicalIds: [declaredId, foodResult.canonicalId],
      reason: `food text "${ingredient.food}" resolves to "${foodResult.canonicalId}", which differs from the declared canonicalIngredientId "${declaredId}"`,
    };
  }

  if (foodResult.type === 'ambiguous') {
    const declaredIsCandidate = foodResult.candidateIds.includes(declaredId);
    const candidateCanonicalIds = declaredIsCandidate
      ? foodResult.candidateIds
      : [...foodResult.candidateIds, declaredId];
    return {
      ...shared,
      status: 'ambiguous',
      candidateCanonicalIds,
      reason: declaredIsCandidate
        ? `food text "${ingredient.food}" is ambiguous among [${foodResult.candidateIds.join(', ')}]; the declared canonicalIngredientId "${declaredId}" is one of them, but this engine never silently picks it`
        : `food text "${ingredient.food}" is ambiguous among [${foodResult.candidateIds.join(', ')}], none of which match the declared canonicalIngredientId "${declaredId}"`,
    };
  }

  // foodResult.type === 'unknown'
  return {
    ...shared,
    status: 'unverifiable',
    candidateCanonicalIds: [declaredId],
    reason: `food text "${ingredient.food}" does not resolve to any known canonical ingredient, so the declared canonicalIngredientId "${declaredId}" can be neither confirmed nor refuted`,
  };
}

/** True only for `consistent` — the one status where a candidate id may drive a FAVORABLE classification conclusion. */
export function isIdentityTrustedForFavorableConclusions(resolution: IngredientIdentityResolution): boolean {
  return resolution.status === 'consistent';
}
