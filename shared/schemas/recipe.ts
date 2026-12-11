import { z } from 'zod';
import { IdSchema, SlugSchema, TimestampSchema } from './primitives.ts';
import { IngredientGroupSchema } from './ingredient.ts';
import { InstructionGroupSchema } from './instruction.ts';
import { RecipeNutritionSchema } from './nutrition.ts';
import { RecipeAllergenClassificationSchema } from './allergenClassification.ts';
import { RecipeDietaryClassificationSchema } from './dietaryClassification.ts';
import { RecipeImageSchema } from './image.ts';
import { RecipeSourceSchema } from './source.ts';
import { ContributorSchema, RecipeNoteSchema } from './contributor.ts';
import { MEAL_CATEGORY_IDS } from '../taxonomy/mealCategory.ts';
import { CUISINE_IDS } from '../taxonomy/cuisine.ts';
import { COOKING_METHOD_IDS } from '../taxonomy/cookingMethod.ts';
import { EQUIPMENT_IDS } from '../taxonomy/equipment.ts';
import { RECIPE_SCHEMA_VERSION } from '../constants/schemaVersion.ts';

/**
 * `published`, `hidden` and `removed` are all valid, schema-conforming
 * statuses for a non-draft Recipe document (docs/architecture.md §7).
 *
 * IMPORTANT — schema validity is not visibility. A document successfully
 * parsing against RecipeSchema with status "published" says nothing about
 * where that document is served. Any future public serialization/retrieval
 * code (the planned catalog snapshot and recipe API, docs/architecture.md
 * §5/§12) MUST explicitly filter to `status === 'published'` itself —
 * `hidden` and `removed` recipes still parse as valid Recipe documents
 * (e.g. for moderator tooling or an owner's own view) and must never be
 * returned by a public-facing query just because they validate.
 */
export const RECIPE_STATUS_IDS = ['draft', 'published', 'hidden', 'removed'] as const;
export const RecipeStatusSchema = z.enum(RECIPE_STATUS_IDS);
export type RecipeStatus = z.infer<typeof RecipeStatusSchema>;

export const MODERATION_STATUS_IDS = ['not_submitted', 'pending_review', 'approved', 'rejected'] as const;
export const ModerationStatusSchema = z.enum(MODERATION_STATUS_IDS);
export type ModerationStatus = z.infer<typeof ModerationStatusSchema>;

export const RecipeTimesSchema = z.strictObject({
  prepMinutes: z.number().int().nonnegative().optional(),
  cookMinutes: z.number().int().nonnegative().optional(),
  restMinutes: z.number().int().nonnegative().optional(),
  totalMinutes: z.number().int().nonnegative().optional(),
});
export type RecipeTimes = z.infer<typeof RecipeTimesSchema>;

export const RecipeServingsSchema = z.strictObject({
  amount: z.number().positive(),
  /** Display label only, e.g. "servings", "cookies", "loaves" — never fabricated when absent. */
  unitLabel: z.string().min(1).max(50).optional(),
});
export type RecipeServings = z.infer<typeof RecipeServingsSchema>;

export const DIFFICULTY_IDS = ['easy', 'medium', 'hard', 'expert', 'unspecified'] as const;
export const DifficultySchema = z.enum(DIFFICULTY_IDS);
export type Difficulty = z.infer<typeof DifficultySchema>;

const MealCategoryIdSchema = z.enum(MEAL_CATEGORY_IDS);
const CuisineIdSchema = z.enum(CUISINE_IDS);
const CookingMethodIdSchema = z.enum(COOKING_METHOD_IDS);
const EquipmentIdSchema = z.enum(EQUIPMENT_IDS);

/**
 * Content fields shared by both the draft and publication-ready shapes.
 * Kept as a single source of truth so the two variants below cannot drift.
 */
const recipeContentShape = {
  title: z.string().min(1).max(200),
  slug: SlugSchema,
  description: z.string().max(2000).optional(),
  ingredientGroups: z.array(IngredientGroupSchema).min(1),
  instructionGroups: z.array(InstructionGroupSchema).min(1),
  times: RecipeTimesSchema.default({}),
  servings: RecipeServingsSchema.optional(),
  difficulty: DifficultySchema.default('unspecified'),
  mealCategoryIds: z.array(MealCategoryIdSchema).default([]),
  cuisineId: CuisineIdSchema.optional(),
  cookingMethodIds: z.array(CookingMethodIdSchema).default([]),
  equipmentIds: z.array(EquipmentIdSchema).default([]),
  dietaryClassification: RecipeDietaryClassificationSchema.optional(),
  allergenClassification: RecipeAllergenClassificationSchema.optional(),
  nutrition: RecipeNutritionSchema.optional(),
  notes: z.array(RecipeNoteSchema).default([]),
  images: z.array(RecipeImageSchema).default([]),
  source: RecipeSourceSchema,
} as const;

const recipeEnvelopeShape = {
  id: IdSchema,
  schemaVersion: z.literal(RECIPE_SCHEMA_VERSION),
  moderationStatus: ModerationStatusSchema.default('not_submitted'),
  contributor: ContributorSchema,
  createdAt: TimestampSchema,
  updatedAt: TimestampSchema,
} as const;

