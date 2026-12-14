import type { IngredientGroup } from '../schemas/ingredient.ts';
import type { ReligiousStatus, RecipeReligiousTag } from '../schemas/dietaryClassification.ts';
import { RELIGIOUS_DIET_IDS, type ReligiousDietId } from '../taxonomy/religiousDiet.ts';
import type { IngredientClassificationEntry } from './ingredientClassificationEntry.ts';
import { getIngredientClassification } from './ingredientClassificationData.ts';
import { resolveIngredientIdentity } from './ingredientIdentityResolution.ts';
import { CLASSIFICATION_RULES_VERSION } from './classificationVersion.ts';

/**
 * Conservative, ingredient-identity-only indicators for halal and kosher
 * compatibility, per docs/architecture.md §11.1/§11.5. NEVER a
 * certification — `no_conflict_detected` means only "no conflict was found
 * from ingredient identity alone," exactly as
 * shared/schemas/dietaryClassification.ts's own doc comment requires
 * ("Never 'certified'"). This module cannot and does not evaluate
 * slaughter method, cross-contact, shared equipment, or any certification
 * process.
 *
 * Three-value mapping used throughout this module, chosen to fit the
 * EXISTING `ReligiousStatusSchema` enum exactly (no schema change needed):
 *   - known incompatible combination           → `conflict_detected`
 *   - cannot be confirmed from identity alone  → `unknown`
 *   - no known conflict from identity alone    → `no_conflict_detected`
 */

interface ReligiousSignal {
  readonly halal: ReligiousStatus;
  readonly kosher: ReligiousStatus;
  readonly reason: string;
}

/**
 * Per-ingredient religious signal, derived from classification metadata —
 * never hardcoded per canonical id, so it stays correct as the ingredient
 * library grows. Rules (see docs/architecture.md §11.5 for the sourcing of
 * each):
 *  - Meat, poultry or gelatin origin: slaughter/sourcing cannot be
 *    confirmed from identity alone → `unknown` for BOTH.
 *  - Shellfish/mollusk allergen evidence: kosher forbids all shellfish
 *    unconditionally (`conflict_detected`); halal permissibility of
 *    non-fish seafood varies by school of thought (`unknown`).
 *  - Fish origin: halal — no slaughter requirement, broadly accepted
 *    (`no_conflict_detected`). Kosher requires fins AND scales; only
 *    `hasFinsAndScales: true` earns `no_conflict_detected`, otherwise
 *    `unknown` (never assumed).
 *  - Honey origin: a documented, long-standing exception in both
 *    traditions → `no_conflict_detected` for both.
 *  - `containsAlcoholRisk`: halal scholarly opinion on alcohol content
 *    varies → `unknown`. Kosher's alcohol-related concerns are specific to
 *    wine/grape-derived products and production certification, not plain
 *    ethanol content, so this alone does not move kosher off
 *    `no_conflict_detected`.
 *  - Everything else (plant, dairy, eggs with no special flag):
 *    `no_conflict_detected` for both, as an ingredient-identity-only
 *    signal — never a certification.
 */
function evaluateEntryForReligion(entry: IngredientClassificationEntry): ReligiousSignal {
  if (entry.originCategory === 'meat' || entry.originCategory === 'poultry' || entry.originCategory === 'gelatin') {
    return {
      halal: 'unknown',
      kosher: 'unknown',
      reason: `"${entry.canonicalIngredientId}" is ${entry.originCategory}-derived — slaughter method and sourcing cannot be confirmed from ingredient identity alone`,
    };
  }

  const isShellfishLike = (entry.allergenEvidence ?? []).some(
    (evidence) => evidence.allergenId === 'crustacean_shellfish' || evidence.allergenId === 'mollusks',
  );
  if (isShellfishLike) {
    return {
      halal: 'unknown',
      kosher: 'conflict_detected',
      reason: `"${entry.canonicalIngredientId}" is shellfish — unconditionally non-kosher; halal permissibility of non-fish seafood varies by school of thought`,
    };
  }

  if (entry.originCategory === 'fish') {
    return {
      halal: 'no_conflict_detected',
      kosher: entry.hasFinsAndScales === true ? 'no_conflict_detected' : 'unknown',
      reason:
        entry.hasFinsAndScales === true
          ? `"${entry.canonicalIngredientId}" is a known fins-and-scales fish — no conflict from identity alone for either tradition`
          : `"${entry.canonicalIngredientId}" is fish, generally accepted for halal, but this entry does not confirm the fins-and-scales criterion kosher requires`,
    };
  }

  if (entry.originCategory === 'honey') {
    return {
      halal: 'no_conflict_detected',
      kosher: 'no_conflict_detected',
      reason: `"${entry.canonicalIngredientId}" is honey — a documented, long-standing exception in both traditions despite its animal (insect) origin`,
    };
  }

  if (entry.containsAlcoholRisk) {
    return {
      halal: 'unknown',
      kosher: 'no_conflict_detected',
      reason: `"${entry.canonicalIngredientId}" commonly contains alcohol — halal opinion on alcohol content varies by school of thought; kosher's alcohol-related concerns are specific to wine/grape products and are not raised by ethanol content alone`,
    };
  }

  return {
    halal: 'no_conflict_detected',
    kosher: 'no_conflict_detected',
    reason: `"${entry.canonicalIngredientId}" has no identity-level signal this engine associates with either tradition`,
  };
}

