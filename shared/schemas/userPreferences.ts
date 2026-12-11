import { z } from 'zod';
import { IdSchema, TimestampSchema } from './primitives.ts';
import { USER_PREFERENCES_SCHEMA_VERSION } from '../constants/schemaVersion.ts';
import { DIETARY_LIFESTYLE_IDS } from '../taxonomy/dietaryLifestyle.ts';
import { INGREDIENT_RESTRICTION_IDS } from '../taxonomy/ingredientRestriction.ts';
import { INTOLERANCE_IDS } from '../taxonomy/intolerance.ts';
import { CUISINE_IDS } from '../taxonomy/cuisine.ts';
import { isAllergenReference } from '../taxonomy/allergen.ts';

/**
 * PRIVATE data. Per docs/architecture.md §15, personal preferences,
 * allergies, favorites, pantry, plans and lists "are never returned to
 * other users; never included in the public catalog or global caches."
 * This schema is intentionally defined in its own module, uses its own
 * field names (no overlap with schemas/recipe.ts), and is never composed
 * into RecipeSchema or RecipeDraftSchema — see
 * schemas/__tests__/serialization.test.ts for a test enforcing that a
 * public recipe parse rejects embedded preference-shaped fields.
 */

export const MEASUREMENT_SYSTEM_IDS = ['metric', 'us_customary'] as const;
export const MeasurementSystemSchema = z.enum(MEASUREMENT_SYSTEM_IDS);

export const ALLERGY_SEVERITY_IDS = ['mild', 'moderate', 'severe', 'unknown'] as const;
export const AllergySeveritySchema = z.enum(ALLERGY_SEVERITY_IDS);

export const UserAllergyPreferenceSchema = z
  .strictObject({
    allergenId: z.string().min(1).max(150),
    severity: AllergySeveritySchema.default('unknown'),
  })
  .refine((entry) => isAllergenReference(entry.allergenId), {
    message: 'allergenId must be a known taxonomy allergen id or a custom:<label> reference',
    path: ['allergenId'],
  });

export type UserAllergyPreference = z.infer<typeof UserAllergyPreferenceSchema>;

/**
 * Private per-user preferences. Never placed in a public URL, profile or
 * public cookbook (docs/architecture.md §12.2) and never merged into a
 * Recipe document's serialized form.
 */
export const UserPreferencesSchema = z.strictObject({
  id: IdSchema,
  userId: IdSchema,
  schemaVersion: z.literal(USER_PREFERENCES_SCHEMA_VERSION),
  dietaryLifestyleId: z.enum(DIETARY_LIFESTYLE_IDS).optional(),
  dietaryRestrictionIds: z.array(z.enum(INGREDIENT_RESTRICTION_IDS)).default([]),
  allergies: z.array(UserAllergyPreferenceSchema).default([]),
  intoleranceIds: z.array(z.string().min(1).max(150)).default([]),
  customIngredientExclusions: z.array(z.string().min(1).max(150)).default([]),
  preferredCuisineIds: z.array(z.enum(CUISINE_IDS)).default([]),
  dislikedIngredients: z.array(z.string().min(1).max(150)).default([]),
  measurementSystem: MeasurementSystemSchema.default('us_customary'),
  /**
   * Conservative handling of unknown allergen classifications, per
   * docs/architecture.md §11.4: unknown statuses are "hidden by default"
   * for enabled exclusions. Defaulting true is a safety-workflow default,
   * not a fabricated fact about any recipe.
   */
  treatUnknownAllergensConservatively: z.boolean().default(true),
  updatedAt: TimestampSchema,
}).superRefine((prefs, ctx) => {
  const validIntolerances = new Set<string>(INTOLERANCE_IDS);
  prefs.intoleranceIds.forEach((id, index) => {
    if (!validIntolerances.has(id) && !id.startsWith('custom:')) {
      ctx.addIssue({
        code: 'custom',
        message: 'intoleranceIds must be a known taxonomy intolerance id or a custom:<label> reference',
        path: ['intoleranceIds', index],
      });
    }
  });
});

export type UserPreferences = z.infer<typeof UserPreferencesSchema>;

/** Field names reserved for private preference data, used in tests to assert they never appear on a public Recipe. */
export const PRIVATE_PREFERENCE_FIELD_NAMES = [
  'userId',
  'dietaryLifestyleId',
  'dietaryRestrictionIds',
  'allergies',
  'intoleranceIds',
  'customIngredientExclusions',
  'preferredCuisineIds',
  'dislikedIngredients',
  'measurementSystem',
  'treatUnknownAllergensConservatively',
] as const;
