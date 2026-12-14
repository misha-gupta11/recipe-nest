import { z } from 'zod';
import { RECIPE_DIET_IDS } from '../taxonomy/recipeDietCompatibility.ts';
import { NUTRITIONAL_PREFERENCE_IDS } from '../taxonomy/nutritionalPreference.ts';
import { INGREDIENT_RESTRICTION_IDS } from '../taxonomy/ingredientRestriction.ts';
import { RELIGIOUS_DIET_IDS } from '../taxonomy/religiousDiet.ts';
import { EvidenceSourceSchema } from './allergenClassification.ts';

/** Generic compatibility status for diet/nutrition/free-from tags. Never a guarantee — see religious status for the stricter wording used there. */
export const DIET_COMPATIBILITY_STATUS_IDS = ['compatible', 'not_compatible', 'unknown'] as const;
export const DietCompatibilityStatusSchema = z.enum(DIET_COMPATIBILITY_STATUS_IDS);
export type DietCompatibilityStatus = z.infer<typeof DietCompatibilityStatusSchema>;

/**
 * Religious compatibility status, per docs/architecture.md §11.1: "Never
 * 'certified'." `conflict_detected` / `no_conflict_detected` deliberately
 * avoid implying a formal certification process.
 */
export const RELIGIOUS_STATUS_IDS = ['conflict_detected', 'no_conflict_detected', 'unknown'] as const;
export const ReligiousStatusSchema = z.enum(RELIGIOUS_STATUS_IDS);
export type ReligiousStatus = z.infer<typeof ReligiousStatusSchema>;

/**
 * SCHEMA CHANGE (Phase 0 Step 6, backward-compatible, no version bump):
 * generic, reusable evidence for a dietary/religious/free-from tag, shaped
 * like `AllergenEvidenceSchema` (allergenClassification.ts) but defined
 * separately so that schema is never repurposed for non-allergen results —
 * keeping the two independently evolvable. See docs/architecture.md §11.5.
 */
export const DietaryEvidenceSchema = z.strictObject({
  source: EvidenceSourceSchema,
  ingredientRefs: z.array(z.string().min(1)).default([]),
  matchedTerms: z.array(z.string().min(1)).default([]),
  note: z.string().max(500).optional(),
});

export type DietaryEvidence = z.infer<typeof DietaryEvidenceSchema>;

export const RecipeDietTagSchema = z.strictObject({
  dietId: z.enum(RECIPE_DIET_IDS),
  status: DietCompatibilityStatusSchema,
  note: z.string().max(500).optional(),
  /** Optional, additive (Phase 0 Step 6): structured evidence behind `status`. Absent on older documents — never read as "no evidence exists". */
  evidence: z.array(DietaryEvidenceSchema).default([]),
  classifiedAt: z.number().int().nonnegative().optional(),
  classificationVersion: z.number().int().nonnegative().optional(),
});

export const RecipeNutritionalTagSchema = z.strictObject({
  tagId: z.enum(NUTRITIONAL_PREFERENCE_IDS),
  status: DietCompatibilityStatusSchema,
  note: z.string().max(500).optional(),
});

/**
 * Step 6 verification-pass note: a free-from tag's `status` is derived,
 * ingredient-identity-only evidence (shared/rules/intoleranceClassification.ts)
 * — it is never a medical safety guarantee. `compatible` means only "no
 * disqualifying ingredient-level evidence was found," never "verified safe
 * to eat for someone with a diagnosed allergy, celiac disease or
 * intolerance." See `DIET_COMPATIBILITY_STATUS_IDS` above.
 */
export const RecipeFreeFromTagSchema = z.strictObject({
  restrictionId: z.enum(INGREDIENT_RESTRICTION_IDS),
  status: DietCompatibilityStatusSchema,
  note: z.string().max(500).optional(),
  /** Optional, additive (Phase 0 Step 6): structured evidence behind `status`. */
  evidence: z.array(DietaryEvidenceSchema).default([]),
  classifiedAt: z.number().int().nonnegative().optional(),
  classificationVersion: z.number().int().nonnegative().optional(),
});

export const RecipeReligiousTagSchema = z.strictObject({
  religionId: z.enum(RELIGIOUS_DIET_IDS),
  status: ReligiousStatusSchema,
  note: z.string().max(500).optional(),
  /** Optional, additive (Phase 0 Step 6): structured evidence behind `status`. */
  evidence: z.array(DietaryEvidenceSchema).default([]),
  classifiedAt: z.number().int().nonnegative().optional(),
  classificationVersion: z.number().int().nonnegative().optional(),
});

export type RecipeDietTag = z.infer<typeof RecipeDietTagSchema>;
export type RecipeNutritionalTag = z.infer<typeof RecipeNutritionalTagSchema>;
export type RecipeFreeFromTag = z.infer<typeof RecipeFreeFromTagSchema>;
export type RecipeReligiousTag = z.infer<typeof RecipeReligiousTagSchema>;

/**
 * A recipe's full dietary classification. No classification is performed
 * by this schema — building the rules/AI classification engine is a
 * later step (docs/architecture.md §11.3). Each list defaults to empty,
 * meaning "not yet classified," never a fabricated compatibility verdict.
 */
export const RecipeDietaryClassificationSchema = z.strictObject({
  lifestyleCompatibility: z.array(RecipeDietTagSchema).default([]),
  nutritionalTags: z.array(RecipeNutritionalTagSchema).default([]),
  freeFrom: z.array(RecipeFreeFromTagSchema).default([]),
  religiousCompatibility: z.array(RecipeReligiousTagSchema).default([]),
});

export type RecipeDietaryClassification = z.infer<typeof RecipeDietaryClassificationSchema>;