/**
 * A fully-shaped, publication-ready recipe document (status: published,
 * hidden or removed — i.e. it was complete at the point it left draft
 * state). Requires a title, slug, at least one ingredient group and one
 * instruction group (each non-empty), and a source with a rights
 * attestation.
 *
 * IMPORTANT: this schema performs STRUCTURAL validation only. Successfully
 * parsing a recipe against this schema is NOT authorization to publish —
 * see `evaluateStructuralPublicationReadiness` below and
 * docs/architecture.md §10.2 for the additional account, moderation and
 * safety-classification checks that a real publish decision requires.
 */
export const RecipeSchema = z
  .strictObject({
    ...recipeContentShape,
    ...recipeEnvelopeShape,
    status: z.enum(['published', 'hidden', 'removed']),
  })
  .superRefine((recipe, ctx) => {
    // Referential integrity: an allergen classification's evidence may cite
    // ingredientRefs, and those must point at a real ingredient on this
    // recipe — never a dangling/nonexistent reference. This check only
    // runs here (not on RecipeDraftSchema): a draft's ingredientGroups may
    // still be empty or in flux, so referential checks on it are
    // deliberately deferred until the recipe reaches this publication-ready
    // shape.
    const knownIngredientIds = new Set(
      recipe.ingredientGroups.flatMap((group) => group.ingredients.map((ingredient) => ingredient.id)),
    );

    recipe.allergenClassification?.statuses.forEach((entry, statusIndex) => {
      entry.evidence.forEach((evidence, evidenceIndex) => {
        evidence.ingredientRefs.forEach((ref, refIndex) => {
          if (!knownIngredientIds.has(ref)) {
            ctx.addIssue({
              code: 'custom',
              message: `ingredientRef "${ref}" does not match any ingredient id on this recipe`,
              path: ['allergenClassification', 'statuses', statusIndex, 'evidence', evidenceIndex, 'ingredientRefs', refIndex],
            });
          }
        });
      });
    });
  });

export type Recipe = z.infer<typeof RecipeSchema>;

/**
 * An incomplete, in-progress draft. Every content field is optional except
 * for `source`, so an empty title/ingredient list can be saved — but
 * nothing here invents missing content to satisfy the schema.
 *
 * Deferred validation: unlike RecipeSchema, this schema does NOT check that
 * `allergenClassification` evidence's `ingredientRefs` point at real
 * ingredient ids. A draft's `ingredientGroups` may be absent or still
 * changing, so that referential check is deliberately deferred until the
 * recipe reaches RecipeSchema's publication-ready shape.
 */
export const RecipeDraftSchema = z.strictObject({
  title: z.string().max(200).optional(),
  slug: SlugSchema.optional(),
  description: z.string().max(2000).optional(),
  ingredientGroups: z.array(IngredientGroupSchema).optional(),
  instructionGroups: z.array(InstructionGroupSchema).optional(),
  times: RecipeTimesSchema.optional(),
  servings: RecipeServingsSchema.optional(),
  difficulty: DifficultySchema.optional(),
  mealCategoryIds: z.array(MealCategoryIdSchema).optional(),
  cuisineId: CuisineIdSchema.optional(),
  cookingMethodIds: z.array(CookingMethodIdSchema).optional(),
  equipmentIds: z.array(EquipmentIdSchema).optional(),
  dietaryClassification: RecipeDietaryClassificationSchema.optional(),
  allergenClassification: RecipeAllergenClassificationSchema.optional(),
  nutrition: RecipeNutritionSchema.optional(),
  notes: z.array(RecipeNoteSchema).optional(),
  images: z.array(RecipeImageSchema).optional(),
  source: RecipeSourceSchema.optional(),
  ...recipeEnvelopeShape,
  status: z.literal('draft'),
});

export type RecipeDraft = z.infer<typeof RecipeDraftSchema>;

/** Any stored recipe document, draft or publication-ready. */
export const AnyRecipeSchema = z.union([RecipeDraftSchema, RecipeSchema]);
export type AnyRecipe = z.infer<typeof AnyRecipeSchema>;

export interface PublicationReadiness {
  ready: boolean;
  issues: string[];
}

/**
 * Checks whether a draft's CONTENT is structurally complete enough to
 * become a publication-ready recipe (title, slug, >=1 ingredient group
 * with >=1 ingredient each, >=1 instruction group with >=1 instruction
 * each, and a source with a real rights attestation).
 *
 * This is a structural check only. Per docs/architecture.md §10.2, actually
 * publishing also requires an active account in good standing, a fresh
 * safety classification, and no pending safety override request — none of
 * which this shared, backend-independent layer can determine. Callers
 * MUST NOT treat `ready: true` as authorization to publish.
 */
export function evaluateStructuralPublicationReadiness(draft: RecipeDraft): PublicationReadiness {
  const issues: string[] = [];

  if (!draft.title || draft.title.trim().length === 0) {
    issues.push('title is missing');
  }
  if (!draft.slug) {
    issues.push('slug is missing');
  }
  if (!draft.ingredientGroups || draft.ingredientGroups.length === 0) {
    issues.push('at least one ingredient group is required');
  } else if (draft.ingredientGroups.every((group) => group.ingredients.length === 0)) {
    issues.push('at least one ingredient is required');
  }
  if (!draft.instructionGroups || draft.instructionGroups.length === 0) {
    issues.push('at least one instruction group is required');
  } else if (draft.instructionGroups.every((group) => group.instructions.length === 0)) {
    issues.push('at least one instruction step is required');
  }
  if (!draft.source) {
    issues.push('source attribution is missing');
  } else if (draft.source.rightsAttestation === 'unknown') {
    issues.push('a rights attestation (own work, permission, or rewritten) is required');
  }

  return { ready: issues.length === 0, issues };
}