const RELIGIOUS_STATUS_RANK: Record<ReligiousStatus, number> = {
  conflict_detected: 2,
  unknown: 1,
  no_conflict_detected: 0,
};

function mergeReligiousStatus(a: ReligiousStatus, b: ReligiousStatus): ReligiousStatus {
  return RELIGIOUS_STATUS_RANK[a] >= RELIGIOUS_STATUS_RANK[b] ? a : b;
}

interface ReligionAccumulator {
  status: ReligiousStatus;
  readonly ingredientRefs: Set<string>;
  reasons: Set<string>;
}

/**
 * Classifies a recipe's ingredients for halal and kosher compatibility.
 * Optional ingredients are evaluated exactly like required ones. Any fully
 * unresolved ingredient (no canonical identity at all) forces both
 * religions to at least `unknown` — an invisible ingredient can never let
 * this engine report a clean `no_conflict_detected`. Never mutates
 * `ingredientGroups`.
 */
export function classifyReligiousCompatibility(ingredientGroups: readonly IngredientGroup[]): RecipeReligiousTag[] {
  const ingredients = ingredientGroups.flatMap((group) => group.ingredients);

  // Step 6 verification-pass correction: an empty/incomplete recipe (no
  // ingredients at all) previously fell through to this function's
  // `no_conflict_detected` SEED value without ever being updated by the
  // loop below — a falsely favorable result for a draft that simply has
  // not had its ingredients entered yet, not one actually confirmed free
  // of conflict. Report `unknown` explicitly instead; see the matching
  // correction in classifyAllergens below and
  // shared/rules/__tests__/religiousClassification.test.ts.
  if (ingredients.length === 0) {
    return RELIGIOUS_DIET_IDS.map((religionId) => ({
      religionId,
      status: 'unknown',
      note: 'No ingredients have been entered for this recipe yet, so no religious-compatibility conclusion can be drawn.',
      evidence: [{ source: 'rule', ingredientRefs: [], matchedTerms: [], note: 'Recipe has no ingredients to evaluate.' }],
      classificationVersion: CLASSIFICATION_RULES_VERSION,
    }));
  }

  const accumulators: Record<ReligiousDietId, ReligionAccumulator> = {
    halal: { status: 'no_conflict_detected', ingredientRefs: new Set(), reasons: new Set() },
    kosher: { status: 'no_conflict_detected', ingredientRefs: new Set(), reasons: new Set() },
  };

  for (const ingredient of ingredients) {
    const identity = resolveIngredientIdentity(ingredient);

    if (identity.candidateCanonicalIds.length === 0) {
      for (const religionId of RELIGIOUS_DIET_IDS) {
        const accumulator = accumulators[religionId];
        accumulator.status = mergeReligiousStatus(accumulator.status, 'unknown');
        accumulator.ingredientRefs.add(ingredient.id);
        accumulator.reasons.add(`"${ingredient.food}" could not be resolved to a known canonical ingredient`);
      }
      continue;
    }

    const trusted = identity.status === 'consistent';

    for (const canonicalId of identity.candidateCanonicalIds) {
      const entry = getIngredientClassification(canonicalId);
      if (entry === undefined) {
        for (const religionId of RELIGIOUS_DIET_IDS) {
          const accumulator = accumulators[religionId];
          accumulator.status = mergeReligiousStatus(accumulator.status, 'unknown');
          accumulator.ingredientRefs.add(ingredient.id);
          accumulator.reasons.add(`"${canonicalId}" has no classification metadata`);
        }
        continue;
      }

      const signal = evaluateEntryForReligion(entry);
      for (const religionId of RELIGIOUS_DIET_IDS) {
        const accumulator = accumulators[religionId];
        // An untrusted identity (conflict/ambiguous/unverifiable) can only ever raise caution,
        // never lower it below `unknown` just because one candidate looks clean.
        const effectiveStatus = trusted ? signal[religionId] : mergeReligiousStatus(signal[religionId], 'unknown');
        accumulator.status = mergeReligiousStatus(accumulator.status, effectiveStatus);
        if (effectiveStatus !== 'no_conflict_detected') {
          accumulator.ingredientRefs.add(ingredient.id);
          accumulator.reasons.add(signal.reason);
        }
      }
    }
  }

  return RELIGIOUS_DIET_IDS.map((religionId) => {
    const accumulator = accumulators[religionId];
    const tag: RecipeReligiousTag = {
      religionId,
      status: accumulator.status,
      note:
        accumulator.reasons.size > 0
          ? [...accumulator.reasons].join('; ')
          : 'No conflict found from ingredient identity alone — this is NOT a certification.',
      evidence: [
        {
          source: 'rule',
          ingredientRefs: [...accumulator.ingredientRefs],
          matchedTerms: [],
          note: accumulator.reasons.size > 0 ? [...accumulator.reasons].join('; ') : undefined,
        },
      ],
      classificationVersion: CLASSIFICATION_RULES_VERSION,
    };
    return tag;
  });
}
