import { z } from 'zod';

export const SOURCE_TYPE_IDS = [
  'original',
  'adapted',
  'imported_url',
  'imported_book',
  'imported_text',
  'imported_photo',
  'unknown',
] as const;

export const SourceTypeSchema = z.enum(SOURCE_TYPE_IDS);

/**
 * Rights attestation required to publish, per docs/architecture.md §10.2:
 * "own work, permission, or rewritten in own words." `unknown` exists only
 * for draft content that has not yet attested — it is not a valid state
 * for publication-ready content (enforced in schemas/recipe.ts).
 */
export const RIGHTS_ATTESTATION_IDS = ['own_work', 'permission_granted', 'rewritten_in_own_words', 'unknown'] as const;
export const RightsAttestationSchema = z.enum(RIGHTS_ATTESTATION_IDS);

export const RecipeSourceSchema = z.strictObject({
  type: SourceTypeSchema,
  originalTitle: z.string().max(200).optional(),
  originalAuthor: z.string().max(200).optional(),
  sourceUrl: z.string().url().optional(),
  sourceName: z.string().max(200).optional(),
  rightsAttestation: RightsAttestationSchema,
  notes: z.string().max(500).optional(),
});

export type RecipeSource = z.infer<typeof RecipeSourceSchema>;
