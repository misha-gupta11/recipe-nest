import { z } from 'zod';
import { TimestampSchema } from './primitives.ts';
import { isAllergenReference } from '../taxonomy/allergen.ts';

/**
 * Hazard status, per docs/architecture.md §11.2. "not_detected" must never
 * be read or displayed as a safety guarantee — enforcing that wording is a
 * UI concern, but the schema's naming deliberately avoids "safe".
 */
export const ALLERGEN_STATUS_IDS = ['detected', 'possible', 'not_detected', 'unknown'] as const;
export const AllergenStatusSchema = z.enum(ALLERGEN_STATUS_IDS);
export type AllergenStatus = z.infer<typeof AllergenStatusSchema>;

export const EVIDENCE_SOURCE_IDS = ['rule', 'ai', 'contributor', 'moderator'] as const;
export const EvidenceSourceSchema = z.enum(EVIDENCE_SOURCE_IDS);

/** Evidence backing one allergen status — never a bare assertion. */
export const AllergenEvidenceSchema = z.strictObject({
  source: EvidenceSourceSchema,
  ingredientRefs: z.array(z.string().min(1)).default([]),
  matchedTerms: z.array(z.string().min(1)).default([]),
  note: z.string().max(500).optional(),
});

export type AllergenEvidence = z.infer<typeof AllergenEvidenceSchema>;

/**
 * Cross-contact risk is tracked separately from the primary allergen
 * status per docs/architecture.md §11.2 ("Warnings cover hidden
 * ingredients, packaged products and cross-contact").
 */
export const CrossContactRiskSchema = z.strictObject({
  status: AllergenStatusSchema,
  note: z.string().max(500).optional(),
});

export type CrossContactRisk = z.infer<typeof CrossContactRiskSchema>;

/** One allergen's classification on a recipe. `allergenId` may be a taxonomy id or a `custom:` reference. */
export const AllergenClassificationEntrySchema = z
  .strictObject({
    allergenId: z.string().min(1).max(150),
    status: AllergenStatusSchema,
    evidence: z.array(AllergenEvidenceSchema).default([]),
    crossContactRisk: CrossContactRiskSchema.optional(),
    classifiedAt: TimestampSchema.optional(),
    classificationVersion: z.number().int().nonnegative().optional(),
  })
  .refine((entry) => isAllergenReference(entry.allergenId), {
    message: 'allergenId must be a known taxonomy allergen id or a custom:<label> reference',
    path: ['allergenId'],
  });

export type AllergenClassificationEntry = z.infer<typeof AllergenClassificationEntrySchema>;

/**
 * A recipe's full allergen/safety classification. `celiacStatus` is kept
 * separate from both the "wheat" allergen entry and the
 * "non_celiac_gluten_sensitivity" intolerance, per docs/architecture.md
 * §11.1 ("celiac disease (separate from allergies and intolerances)").
 *
 * IMPORTANT — absence is not a status. If a given allergen has no entry in
 * `statuses` at all, that means "not yet classified for this allergen,"
 * NOT `not_detected` and NOT "safe". Only an explicit `status: 'unknown'`
 * (or any of the other three) entry represents a real classification
 * result; callers must never treat a missing entry as equivalent to an
 * explicit `not_detected`/`unknown` entry.
 *
 * No classification is performed by this schema — building the rules/AI
 * classification engine is a later step (docs/architecture.md §11.3).
 */
export const RecipeAllergenClassificationSchema = z.strictObject({
  statuses: z.array(AllergenClassificationEntrySchema).default([]),
  celiacStatus: AllergenStatusSchema.optional(),
  /** Optional, additive (Phase 0 Step 6): evidence behind `celiacStatus`, shaped like one allergen entry's evidence. Absent on older documents — never read as "no evidence exists". */
  celiacEvidence: z.array(AllergenEvidenceSchema).default([]),
  rulesVersion: z.number().int().nonnegative().optional(),
});

export type RecipeAllergenClassification = z.infer<typeof RecipeAllergenClassificationSchema>;
