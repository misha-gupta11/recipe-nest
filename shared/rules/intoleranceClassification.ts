import type { RecipeAllergenClassification } from '../schemas/allergenClassification.ts';
import type { AllergenStatus } from '../schemas/allergenClassification.ts';
import type { DietCompatibilityStatus, RecipeFreeFromTag } from '../schemas/dietaryClassification.ts';
import { INGREDIENT_RESTRICTION_IDS, type IngredientRestrictionId } from '../taxonomy/ingredientRestriction.ts';
import { CLASSIFICATION_RULES_VERSION } from './classificationVersion.ts';

/**
 * "Free-from" ingredient-restriction evaluation, per
 * docs/architecture.md §11.1: these labels are DERIVED from allergen/
 * hazard statuses, never stored or computed independently. This module is
 * that derivation — it takes an already-computed
 * `RecipeAllergenClassification` (shared/rules/allergenClassification.ts)
 * and maps it onto `shared/taxonomy/ingredientRestriction.ts`'s six ids.
 *
 * IMPORTANT DISTINCTIONS this module deliberately preserves rather than
 * collapsing into one signal (Step 6 brief §7):
 *  - Milk ALLERGY (an immune response, tracked as the `milk` allergen) is a
 *    DIFFERENT medical concept from lactose INTOLERANCE (a digestive
 *    enzyme deficiency, `lactose_intolerance` in
 *    shared/taxonomy/intolerance.ts), and this engine never conflates the
 *    two. **Step 6 verification-pass correction:** `lactose_free`
 *    previously mirrored `dairy_free` one-to-one — reading "milk allergen
 *    detected" as "not lactose-free" — but milk-allergen presence does
 *    NOT, by itself, establish lactose presence or quantity (a genuinely
 *    lactose-free milk product still contains milk protein and is still
 *    correctly `milk`-allergen `detected`; conversely, this engine has no
 *    data distinguishing a high-lactose product from a low-lactose one
 *    like aged cheese or clarified butter). This engine has NO
 *    ingredient-level lactose-CONTENT data at all, so `lactose_free` now
 *    reports `unknown` whenever a milk-origin ingredient is present
 *    (`possible`, `detected` or itself `unknown`) — never `not_compatible`
 *    (that would invent a lactose judgment this engine cannot support) and
 *    never `compatible` (that would ignore the dairy source entirely). It
 *    is `compatible` ONLY when no milk-allergen evidence exists at all. See
 *    `classifyFreeFromRestrictions` below and
 *    shared/rules/__tests__/intoleranceClassification.test.ts.
 *    `dairy_free` and `lactose_free` are consequently NEVER interchangeable
 *    labels in this engine, and the existing milk-allergen status itself
 *    (read via `getMilkAllergyStatus`, or `RecipeAllergenClassification`
 *    directly) is completely unaffected by this correction.
 *  - Wheat ALLERGY (the `wheat` allergen) is different from celiac disease
 *    and from non-celiac gluten sensitivity (`gluten_free` here derives
 *    from `celiacStatus`, which already folds in the oats cross-contact
 *    signal — see allergenClassification.ts — making it intentionally
 *    BROADER than the bare `wheat` allergen status, though still limited to
 *    the gluten sources (wheat, and oats cross-contact) this engine's seed
 *    ingredient library actually models — see the celiac documentation in
 *    allergenClassification.ts for the barley/rye/malt limitation).
 *  - Neither intolerance is evaluated for an individual's tolerance
 *    THRESHOLD (a trace amount vs. a full serving) — this engine only ever
 *    reports presence/absence/uncertainty of the restricted ingredient
 *    category, never a quantity-based judgment.
 *
 * The six remaining taxonomy intolerances/sensitivities
 * (fructose, histamine, sulfite, FODMAP, caffeine, salicylate —
 * shared/taxonomy/intolerance.ts) have NO reliable ingredient-level
 * evidence in this engine at all (no per-ingredient data was built for
 * them in Step 6) — `getUnmodeledIntoleranceResult` below returns an
 * explicit "not evaluated" result for any of them, rather than guessing.
 *
 * **None of these labels are a medical safety guarantee.** Every status
 * here is an ingredient-identity-only inference, never a verified claim
 * about a specific product's manufacturing, cross-contact handling or
 * actual nutrient content — a `compatible` free-from result must never be
 * presented to or relied on by a caller as clearance for someone with a
 * diagnosed allergy, celiac disease or intolerance.
 */

