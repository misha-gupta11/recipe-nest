import type { IngredientGroup } from '../schemas/ingredient.ts';
import type { AllergenClassificationEntry, AllergenEvidence, AllergenStatus, RecipeAllergenClassification } from '../schemas/allergenClassification.ts';
import { MAJOR_ALLERGEN_IDS, ADDITIONAL_ALLERGEN_IDS, ALLERGEN_STATUS_PRECEDENCE, type AllergenId } from '../taxonomy/allergen.ts';
import { getIngredientClassification } from './ingredientClassificationData.ts';
import { resolveIngredientIdentity } from './ingredientIdentityResolution.ts';
import { CLASSIFICATION_RULES_VERSION } from './classificationVersion.ts';

/**
 * Ingredient-level and recipe-level allergen classification, per
 * docs/architecture.md §11.2/§11.3/§11.5. Always classifies the 9 major
 * (shared/taxonomy/allergen.ts `MAJOR_ALLERGEN_IDS`) plus all additional
 * (`ADDITIONAL_ALLERGEN_IDS`) top-level allergens on every run — those are
 * the taxonomy's fixed, known set, so an absence of evidence for one of
 * them, across FULLY RESOLVED ingredients, is meaningful enough to report
 * as `not_detected` (never as a safety guarantee — see
 * shared/schemas/allergenClassification.ts's own wording constraint).
 *
 * Allergen SUBTYPES (individual tree nuts, fish, shellfish, mollusks) are
 * deliberately NOT auto-populated from parent presence — an entry is only
 * ever produced for a subtype that has its own direct/possible evidence,
 * per the Step 6 brief: "Do not infer every allergen subtype merely
 * because a parent category is present." A subtype with no entry is
 * "not yet classified," not "not_detected" — same absence rule as every
 * other allergen.
 */

const ALWAYS_CLASSIFIED_ALLERGEN_IDS: readonly AllergenId[] = [...MAJOR_ALLERGEN_IDS, ...ADDITIONAL_ALLERGEN_IDS];

const STATUS_RANK: Record<AllergenStatus, number> = Object.fromEntries(
  ALLERGEN_STATUS_PRECEDENCE.map((status, index) => [status, ALLERGEN_STATUS_PRECEDENCE.length - index]),
) as Record<AllergenStatus, number>;

/** Merges two allergen statuses using the documented precedence `detected > possible > unknown > not_detected` — the stricter one always wins. */
export function mergeAllergenStatus(a: AllergenStatus, b: AllergenStatus): AllergenStatus {
  return STATUS_RANK[a] >= STATUS_RANK[b] ? a : b;
}

interface PerAllergenAccumulator {
  status: AllergenStatus;
  readonly ingredientRefs: Set<string>;
  readonly matchedTerms: Set<string>;
}

function ensureAccumulator(map: Map<AllergenId, PerAllergenAccumulator>, allergenId: AllergenId): PerAllergenAccumulator {
  let accumulator = map.get(allergenId);
  if (accumulator === undefined) {
    accumulator = { status: 'not_detected', ingredientRefs: new Set(), matchedTerms: new Set() };
    map.set(allergenId, accumulator);
  }
  return accumulator;
}

function applySignal(
  map: Map<AllergenId, PerAllergenAccumulator>,
  allergenId: AllergenId,
  status: AllergenStatus,
  ingredientId: string,
  matchedTerm: string,
): void {
  const accumulator = ensureAccumulator(map, allergenId);
  accumulator.status = mergeAllergenStatus(accumulator.status, status);
  accumulator.ingredientRefs.add(ingredientId);
  accumulator.matchedTerms.add(matchedTerm);
}

/**
 * Classifies every ingredient's allergen evidence (whole groups — optional
 * ingredients are evaluated exactly like required ones, never treated as
 * absent) and merges it into one `RecipeAllergenClassification`-shaped
 * result. Never mutates `ingredientGroups`.
 */
