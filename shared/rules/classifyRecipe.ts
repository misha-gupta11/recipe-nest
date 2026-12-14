import type { IngredientGroup } from '../schemas/ingredient.ts';
import type { RecipeNutrition } from '../schemas/nutrition.ts';
import type { AllergenClassificationEntry, AllergenEvidence, RecipeAllergenClassification } from '../schemas/allergenClassification.ts';
import type { RecipeDietaryClassification } from '../schemas/dietaryClassification.ts';
import { classifyAllergens, mergeAllergenStatus } from './allergenClassification.ts';
import { classifyDietaryCompatibility } from './dietaryClassification.ts';
import { classifyFreeFromRestrictions } from './intoleranceClassification.ts';
import { classifyReligiousCompatibility } from './religiousClassification.ts';
import { classifyNutritionalPreferences } from './nutritionalClassification.ts';
import { buildClassificationInputFingerprint, type ClassificationInputFingerprint } from './classificationVersion.ts';

/**
 * Top-level orchestrator: runs every shared/rules/ classifier and combines
 * the results into the two existing recipe-level classification shapes
 * (`RecipeDietaryClassification`, `RecipeAllergenClassification`), plus a
 * provenance fingerprint for staleness detection
 * (shared/rules/classificationVersion.ts). This is the ONE function a
 * future recipe-editing/import/moderation step should call — it does not
 * implement persistence, moderation workflows or authorization itself
 * (explicitly out of scope for Phase 0 Step 6).
 */
export interface ClassifyRecipeInput {
  readonly ingredientGroups: readonly IngredientGroup[];
  readonly nutrition?: RecipeNutrition;
  /**
   * The recipe's PREVIOUSLY stored allergen classification, if any. When
   * given, a status backed by contributor- or moderator-sourced evidence
   * is never silently downgraded by this run — see
   * `mergeWithExistingAllergenClassification` below.
   */
  readonly existingAllergenClassification?: RecipeAllergenClassification;
}

export interface ClassifyRecipeResult {
  readonly dietaryClassification: RecipeDietaryClassification;
  readonly allergenClassification: RecipeAllergenClassification;
  readonly fingerprint: ClassificationInputFingerprint;
}

function hasHumanEvidence(evidence: readonly AllergenEvidence[]): boolean {
  return evidence.some((entry) => entry.source === 'contributor' || entry.source === 'moderator');
}

function mergeAllergenEntry(
  existing: AllergenClassificationEntry | undefined,
  fresh: AllergenClassificationEntry,
): AllergenClassificationEntry {
  if (existing === undefined || !hasHumanEvidence(existing.evidence)) {
    return fresh;
  }
  return {
    ...fresh,
    status: mergeAllergenStatus(existing.status, fresh.status),
    evidence: [...existing.evidence, ...fresh.evidence],
    crossContactRisk: existing.crossContactRisk ?? fresh.crossContactRisk,
  };
}

/**
 * Merges a freshly computed allergen classification against a previously
 * stored one, per docs/architecture.md §11.3/§11.5: "automatic
 * classification must not overwrite verified human evidence or silently
 * downgrade existing safety warnings." A status is protected ONLY when its
 * existing evidence includes a `contributor` or `moderator` source — a
 * purely `rule`/`ai`-sourced existing entry has nothing to protect and is
 * simply replaced by the fresh recompute. Protection means the MERGED
 * status is the STRICTER of the two (never lower than the existing
 * human-backed one), and both evidence sets are kept, never one discarded.
 * This also covers the reverse direction explicitly verified in Step 6's
 * verification pass: CONTRADICTORY human evidence that would LOWER a
 * status (e.g. a contributor marks an allergen `not_detected` while the
 * recipe's own ingredients still freshly recompute to `detected`) cannot
 * silently erase a known, ingredient-derived hazard either — the merge is
 * symmetric, always the stricter of the two, regardless of which side
 * (existing or fresh) happens to be stricter. A contributor who genuinely
 * believes a stricter EXISTING status is wrong still needs the
 * safety-override-request/moderator-approval workflow below, not a plain
 * recompute, to actually lower it.
 *
 * This function does NOT implement the full safety-override-request
 * workflow docs/architecture.md §11.3 describes for a contributor who
 * wants to LOWER a stricter status — that requires moderator approval and
 * persistence, both out of scope for this shared, backend-independent
 * layer. It only guarantees this layer never performs that downgrade
 * silently on its own.
 */
export function mergeWithExistingAllergenClassification(
  existing: RecipeAllergenClassification,
  fresh: RecipeAllergenClassification,
): RecipeAllergenClassification {
  const existingById = new Map(existing.statuses.map((entry) => [entry.allergenId, entry]));
  const freshById = new Map(fresh.statuses.map((entry) => [entry.allergenId, entry]));
  const allAllergenIds = new Set([...existingById.keys(), ...freshById.keys()]);

  const statuses = [...allAllergenIds].map((allergenId) => {
    const existingEntry = existingById.get(allergenId);
    const freshEntry = freshById.get(allergenId) ?? { allergenId, status: 'not_detected' as const, evidence: [] };
    return mergeAllergenEntry(existingEntry, freshEntry);
  });

  const celiacProtected = hasHumanEvidence(existing.celiacEvidence);
  const celiacStatus = celiacProtected && existing.celiacStatus !== undefined
    ? mergeAllergenStatus(existing.celiacStatus, fresh.celiacStatus ?? 'not_detected')
    : fresh.celiacStatus;
  const celiacEvidence = celiacProtected ? [...existing.celiacEvidence, ...fresh.celiacEvidence] : fresh.celiacEvidence;

  return { statuses, celiacStatus, celiacEvidence, rulesVersion: fresh.rulesVersion };
}

export function classifyRecipe(input: ClassifyRecipeInput): ClassifyRecipeResult {
  const freshAllergenClassification = classifyAllergens(input.ingredientGroups);
  const allergenClassification = input.existingAllergenClassification
    ? mergeWithExistingAllergenClassification(input.existingAllergenClassification, freshAllergenClassification)
    : freshAllergenClassification;

  const dietaryClassification: RecipeDietaryClassification = {
    lifestyleCompatibility: classifyDietaryCompatibility(input.ingredientGroups),
    nutritionalTags: classifyNutritionalPreferences(input.nutrition),
    freeFrom: classifyFreeFromRestrictions(allergenClassification),
    religiousCompatibility: classifyReligiousCompatibility(input.ingredientGroups),
  };

  return {
    dietaryClassification,
    allergenClassification,
    fingerprint: buildClassificationInputFingerprint(input.ingredientGroups),
  };
}
