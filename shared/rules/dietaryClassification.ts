import type { IngredientGroup } from '../schemas/ingredient.ts';
import type { DietCompatibilityStatus, RecipeDietTag } from '../schemas/dietaryClassification.ts';
import { RECIPE_DIET_IDS, type RecipeDietId } from '../taxonomy/recipeDietCompatibility.ts';
import type { IngredientClassificationEntry, IngredientOriginCategory } from './ingredientClassificationEntry.ts';
import { getIngredientClassification } from './ingredientClassificationData.ts';
import { resolveIngredientIdentity, isIdentityTrustedForFavorableConclusions } from './ingredientIdentityResolution.ts';
import { CLASSIFICATION_RULES_VERSION } from './classificationVersion.ts';

/**
 * Recipe-level dietary classification for the taxonomy's five
 * recipe-compatible diets (shared/taxonomy/recipeDietCompatibility.ts).
 * Deliberately excludes `omnivore`/`non_vegetarian`/`flexitarian` as tag
 * ids — those are user-lifestyle-only values
 * (shared/taxonomy/dietaryLifestyle.ts) and that taxonomy file is explicit
 * that a recipe is never classified against them directly. "Non-vegetarian
 * identification" (Step 6 brief) is `isRecipeNonVegetarian` below: it is
 * the `vegetarian` tag's `not_compatible` status read back, not a second,
 * separately-stored classification — see docs/architecture.md §11.5.
 *
 * DOCUMENTED DEFINITION: in this taxonomy, "vegetarian" deliberately
 * EXCLUDES eggs — the separate `eggetarian` id exists specifically for
 * "vegetarian + eggs," which only makes sense if plain "vegetarian" does
 * not already include eggs. This is the common South Asian convention this
 * app is weighted toward, and may surprise a user used to the Western
 * "ovo-vegetarian" convention where "vegetarian" includes eggs — documented
 * here rather than silently assumed.
 *
 * JAIN PROFILE (Step 6 verification pass): this engine implements ONE
 * documented, conservative Jain profile — vegetarian minus root/underground
 * vegetables, honey and fungi (mushrooms) — chosen because it is widely
 * reported across Jain dietary guidance. **Individual Jain dietary practice
 * varies considerably by community, sect and person** (e.g. some permit
 * certain root vegetables, some are stricter about after-dark eating or
 * specific vegetables not modeled here at all). This profile is never
 * presented as universal compliance or certification — callers must not
 * read a `jain: compatible` result as "safe for every Jain diner," only as
 * "compatible with this engine's one documented, conservative profile."
 *
 * RENNET SOURCING (Step 6 verification-pass correction): a curd/cheese-type
 * dairy entry's `rennetSource` (ingredientClassificationEntry.ts) is
 * consulted below for every diet that allows dairy at all (vegetarian,
 * eggetarian, pescatarian, Jain — vegan already excludes ALL dairy
 * unconditionally via `DIET_INCOMPATIBLE_ORIGIN_CATEGORIES`, independently
 * of rennet). `confirmed_animal` → `not_compatible`; `uncertain` (the
 * default for an unqualified name like "cheese" — never inferred from the
 * name) → `unknown`, never a favorable default; `confirmed_non_animal`
 * resolves the uncertainty → treated as compatible, same as any other
 * non-excluded ingredient.
 */

const DIET_LABELS: Record<RecipeDietId, string> = {
  vegetarian: 'vegetarian',
  vegan: 'vegan',
  eggetarian: 'eggetarian',
  pescatarian: 'pescatarian',
  jain: 'this engine\'s conservative Jain profile',
};

/**
 * Origin categories this engine treats as INCOMPATIBLE with each diet.
 * Everything not listed (and not separately excluded, e.g. Jain's root
 * vegetables below) is treated as compatible for that diet. `'plant'` is
 * never listed for any diet — it is the only origin every one of these
 * diets accepts.
 */
