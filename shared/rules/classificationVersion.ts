/**
 * Classification rule versioning and staleness detection, per
 * docs/architecture.md §11.3 ("Re-validation: classifications record
 * `rules_version`. Lexicon changes trigger re-classification") and §11.5.
 *
 * Bump `CLASSIFICATION_RULES_VERSION` whenever the RULES change in a way
 * that could change a result for existing content: a new/changed ingredient
 * classification entry, a new/changed dietary/allergen/religious rule, or a
 * taxonomy change this engine depends on. Do NOT bump it for a change that
 * cannot affect any existing result (e.g. adding a brand-new, previously
 * unlisted canonical ingredient with no prior entry to compare against).
 *
 * Bumped 1 → 2 for the Step 6 verification pass: the rennet-sourcing rule,
 * the Jain fungus exclusion, the lactose_free/dairy_free decoupling, and
 * the empty-recipe-draft correction (no longer defaulting to a favorable
 * status) can all change a result for previously classified content —
 * exactly the "lexicon/rules changed, trigger re-classification" case this
 * version exists to signal (docs/architecture.md §11.3/§11.5).
 */
export const CLASSIFICATION_RULES_VERSION = 2 as const;
export type ClassificationRulesVersion = typeof CLASSIFICATION_RULES_VERSION;

/**
 * A minimal fingerprint of the INPUT this engine classified, used to detect
 * when a stored classification result has gone stale relative to a recipe's
 * current ingredients — without storing or re-sending the ingredients
 * themselves. Two recipes with the same ingredient ids, canonical ids, food
 * text and units produce the same fingerprint; changing any of those
 * changes it.
 *
 * **Scope and limitations, read before relying on this for anything beyond
 * input-change detection (Step 6 verification pass, docs/architecture.md
 * §11.5):**
 *  - This is deliberately NOT a cryptographic hash — collision resistance
 *    against a deliberately adversarial input is not a design goal.
 *    `computeIngredientFingerprint` below DOES, however, build the
 *    fingerprint via `JSON.stringify` specifically so that two genuinely
 *    DIFFERENT ingredient structures can never collide into the identical
 *    fingerprint STRING by accident — an earlier, delimiter-joined version
 *    of this function could collide (e.g. one ingredient with
 *    `food: "a:b"` vs. two differently-split fields produced the exact
 *    same joined string), which was a genuine defect: a contributor's free
 *    text `food`/`preparationNote` is unconstrained and can contain any
 *    character, including whatever delimiter a naive implementation might
 *    use internally. `JSON.stringify` escapes embedded characters per
 *    field, so this fingerprint only ever matches another ingredient
 *    structure that is actually identical. See
 *    shared/rules/__tests__/classificationVersion.test.ts for the
 *    regression test.
 *  - **It covers ONLY the recipe's ingredient data** (id, food text,
 *    canonical id, unit, preparation note, optionality) **plus the rules
 *    version — it does NOT cover the classification RESULT itself**,
 *    including any contributor- or moderator-sourced evidence stored on a
 *    `RecipeAllergenClassification`/`RecipeDietaryClassification` (e.g.
 *    `celiacEvidence`, a tag's `evidence` array). Human evidence lives on
 *    the OUTPUT, not the input this fingerprint describes, so a change to
 *    that evidence is never something `isClassificationStale` can detect —
 *    it is not meant to: adding or editing human evidence makes a stored
 *    classification MORE authoritative, never "stale" in the sense this
 *    module means. A future persistence layer that needs to know "did the
 *    stored evidence itself change since it was last reviewed" needs its
 *    OWN separate marker (e.g. a `evidenceUpdatedAt` timestamp) — that is
 *    not implemented here, and is explicitly out of scope for this
 *    shared, backend-independent layer.
 *  - It does not, and cannot, express cross-contact or manufacturing
 *    conditions that live outside the ingredient list entirely (shared
 *    equipment, a specific brand's facility) — those are never something
 *    recomputing from `ingredientGroups` alone could detect either way.
 */
export interface ClassificationInputFingerprint {
  readonly rulesVersion: ClassificationRulesVersion;
  readonly ingredientFingerprint: string;
}

interface FingerprintableIngredient {
  readonly id: string;
  readonly food: string;
  readonly canonicalIngredientId?: string;
  readonly unit?: string;
  readonly preparationNote?: string;
  readonly optional: boolean;
}

interface FingerprintableGroup {
  readonly id: string;
  readonly ingredients: readonly FingerprintableIngredient[];
}

/**
 * Builds a fingerprint from exactly the fields a classification result can
 * depend on (ingredient identity, text, unit, optionality) — explicitly
 * NOT quantity amounts, instructions, times or anything else a recipe edit
 * could change without affecting any hazard/dietary conclusion. Order
 * matters (a reordering is a real edit worth re-checking), so groups and
 * ingredients are fingerprinted in the order given, not sorted.
 */
export function computeIngredientFingerprint(ingredientGroups: readonly FingerprintableGroup[]): string {
  // JSON.stringify, not a manual delimiter join — see the module doc
  // comment above for why a delimiter join is a genuine collision risk
  // against unconstrained contributor free text.
  return JSON.stringify(
    ingredientGroups.map((group) =>
      group.ingredients.map((ingredient) => [
        ingredient.id,
        ingredient.food.trim().toLowerCase(),
        ingredient.canonicalIngredientId ?? '',
        ingredient.unit ?? '',
        ingredient.preparationNote?.trim().toLowerCase() ?? '',
        ingredient.optional ? 1 : 0,
      ]),
    ),
  );
}

export function buildClassificationInputFingerprint(
  ingredientGroups: readonly FingerprintableGroup[],
): ClassificationInputFingerprint {
  return {
    rulesVersion: CLASSIFICATION_RULES_VERSION,
    ingredientFingerprint: computeIngredientFingerprint(ingredientGroups),
  };
}

/**
 * True when a previously stored classification is stale and should be
 * recomputed: either the rules changed since it was produced, or the
 * recipe's classification-relevant ingredient data changed since then.
 * False only means "nothing this engine can detect has changed" — it is
 * never a claim that the stored result is still correct in some other way
 * (e.g. a moderator's manual correction always stays authoritative; see
 * docs/architecture.md §11.5/§11.3 on safety-override requests, which this
 * shared, backend-independent layer does not implement).
 */
export function isClassificationStale(
  stored: ClassificationInputFingerprint,
  current: ClassificationInputFingerprint,
): boolean {
  return stored.rulesVersion !== current.rulesVersion || stored.ingredientFingerprint !== current.ingredientFingerprint;
}
