import { describe, expect, it } from 'vitest';
import {
  DietaryEvidenceSchema,
  RecipeDietTagSchema,
  RecipeFreeFromTagSchema,
  RecipeReligiousTagSchema,
  RecipeDietaryClassificationSchema,
} from '../dietaryClassification.ts';

describe('RecipeDietTagSchema / RecipeFreeFromTagSchema / RecipeReligiousTagSchema', () => {
  it('accepts a bare Step 4/5-shaped tag with no evidence, classifiedAt or classificationVersion (backward compatibility)', () => {
    const dietResult = RecipeDietTagSchema.parse({ dietId: 'vegan', status: 'compatible' });
    expect(dietResult.evidence).toEqual([]);
    expect(dietResult.classifiedAt).toBeUndefined();
    expect(dietResult.classificationVersion).toBeUndefined();

    const freeFromResult = RecipeFreeFromTagSchema.parse({ restrictionId: 'gluten_free', status: 'compatible' });
    expect(freeFromResult.evidence).toEqual([]);

    const religiousResult = RecipeReligiousTagSchema.parse({ religionId: 'halal', status: 'unknown' });
    expect(religiousResult.evidence).toEqual([]);
  });

  it('accepts structured evidence (Phase 0 Step 6, additive)', () => {
    const result = RecipeDietTagSchema.parse({
      dietId: 'vegetarian',
      status: 'not_compatible',
      evidence: [{ source: 'rule', ingredientRefs: ['ing-1'], matchedTerms: ['chicken'] }],
      classifiedAt: 1700000000000,
      classificationVersion: 1,
    });
    expect(result.evidence).toHaveLength(1);
    expect(result.evidence[0]).toMatchObject({ source: 'rule', ingredientRefs: ['ing-1'] });
  });

  it('rejects an evidence entry with an invalid source', () => {
    expect(() =>
      DietaryEvidenceSchema.parse({ source: 'guess', ingredientRefs: [], matchedTerms: [] }),
    ).toThrow();
  });

  it('rejects unknown extra fields (strictObject)', () => {
    expect(() => RecipeDietTagSchema.parse({ dietId: 'vegan', status: 'compatible', extra: true })).toThrow();
  });
});

describe('RecipeDietaryClassificationSchema', () => {
  it('still defaults every list to empty, meaning "not yet classified"', () => {
    const result = RecipeDietaryClassificationSchema.parse({});
    expect(result).toEqual({
      lifestyleCompatibility: [],
      nutritionalTags: [],
      freeFrom: [],
      religiousCompatibility: [],
    });
  });
});
