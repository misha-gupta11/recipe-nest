import { describe, expect, it } from 'vitest';
import { RecipeDraftSchema } from '../recipe.ts';
import { makeIncompleteDraft } from '../../fixtures/recipeFixtures.ts';

describe('RecipeDraftSchema', () => {
  it('accepts a minimal, incomplete draft with no ingredients or instructions yet', () => {
    const result = RecipeDraftSchema.safeParse(makeIncompleteDraft());
    expect(result.success).toBe(true);
  });

  it('accepts a draft with no title at all', () => {
    const draft = makeIncompleteDraft({ title: undefined });
    expect(RecipeDraftSchema.safeParse(draft).success).toBe(true);
  });

  it('still requires the envelope fields (id, contributor, timestamps)', () => {
    const draft = makeIncompleteDraft();
    const { id: _id, ...withoutId } = draft;
    expect(RecipeDraftSchema.safeParse(withoutId).success).toBe(false);
  });

  it('rejects a draft with status other than "draft"', () => {
    const draft = makeIncompleteDraft();
    expect(RecipeDraftSchema.safeParse({ ...draft, status: 'published' }).success).toBe(false);
  });

  it('still validates provided content fields, even though they are optional', () => {
    const draft = makeIncompleteDraft({ cuisineId: 'atlantean' as never });
    expect(RecipeDraftSchema.safeParse(draft).success).toBe(false);
  });

  it('never invents ingredients or instructions when they are absent', () => {
    const result = RecipeDraftSchema.parse(makeIncompleteDraft());
    expect(result.ingredientGroups).toBeUndefined();
    expect(result.instructionGroups).toBeUndefined();
  });

  it('defers ingredientRef referential validation (documented, not a defect): a dangling ref is allowed on a draft', () => {
    const draft = makeIncompleteDraft({
      allergenClassification: {
        statuses: [
          {
            allergenId: 'wheat',
            status: 'detected',
            evidence: [{ source: 'rule', ingredientRefs: ['refers-to-nothing-yet'], matchedTerms: [] }],
          },
        ],
        celiacEvidence: [],
      },
    });
    expect(RecipeDraftSchema.safeParse(draft).success).toBe(true);
  });
});