function deriveFromAllergenStatus(status: AllergenStatus | undefined): DietCompatibilityStatus {
  if (status === undefined || status === 'unknown') {
    return 'unknown';
  }
  if (status === 'detected' || status === 'possible') {
    return 'not_compatible';
  }
  return 'compatible';
}

function findAllergenStatus(classification: RecipeAllergenClassification, allergenId: string): AllergenStatus | undefined {
  return classification.statuses.find((entry) => entry.allergenId === allergenId)?.status;
}

function findAllergenEvidenceRefs(classification: RecipeAllergenClassification, allergenId: string): readonly string[] {
  return classification.statuses.find((entry) => entry.allergenId === allergenId)?.evidence.flatMap((e) => e.ingredientRefs) ?? [];
}

/** The `wheat` ALLERGEN status alone — distinct from `getGlutenRestrictionStatus` below, which is broader (folds in celiac/oats cross-contact). */
export function getWheatAllergyStatus(classification: RecipeAllergenClassification): AllergenStatus | undefined {
  return findAllergenStatus(classification, 'wheat');
}

/** The `milk` ALLERGEN status alone — distinct from the `lactose_free` free-from tag below, which this engine currently derives from the same signal only as a documented over-approximation (see file header). */
export function getMilkAllergyStatus(classification: RecipeAllergenClassification): AllergenStatus | undefined {
  return findAllergenStatus(classification, 'milk');
}

/** Broader than wheat allergy: reads `celiacStatus`, which already includes the oats/gluten cross-contact signal. */
function getGlutenRestrictionStatus(classification: RecipeAllergenClassification): AllergenStatus | undefined {
  return classification.celiacStatus;
}

interface DerivationRule {
  readonly restrictionId: IngredientRestrictionId;
  readonly evaluate: (classification: RecipeAllergenClassification) => { status: DietCompatibilityStatus; note: string; ingredientRefs: readonly string[] };
}

