import { z } from 'zod';
import { IdSchema } from './primitives.ts';

/**
 * Licensing/attribution for one image, per docs/architecture.md §14:
 * images are hotlinked from Openverse; only the URL and attribution are
 * stored, never the binary.
 */
export const ImageAttributionSchema = z.strictObject({
  creator: z.string().min(1).max(200),
  license: z.string().min(1).max(100),
  licenseUrl: z.string().url().optional(),
  sourcePageUrl: z.string().url().optional(),
});

export type ImageAttribution = z.infer<typeof ImageAttributionSchema>;

export const RecipeImageSchema = z.strictObject({
  id: IdSchema,
  url: z.string().url(),
  altText: z.string().min(1).max(300),
  isPrimary: z.boolean().default(false),
  attribution: ImageAttributionSchema,
});

export type RecipeImage = z.infer<typeof RecipeImageSchema>;
