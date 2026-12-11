import { z } from 'zod';
import { IdSchema } from './primitives.ts';
import { MeasurementUnitSchema, QuantitySchema } from './quantity.ts';
import { isKnownIngredientId } from '../reference/ingredientLibraryData.ts';

/**
 * A single ingredient line. `originalText` always preserves exactly what
 * the contributor typed or what was extracted, independent of the
 * structured `quantity`/`unit`/`food` fields — so nothing is lost if the
 * structured parse is wrong or incomplete.
 *
 * `food` is the contributor's own ingredient name, free text, never
 * required to match the canonical library.
 *
 * SCHEMA CHANGE (Phase 0 Step 5, backward-compatible, no version bump):
 * `canonicalIngredientId` was added as an OPTIONAL reference into the
 * canonical ingredient dictionary (shared/reference/ingredientLibraryData.ts),
 * populated by shared/reference/ingredientNormalization.ts or left absent.
 * Every Step 4 ingredient document remains valid as-is, since the field is
 * optional and was not required, renamed or removed — see
 * docs/architecture.md §7b for the full compatibility rationale.
 *
 * KNOWN LIMITATION, deliberately deferred: this schema only validates that
 * `canonicalIngredientId`, when present, references a REAL library entry —
 * it does NOT check that entry is semantically consistent with this same
 * ingredient's own `food` text or detected form (e.g. `food: "sugar"` with
 * `canonicalIngredientId: "salt"` parses successfully). That cross-check
 * would require running shared/reference/ingredientNormalization.ts against
 * `food`/`preparationNote` at validation time, which is a future
 * recipe-editing/import-step concern, not a Step 5 schema concern.
 */
export const IngredientSchema = z.strictObject({
  id: IdSchema,
  quantity: QuantitySchema,
  /** Absent when the quantity kind has no associated unit (e.g. "to taste"). */
  unit: MeasurementUnitSchema.optional(),
  food: z.string().min(1).max(200),
  /** Optional reference into the canonical ingredient dictionary; absent means "not yet resolved," never a guess. */
  canonicalIngredientId: z
    .string()
    .min(1)
    .max(150)
    .refine((value) => isKnownIngredientId(value), { message: 'canonicalIngredientId must reference a known ingredient library entry' })
    .optional(),
  /** Preparation note, e.g. "finely chopped", "room temperature". */
  preparationNote: z.string().max(300).optional(),
  optional: z.boolean().default(false),
  originalText: z.string().min(1).max(500),
});

export type Ingredient = z.infer<typeof IngredientSchema>;

/**
 * A titled or untitled group of ingredients (e.g. "For the sauce"). A
 * recipe with no sub-groups still uses one untitled group.
 */
export const IngredientGroupSchema = z.strictObject({
  id: IdSchema,
  title: z.string().min(1).max(200).optional(),
  ingredients: z.array(IngredientSchema).min(1),
});

export type IngredientGroup = z.infer<typeof IngredientGroupSchema>;