const DERIVATION_RULES: readonly DerivationRule[] = [
  {
    restrictionId: 'gluten_free',
    evaluate: (classification) => {
      const glutenStatus = getGlutenRestrictionStatus(classification);
      return {
        status: deriveFromAllergenStatus(glutenStatus),
        note: 'Derived from celiacStatus (wheat allergen plus the documented oats cross-contact signal), per docs/architecture.md §11.1.',
        ingredientRefs: findAllergenEvidenceRefs(classification, 'wheat'),
      };
    },
  },
  {
    restrictionId: 'dairy_free',
    evaluate: (classification) => ({
      status: deriveFromAllergenStatus(getMilkAllergyStatus(classification)),
      note: 'Derived from the milk allergen status.',
      ingredientRefs: findAllergenEvidenceRefs(classification, 'milk'),
    }),
  },
  {
    restrictionId: 'lactose_free',
    evaluate: (classification) => {
      const milkStatus = getMilkAllergyStatus(classification);
      const ingredientRefs = findAllergenEvidenceRefs(classification, 'milk');
      if (milkStatus === undefined || milkStatus === 'not_detected') {
        return {
          status: 'compatible',
          note: 'No milk-allergen evidence found, so there is no known dairy source of lactose in this recipe.',
          ingredientRefs,
        };
      }
      // milkStatus is 'detected', 'possible' or itself 'unknown'. A
      // milk-allergen signal does NOT, by itself, establish lactose
      // presence or quantity (Step 6 verification-pass correction — see
      // file header): this engine has no per-ingredient lactose-content
      // data, so it reports `unknown` here rather than inventing a
      // lactose-specific judgment in either direction. This is
      // DELIBERATELY NEVER `not_compatible` — that would assert a lactose
      // conclusion this engine cannot support — and never `compatible`,
      // since a dairy source is in fact present.
      return {
        status: 'unknown',
        note: 'A milk-allergen-tagged ingredient is present, but milk-allergen status alone does not establish lactose presence or quantity — this engine has no per-ingredient lactose-content data, so lactose-free compatibility requires separate verification.',
        ingredientRefs,
      };
    },
  },
  {
    restrictionId: 'egg_free',
    evaluate: (classification) => ({
      status: deriveFromAllergenStatus(findAllergenStatus(classification, 'eggs')),
      note: 'Derived from the eggs allergen status.',
      ingredientRefs: findAllergenEvidenceRefs(classification, 'eggs'),
    }),
  },
  {
    restrictionId: 'nut_free',
    evaluate: (classification) => {
      const peanutStatus = findAllergenStatus(classification, 'peanuts');
      const treeNutStatus = findAllergenStatus(classification, 'tree_nuts');
      const peanutDerived = deriveFromAllergenStatus(peanutStatus);
      const treeNutDerived = deriveFromAllergenStatus(treeNutStatus);
      const status: DietCompatibilityStatus =
        peanutDerived === 'not_compatible' || treeNutDerived === 'not_compatible'
          ? 'not_compatible'
          : peanutDerived === 'unknown' || treeNutDerived === 'unknown'
            ? 'unknown'
            : 'compatible';
      return {
        status,
        note: 'Derived from BOTH the peanuts and tree_nuts allergen statuses, combined per the common colloquial "nut-free" usage — peanuts are botanically a legume, not a tree nut, but this engine treats either as disqualifying for this label.',
        ingredientRefs: [...findAllergenEvidenceRefs(classification, 'peanuts'), ...findAllergenEvidenceRefs(classification, 'tree_nuts')],
      };
    },
  },
  {
    restrictionId: 'soy_free',
    evaluate: (classification) => ({
      status: deriveFromAllergenStatus(findAllergenStatus(classification, 'soy')),
      note: 'Derived from the soy allergen status.',
      ingredientRefs: findAllergenEvidenceRefs(classification, 'soy'),
    }),
  },
];

export function classifyFreeFromRestrictions(classification: RecipeAllergenClassification): RecipeFreeFromTag[] {
  return DERIVATION_RULES.map(({ restrictionId, evaluate }) => {
    const { status, note, ingredientRefs } = evaluate(classification);
    const tag: RecipeFreeFromTag = {
      restrictionId,
      status,
      note,
      evidence: [{ source: 'rule', ingredientRefs: [...new Set(ingredientRefs)], matchedTerms: [], note }],
      classificationVersion: CLASSIFICATION_RULES_VERSION,
    };
    return tag;
  });
}

/** The six intolerances/sensitivities this engine has no reliable per-ingredient evidence for (see file header) — always "unknown," by taxonomy id. */
export const UNMODELED_INTOLERANCE_IDS = [
  'fructose_intolerance',
  'histamine_intolerance',
  'sulfite_sensitivity',
  'fodmap_sensitivity',
  'caffeine_sensitivity',
  'salicylate_sensitivity',
] as const;

export interface UnmodeledIntoleranceResult {
  readonly status: 'unknown';
  readonly note: string;
}

/** Explicit "not evaluated" result for an intolerance this engine does not model at the ingredient level — never a guess. */
export function getUnmodeledIntoleranceResult(): UnmodeledIntoleranceResult {
  return {
    status: 'unknown',
    note: 'Not evaluated: this engine has no reliable per-ingredient evidence for this intolerance (Phase 0 Step 6 limitation, see docs/architecture.md §11.5).',
  };
}

// Re-exported so callers never need to import both this module and the taxonomy to check the id list.
export { INGREDIENT_RESTRICTION_IDS };
