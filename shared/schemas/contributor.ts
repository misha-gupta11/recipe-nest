import { z } from 'zod';
import { IdSchema } from './primitives.ts';

/**
 * Public contributor attribution attached to a recipe. Per
 * docs/architecture.md §7/§8, contributors are keyed by provider + id, and
 * "no email" is stored or exposed anywhere — this schema has no email
 * field, by design, not by omission.
 */
export const ContributorSchema = z.strictObject({
  contributorId: IdSchema,
  displayName: z.string().min(1).max(120),
});

export type Contributor = z.infer<typeof ContributorSchema>;

export const RecipeNoteSchema = z.strictObject({
  id: IdSchema,
  text: z.string().min(1).max(2000),
  authorId: IdSchema.optional(),
  createdAt: z.number().int().nonnegative().optional(),
});

export type RecipeNote = z.infer<typeof RecipeNoteSchema>;
