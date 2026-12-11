import { z } from 'zod';

/**
 * An ingredient quantity's amount, expressed exactly as a contributor could
 * have written it — never normalized or converted (that is a later step).
 *
 * Supported shapes:
 *  - "exact":       1 cup
 *  - "fraction":    1/2 teaspoon, optionally with a whole number (1 1/2 cups)
 *  - "range":       1-2 tablespoons
 *  - "to_taste":    salt to taste (no numeric amount)
 *  - "as_needed":   flour as needed (no numeric amount)
 *  - "unspecified": amount genuinely not captured — never fabricated as 0 or 1
 */
export const QuantitySchema = z.discriminatedUnion('kind', [
  z.strictObject({
    kind: z.literal('exact'),
    amount: z.number().positive(),
  }),
  z.strictObject({
    kind: z.literal('fraction'),
    wholeNumber: z.number().int().nonnegative().optional(),
    numerator: z.number().int().positive(),
    denominator: z.number().int().positive(),
  }),
  z
    .strictObject({
      kind: z.literal('range'),
      minAmount: z.number().positive(),
      maxAmount: z.number().positive(),
    })
    .refine((range) => range.maxAmount >= range.minAmount, {
      message: 'maxAmount must be greater than or equal to minAmount',
      path: ['maxAmount'],
    }),
  z.strictObject({ kind: z.literal('to_taste') }),
  z.strictObject({ kind: z.literal('as_needed') }),
  z.strictObject({ kind: z.literal('unspecified') }),
]);

export type Quantity = z.infer<typeof QuantitySchema>;

/**
 * Common units of measure. Deliberately not exhaustive and not normalized
 * against each other — unit conversion is out of scope for this step
 * (see docs/architecture.md §6, planned `shared/units/`).
 */
export const MEASUREMENT_UNIT_IDS = [
  // Volume (US customary)
  'teaspoon',
  'tablespoon',
  'fluid_ounce',
  'cup',
  'pint',
  'quart',
  'gallon',
  // Volume (metric)
  'milliliter',
  'liter',
  // Weight (US customary)
  'ounce',
  'pound',
  // Weight (metric)
  'gram',
  'kilogram',
  // Count / informal
  'piece',
  'slice',
  'clove',
  'pinch',
  'dash',
  'can',
  'package',
  'other',
] as const;

export type MeasurementUnitId = (typeof MEASUREMENT_UNIT_IDS)[number];

export const MeasurementUnitSchema = z.enum(MEASUREMENT_UNIT_IDS);
