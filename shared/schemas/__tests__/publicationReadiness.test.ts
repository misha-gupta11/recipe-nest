import { describe, expect, it } from 'vitest';
import { evaluateStructuralPublicationReadiness, RecipeSchema } from '../recipe.ts';
import { makeIncompleteDraft, makeValidPublishedRecipe } from '../../fixtures/recipeFixtures.ts';

describe('evaluateStructuralPublicationReadiness', () => {
  it('reports not ready for a bare, untitled draft', () => {
    const result = evaluateStructuralPublicationReadiness(makeIncompleteDraft());
    expect(result.ready).toBe(false);
    expect(result.issues.length).toBeGreaterThan(0);
  });

  it('reports ready for a draft whose content matches a publication-ready recipe', () => {
    const published = makeValidPublishedRecipe();
    const asDraft = { ...published, status: 'draft' as const };
    const result = evaluateStructuralPublicationReadiness(asDraft);
    expect(result.ready).toBe(true);
    expect(result.issues).toEqual([]);
  });

  it('flags a missing rights attestation even when everything else is present', () => {
    const published = makeValidPublishedRecipe({
      source: { type: 'original', rightsAttestation: 'unknown' },
    });
    const asDraft = { ...published, status: 'draft' as const };
    const result = evaluateStructuralPublicationReadiness(asDraft);
    expect(result.ready).toBe(false);
    expect(result.issues.join(' ')).toMatch(/rights attestation/);
  });

  it('flags an ingredient group list where every group is empty', () => {
    const draft = makeIncompleteDraft({
      title: 'Soup',
      slug: 'soup',
      ingredientGroups: [],
      instructionGroups: [{ id: 'g1', instructions: [{ id: 's1', step: 1, text: 'Simmer.' }] }],
      source: { type: 'original', rightsAttestation: 'own_work' },
    });
    const result = evaluateStructuralPublicationReadiness(draft);
    expect(result.ready).toBe(false);
    expect(result.issues.join(' ')).toMatch(/ingredient/);
  });

  it('is structural only: a ready result is not, by itself, a valid published Recipe document', () => {
    // A draft can be "structurally ready" while still failing RecipeSchema
    // because its status is "draft" rather than "published" — proving that
    // readiness and authorization/parsing-as-published are different checks.
    const published = makeValidPublishedRecipe();
    const readyDraft = { ...published, status: 'draft' as const };

    expect(evaluateStructuralPublicationReadiness(readyDraft).ready).toBe(true);
    expect(RecipeSchema.safeParse(readyDraft).success).toBe(false);
  });
});
