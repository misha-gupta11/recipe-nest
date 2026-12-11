import { describe, expect, it } from 'vitest';
import {
  AllergenClassificationEntrySchema,
  RecipeAllergenClassificationSchema,
  ALLERGEN_STATUS_IDS,
} from '../allergenClassification.ts';
import { ALLERGENS } from '../../taxonomy/allergen.ts';

describe('AllergenClassificationEntrySchema', () => {
  it.each(ALLERGEN_STATUS_IDS)('accepts status "%s"', (status) => {
    const result = AllergenClassificationEntrySchema.parse({ allergenId: 'milk', status });
    expect(result.status).toBe(status);
  });

  it('rejects an invalid status', () => {
    expect(() => AllergenClassificationEntrySchema.parse({ allergenId: 'milk', status: 'definitely_safe' })).toThrow();
  });

  it('rejects an unknown allergen id', () => {
    expect(() => AllergenClassificationEntrySchema.parse({ allergenId: 'kryptonite', status: 'unknown' })).toThrow();
  });

  it('accepts a custom allergen reference', () => {
    const result = AllergenClassificationEntrySchema.parse({ allergenId: 'custom:dragon_fruit', status: 'unknown' });
    expect(result.allergenId).toBe('custom:dragon_fruit');
  });

  it('tracks cross-contact risk separately from the primary status, including "unknown"', () => {
    const result = AllergenClassificationEntrySchema.parse({
      allergenId: 'tree_nuts',
      status: 'not_detected',
      crossContactRisk: { status: 'unknown' },
    });
    expect(result.status).toBe('not_detected');
    expect(result.crossContactRisk?.status).toBe('unknown');
  });

  it('carries evidence with ingredient references and a source', () => {
    const result = AllergenClassificationEntrySchema.parse({
      allergenId: 'wheat',
      status: 'detected',
      evidence: [{ source: 'rule', ingredientRefs: ['ing-3'], matchedTerms: ['flour'] }],
    });
    expect(result.evidence[0].source).toBe('rule');
    expect(result.evidence[0].ingredientRefs).toEqual(['ing-3']);
  });
});

describe('RecipeAllergenClassificationSchema', () => {
  it('keeps celiac status separate from the allergen statuses list', () => {
    const result = RecipeAllergenClassificationSchema.parse({
      statuses: [{ allergenId: 'wheat', status: 'not_detected' }],
      celiacStatus: 'unknown',
    });
    expect(result.celiacStatus).toBe('unknown');
    expect(result.statuses.some((entry) => entry.allergenId === 'celiac')).toBe(false);
  });

  it('defaults to an empty, unclassified state rather than fabricating statuses', () => {
    const result = RecipeAllergenClassificationSchema.parse({});
    expect(result.statuses).toEqual([]);
    expect(result.celiacStatus).toBeUndefined();
  });

  it('a missing entry for an allergen is not the same as an explicit not_detected status', () => {
    const result = RecipeAllergenClassificationSchema.parse({
      statuses: [{ allergenId: 'milk', status: 'not_detected' }],
    });
    // "eggs" has no entry at all here — that must read as "not yet
    // classified," never be confused with milk's explicit not_detected.
    const eggsEntry = result.statuses.find((entry) => entry.allergenId === 'eggs');
    const milkEntry = result.statuses.find((entry) => entry.allergenId === 'milk');
    expect(eggsEntry).toBeUndefined();
    expect(milkEntry?.status).toBe('not_detected');
  });

  it('allergen subtype evidence retains parent allergen information via the taxonomy, without duplicating it on the entry', () => {
    const result = AllergenClassificationEntrySchema.parse({
      allergenId: 'shrimp',
      status: 'detected',
      evidence: [{ source: 'rule', ingredientRefs: [], matchedTerms: ['shrimp'] }],
    });
    expect(result.allergenId).toBe('shrimp');
    // The parent major/additional allergen is always recoverable from the
    // taxonomy — no information is lost by not repeating it on the entry.
    expect(ALLERGENS.get('shrimp')?.parentId).toBe('crustacean_shellfish');
  });
});
