import { z } from 'zod';

/**
 * Units appropriate to each nutrient kind. Kept intentionally small and
 * permissive within each kind (e.g. both "g" and "mg" for sodium, since
 * sources differ) rather than exhaustive — the goal is to reject a
 * mismatched unit (e.g. calories measured in "g"), not to pick one true
 * unit per nutrient.
 */
export const ENERGY_UNIT_IDS = ['kcal', 'kJ'] as const;
export const MASS_UNIT_IDS = ['g', 'mg', 'mcg'] as const;
export const MICRONUTRIENT_UNIT_IDS = ['g', 'mg', 'mcg', 'IU'] as const;

function nutrientAmountSchema(allowedUnits: readonly string[]) {
  return z.strictObject({
    amount: z.number().nonnegative(),
    unit: z.enum(allowedUnits as [string, ...string[]]),
  });
}

/** Calories/energy — kcal or kJ, never a mass unit. */
export const EnergyAmountSchema = nutrientAmountSchema(ENERGY_UNIT_IDS);

/** Mass-based macronutrients (protein, carbohydrates, fat, sodium, cholesterol, …) — g, mg or mcg. */
export const MassAmountSchema = nutrientAmountSchema(MASS_UNIT_IDS);

/**
 * Generic nutrient amount with its unit kept explicit — never implied.
 * Kept for micronutrients and any external callers that need the broader
 * set; the named macro/energy fields on NutritionFactsSchema below use the
 * narrower, nutrient-appropriate schemas instead.
 */
export const NutrientAmountSchema = nutrientAmountSchema(MICRONUTRIENT_UNIT_IDS);

export type NutrientAmount = z.infer<typeof NutrientAmountSchema>;

/** Free-form micronutrient entry (vitamins, minerals, …) — no fixed taxonomy yet, but the unit is still constrained to a plausible set. */
export const MicronutrientSchema = z.strictObject({
  id: z.string().min(1).max(100),
  label: z.string().min(1).max(100),
  amount: z.number().nonnegative(),
  unit: z.enum(MICRONUTRIENT_UNIT_IDS),
});

export type Micronutrient = z.infer<typeof MicronutrientSchema>;

export const NUTRITION_SOURCE_IDS = [
  'nutrition_label',
  'calculated_from_ingredients',
  'ai_estimated',
  'contributor_provided',
  'unknown',
] as const;

export const NutritionSourceSchema = z.enum(NUTRITION_SOURCE_IDS);

/**
 * A full set of nutrition facts for one basis (per serving, per recipe or
 * per 100g — see RecipeNutritionSchema below). Every nutrient field is
 * OPTIONAL: an absent field means "unknown," and must never be read as
 * zero. `isEstimated` and `source` record how much to trust the values
 * that are present.
 */
export const NutritionFactsSchema = z.strictObject({
  calories: EnergyAmountSchema.optional(),
  protein: MassAmountSchema.optional(),
  carbohydrates: MassAmountSchema.optional(),
  fiber: MassAmountSchema.optional(),
  totalSugars: MassAmountSchema.optional(),
  addedSugars: MassAmountSchema.optional(),
  totalFat: MassAmountSchema.optional(),
  saturatedFat: MassAmountSchema.optional(),
  sodium: MassAmountSchema.optional(),
  cholesterol: MassAmountSchema.optional(),
  micronutrients: z.array(MicronutrientSchema).optional(),
  source: NutritionSourceSchema,
  isEstimated: z.boolean(),
});

export type NutritionFacts = z.infer<typeof NutritionFactsSchema>;

/**
 * Nutrition is tracked per serving, per complete recipe and per 100g
 * independently — each is optional and independently absent/present,
 * since a contributor or AI extraction may know one basis but not another.
 */
export const RecipeNutritionSchema = z.strictObject({
  perServing: NutritionFactsSchema.optional(),
  perRecipe: NutritionFactsSchema.optional(),
  per100g: NutritionFactsSchema.optional(),
});

export type RecipeNutrition = z.infer<typeof RecipeNutritionSchema>;