const DIET_INCOMPATIBLE_ORIGIN_CATEGORIES: Record<RecipeDietId, readonly IngredientOriginCategory[]> = {
  vegetarian: ['meat', 'poultry', 'fish', 'shellfish', 'eggs', 'gelatin', 'other_animal_derived'],
  vegan: ['meat', 'poultry', 'fish', 'shellfish', 'eggs', 'dairy', 'honey', 'gelatin', 'other_animal_derived'],
  eggetarian: ['meat', 'poultry', 'fish', 'shellfish', 'gelatin', 'other_animal_derived'],
  pescatarian: ['meat', 'poultry', 'gelatin', 'other_animal_derived'],
  jain: ['meat', 'poultry', 'fish', 'shellfish', 'eggs', 'honey', 'gelatin', 'other_animal_derived'],
};

export interface DietRuleOutcome {
  readonly status: DietCompatibilityStatus;
  readonly reason: string;
}

/**
 * Evaluates ONE canonical ingredient's classification entry against ONE
 * diet. Exported for direct, entry-level regression testing (in particular
 * the rennet and Jain-fungus rules below, for which the real 77/78-entry
 * seed library does not yet contain every state worth verifying — see
 * shared/rules/__tests__/dietaryClassification.test.ts). Ordinary callers
 * outside this module should still go through `evaluateIngredientForDiet`
 * below, which gates an unresolved/untrusted identity — calling this
 * function directly skips that gate entirely.
 */
export function evaluateEntryForDiet(dietId: RecipeDietId, entry: IngredientClassificationEntry): DietRuleOutcome {
  if (entry.originCategory === 'mixed_or_uncertain') {
    return {
      status: 'unknown',
      reason: `"${entry.canonicalIngredientId}" has an uncertain/composite origin this engine cannot resolve for ${DIET_LABELS[dietId]}`,
    };
  }

  if (DIET_INCOMPATIBLE_ORIGIN_CATEGORIES[dietId].includes(entry.originCategory)) {
    return {
      status: 'not_compatible',
      reason: `"${entry.canonicalIngredientId}" is ${entry.originCategory}-derived, which this engine treats as incompatible with ${DIET_LABELS[dietId]}`,
    };
  }

  // Rennet sourcing: only reachable here for a diet that allows dairy at
  // all (vegan already returned `not_compatible` above, since 'dairy' is
  // in its incompatible-origin list regardless of rennet).
  if (entry.originCategory === 'dairy' && entry.rennetSource !== undefined && entry.rennetSource !== 'confirmed_non_animal') {
    if (entry.rennetSource === 'confirmed_animal') {
      return {
        status: 'not_compatible',
        reason: `"${entry.canonicalIngredientId}" is set with confirmed animal-derived rennet, excluded under ${DIET_LABELS[dietId]}`,
      };
    }
    return {
      status: 'unknown',
      reason: `"${entry.canonicalIngredientId}"'s rennet sourcing is uncertain (neither confirmed animal nor confirmed non-animal), so ${DIET_LABELS[dietId]} compatibility cannot be confirmed`,
    };
  }

  if (dietId === 'jain' && entry.isRootVegetable) {
    return {
      status: 'not_compatible',
      reason: `"${entry.canonicalIngredientId}" is a root/underground vegetable, excluded under ${DIET_LABELS[dietId]}`,
    };
  }

  if (dietId === 'jain' && entry.isFungus) {
    return {
      status: 'not_compatible',
      reason: `"${entry.canonicalIngredientId}" is a fungus (e.g. a mushroom), excluded under ${DIET_LABELS[dietId]}`,
    };
  }

  return {
    status: 'compatible',
    reason: `"${entry.canonicalIngredientId}" is compatible with ${DIET_LABELS[dietId]} under this engine's rules`,
  };
}

interface IngredientDietOutcome extends DietRuleOutcome {
  readonly ingredientId: string;
}

