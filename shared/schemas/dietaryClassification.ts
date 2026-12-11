import { z } from 'zod';
import { RECIPE_DIET_IDS } from '../taxonomy/recipeDietCompatibility.ts';
import { NUTRITIONAL_PREFERENCE_IDS } from '../taxonomy/nutritionalPreference.ts';
import { INGREDIENT_RESTRICTION_IDS } from '../taxonomy/ingredientRestriction.ts';
import { RELIGIOUS_DIET_IDS } from '../taxonomy/religiousDiet.ts';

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

export const RecipeDietTagSchema = z.strictObject({
  dietId: z.enum(RECIPE_DIET_IDS),
  status: DietCompatibilityStatusSchema,
  note: z.string().max(500).optional(),
});

export const RecipeNutritionalTagSchema = z.strictObject({
  tagId: z.enum(NUTRITIONAL_PREFERENCE_IDS),
  status: DietCompatibilityStatusSchema,
  note: z.string().max(500).optional(),
});

export const RecipeFreeFromTagSchema = z.strictObject({
  restrictionId: z.enum(INGREDIENT_RESTRICTION_IDS),
  status: DietCompatibilityStatusSchema,
  note: z.string().max(500).optional(),
});

export const RecipeReligiousTagSchema = z.strictObject({
  religionId: z.enum(RELIGIOUS_DIET_IDS),
  status: ReligiousStatusSchema,
  note: z.string().max(500).optional(),
});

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
