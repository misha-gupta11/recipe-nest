import { z } from 'zod';
import { IdSchema } from './primitives.ts';
import { MeasurementUnitSchema, QuantitySchema } from './quantity.ts';

/**
 * A single ingredient line. `originalText` always preserves exactly what
 * the contributor typed or what was extracted, independent of the
 * structured `quantity`/`unit`/`food` fields — so nothing is lost if the
 * structured parse is wrong or incomplete.
 *
 * `food` is the contributor's own ingredient name, not a canonical/
 * normalized food id: ingredient normalization is a later step
 * (docs/architecture.md §6, planned `shared/reference/` and `shared/rules/`).
 */
export const IngredientSchema = z.strictObject({
  id: IdSchema,
  quantity: QuantitySchema,
  /** Absent when the quantity kind has no associated unit (e.g. "to taste"). */
  unit: MeasurementUnitSchema.optional(),
  food: z.string().min(1).max(200),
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