function evaluateIngredientForDiet(dietId: RecipeDietId, ingredientId: string, candidateCanonicalIds: readonly string[], trusted: boolean): IngredientDietOutcome {
  if (candidateCanonicalIds.length === 0) {
    return { ingredientId, status: 'unknown', reason: 'ingredient identity could not be resolved to any known canonical ingredient' };
  }

  const outcomes = candidateCanonicalIds.map((id) => {
    const entry = getIngredientClassification(id);
    return entry === undefined
      ? { status: 'unknown' as const, reason: `"${id}" has no classification metadata` }
      : evaluateEntryForDiet(dietId, entry);
  });

  const notCompatible = outcomes.find((outcome) => outcome.status === 'not_compatible');
  if (notCompatible) {
    // A known-incompatible candidate always wins, even if identity resolution is uncertain about
    // WHICH candidate is correct — the hazard cannot be waved away just because we are unsure.
    return { ingredientId, ...notCompatible };
  }

  if (outcomes.some((outcome) => outcome.status === 'unknown')) {
    return { ingredientId, status: 'unknown', reason: 'at least one candidate ingredient is unresolved or has no classification metadata' };
  }

  // Every candidate says "compatible". Only usable as a favorable conclusion if the identity itself is trusted.
  if (!trusted) {
    return {
      ingredientId,
      status: 'unknown',
      reason: 'every candidate ingredient looks compatible, but the ingredient identity itself is not fully resolved — a favorable conclusion is not trusted',
    };
  }

  return { ingredientId, ...outcomes[0] };
}

function mergeIngredientOutcomes(outcomes: readonly IngredientDietOutcome[]): DietRuleOutcome {
  if (outcomes.length === 0) {
    return { status: 'unknown', reason: 'no ingredients to evaluate' };
  }
  const notCompatible = outcomes.find((outcome) => outcome.status === 'not_compatible');
  if (notCompatible) {
    return notCompatible;
  }
  const unknown = outcomes.find((outcome) => outcome.status === 'unknown');
  if (unknown) {
    return unknown;
  }
  return { status: 'compatible', reason: 'no incompatible or unresolved ingredients found among all ingredients evaluated' };
}

/**
 * Classifies a recipe's ingredients (whole groups — optional ingredients
 * are evaluated exactly like required ones, never treated as absent, per
 * docs/architecture.md §11.5) against every recipe-compatible diet. Never
 * mutates `ingredientGroups`.
 */
export function classifyDietaryCompatibility(ingredientGroups: readonly IngredientGroup[]): RecipeDietTag[] {
  const ingredients = ingredientGroups.flatMap((group) => group.ingredients);
  const resolutions = ingredients.map((ingredient) => ({
    ingredient,
    identity: resolveIngredientIdentity(ingredient),
  }));

  return RECIPE_DIET_IDS.map((dietId) => {
    const ingredientOutcomes = resolutions.map(({ ingredient, identity }) =>
      evaluateIngredientForDiet(dietId, ingredient.id, identity.candidateCanonicalIds, isIdentityTrustedForFavorableConclusions(identity)),
    );
    const merged = mergeIngredientOutcomes(ingredientOutcomes);
    const decisive = ingredientOutcomes.filter((outcome) => outcome.status === merged.status);

    const tag: RecipeDietTag = {
      dietId,
      status: merged.status,
      note: merged.reason,
      evidence: [
        {
          source: 'rule',
          ingredientRefs: decisive.map((outcome) => outcome.ingredientId),
          matchedTerms: [],
          note: merged.reason,
        },
      ],
      classificationVersion: CLASSIFICATION_RULES_VERSION,
    };
    return tag;
  });
}

/**
 * "Non-vegetarian identification" (Step 6 brief §5) — derived from the
 * `vegetarian` tag, never a separately stored value. Returns `undefined`
 * when the vegetarian tag itself is `unknown`: an unresolved recipe is
 * NEVER interpreted as non-vegetarian just because it isn't confirmed
 * vegetarian (docs/architecture.md §11.5 — "Support explicit
 * non-vegetarian filtering without interpreting unknown recipes as
 * non-vegetarian").
 */
export function isRecipeNonVegetarian(tags: readonly RecipeDietTag[]): boolean | undefined {
  const vegetarianTag = tags.find((tag) => tag.dietId === 'vegetarian');
  if (vegetarianTag === undefined || vegetarianTag.status === 'unknown') {
    return undefined;
  }
  return vegetarianTag.status === 'not_compatible';
}