export function classifyAllergens(ingredientGroups: readonly IngredientGroup[]): RecipeAllergenClassification {
  const ingredients = ingredientGroups.flatMap((group) => group.ingredients);
  const accumulators = new Map<AllergenId, PerAllergenAccumulator>();
  let hasFullyUnresolvedIngredient = false;
  // Step 6 verification-pass correction: an empty/incomplete recipe draft
  // (no ingredients at all) must never settle at `not_detected` by mere
  // default — that reads as "evaluated, nothing found" when really nothing
  // was evaluated at all. Tracked separately from
  // `hasFullyUnresolvedIngredient` because the two deserve different
  // explanatory notes ("no ingredients yet" vs. "an ingredient could not be
  // resolved"). See shared/rules/__tests__/allergenClassification.test.ts.
  const isEmptyRecipe = ingredients.length === 0;
  const oatsIngredientRefs = new Set<string>();

  for (const ingredient of ingredients) {
    const identity = resolveIngredientIdentity(ingredient);

    if (identity.candidateCanonicalIds.length === 0) {
      hasFullyUnresolvedIngredient = true;
      continue;
    }

    // "consistent" → the single candidate's DIRECT evidence counts as detected.
    // Any other status (conflict/ambiguous/unverifiable) → every candidate's
    // evidence (direct or possible alike) is downgraded to a possible
    // signal only — never silently trusted into a "detected" conclusion.
    const trusted = identity.status === 'consistent';

    for (const canonicalId of identity.candidateCanonicalIds) {
      const entry = getIngredientClassification(canonicalId);
      if (entry === undefined) {
        hasFullyUnresolvedIngredient = true;
        continue;
      }
      if (canonicalId === 'oats') {
        oatsIngredientRefs.add(ingredient.id);
      }
      for (const evidence of entry.allergenEvidence ?? []) {
        const status: AllergenStatus = trusted && evidence.certainty === 'direct' ? 'detected' : 'possible';
        applySignal(accumulators, evidence.allergenId, status, ingredient.id, entry.canonicalIngredientId);
      }
    }
  }

  const statuses: AllergenClassificationEntry[] = ALWAYS_CLASSIFIED_ALLERGEN_IDS.map((allergenId) => {
    const accumulator = accumulators.get(allergenId);
    let status: AllergenStatus = accumulator?.status ?? 'not_detected';

    // An unresolved ingredient anywhere in the recipe means "cannot rule
    // this allergen out" — it can never let an allergen settle at
    // `not_detected` just because no OTHER ingredient happened to match it.
    // An EMPTY recipe gets the same treatment, for the opposite reason:
    // there is nothing to evaluate yet, so there is nothing to confirm
    // clean either.
    if ((hasFullyUnresolvedIngredient || isEmptyRecipe) && status === 'not_detected') {
      status = 'unknown';
    }

    const evidence: AllergenEvidence[] = [];
    if (accumulator && accumulator.ingredientRefs.size > 0) {
      evidence.push({
        source: 'rule',
        ingredientRefs: [...accumulator.ingredientRefs],
        matchedTerms: [...accumulator.matchedTerms],
      });
    }
    if (hasFullyUnresolvedIngredient && status === 'unknown' && evidence.length === 0) {
      evidence.push({
        source: 'rule',
        ingredientRefs: [],
        matchedTerms: [],
        note: 'at least one ingredient in this recipe could not be resolved to a known canonical ingredient, so this allergen cannot be ruled out',
      });
    }
    if (isEmptyRecipe && status === 'unknown' && evidence.length === 0) {
      evidence.push({
        source: 'rule',
        ingredientRefs: [],
        matchedTerms: [],
        note: 'no ingredients have been entered for this recipe yet, so this allergen cannot be ruled out',
      });
    }

    // Subtype entries for a non-subtype top-level allergen are untouched here (handled below).
    return {
      allergenId,
      status,
      evidence,
    };
  });

  // Subtypes: only ever produced when a subtype itself has evidence —
  // never auto-populated from its parent's presence.
  for (const [allergenId, accumulator] of accumulators) {
    if (ALWAYS_CLASSIFIED_ALLERGEN_IDS.includes(allergenId)) {
      continue;
    }
    statuses.push({
      allergenId,
      status: accumulator.status,
      evidence: [{ source: 'rule', ingredientRefs: [...accumulator.ingredientRefs], matchedTerms: [...accumulator.matchedTerms] }],
    });
  }

  // Add cross-contact risk to the wheat entry when oats are present, per the
  // well-documented real-world gluten/oats cross-contact risk — this is
  // reported as cross-contact, never merged into a "detected" wheat status,
  // since oats themselves never carry wheat allergenEvidence.
  if (oatsIngredientRefs.size > 0) {
    const wheatEntry = statuses.find((entry) => entry.allergenId === 'wheat');
    if (wheatEntry) {
      wheatEntry.crossContactRisk = {
        status: 'possible',
        note: 'Oats are present. Oats are naturally gluten-free, but are commonly grown/processed alongside wheat — a well-documented cross-contact risk, not evidence of wheat IN the oats themselves.',
      };
    }
  }

  // Celiac status mirrors the wheat ALLERGEN status, raised to at least
  // "possible" when oats are present (the same cross-contact fact above
  // also applies to celiac disease). This is a DOCUMENTED, KNOWN
  // LIMITATION, not an oversight: celiac disease is also triggered by
  // barley, rye and malt, none of which the current seed ingredient
  // library models (no canonical entry for any of them exists yet). Mirror
  // wheat is therefore NECESSARY but not SUFFICIENT for real-world celiac
  // safety — see docs/architecture.md §11.5. Critically, this is never a
  // silent gap: a recipe that names "barley," "rye" or "malt" as free text
  // has no matching canonical ingredient, so `resolveIngredientIdentity`
  // returns `unresolved` for it, which sets `hasFullyUnresolvedIngredient`
  // below and forces `celiacStatus` to at least `unknown` — never a false
  // `not_detected` merely because wheat itself is absent. Wheat ALLERGEN
  // status and gluten-related-restriction status remain independently
  // readable: `getWheatAllergyStatus` (intoleranceClassification.ts) reads
  // the bare `wheat` allergen entry directly, never this celiac mirror.
  const wheatStatus = accumulators.get('wheat')?.status ?? 'not_detected';
  let celiacStatus: AllergenStatus =
    (hasFullyUnresolvedIngredient || isEmptyRecipe) && wheatStatus === 'not_detected' ? 'unknown' : wheatStatus;
  if (oatsIngredientRefs.size > 0) {
    celiacStatus = mergeAllergenStatus(celiacStatus, 'possible');
  }
  const celiacEvidence: AllergenEvidence[] = [];
  const wheatAccumulator = accumulators.get('wheat');
  if (wheatAccumulator && wheatAccumulator.ingredientRefs.size > 0) {
    celiacEvidence.push({ source: 'rule', ingredientRefs: [...wheatAccumulator.ingredientRefs], matchedTerms: [...wheatAccumulator.matchedTerms] });
  }
  if (oatsIngredientRefs.size > 0) {
    celiacEvidence.push({
      source: 'rule',
      ingredientRefs: [...oatsIngredientRefs],
      matchedTerms: ['oats'],
      note: 'Celiac disease always warrants a cross-contact warning for oats, per docs/architecture.md §11.3.',
    });
  }

  return {
    statuses,
    celiacStatus,
    celiacEvidence,
    rulesVersion: CLASSIFICATION_RULES_VERSION,
  };
}
