import { describe, expect, it } from 'vitest';
import { RecipeSchema, RECIPE_STATUS_IDS } from '../recipe.ts';
import { makeValidPublishedRecipe } from '../../fixtures/recipeFixtures.ts';

describe('RecipeSchema — valid data', () => {
  it('accepts a complete, valid published recipe', () => {
    const result = RecipeSchema.safeParse(makeValidPublishedRecipe());
    expect(result.success).toBe(true);
  });

  it.each(['published', 'hidden', 'removed'] as const)('accepts publication state "%s"', (status) => {
    const result = RecipeSchema.safeParse(makeValidPublishedRecipe({ status }));
    expect(result.success).toBe(true);
  });

  it('rejects status "draft" (drafts use RecipeDraftSchema instead)', () => {
    const result = RecipeSchema.safeParse(makeValidPublishedRecipe({ status: 'draft' as never }));
    expect(result.success).toBe(false);
  });
});

describe('RecipeSchema — invalid / missing data', () => {
  it('rejects a missing title', () => {
    const recipe = makeValidPublishedRecipe();
    const { title: _title, ...withoutTitle } = recipe;
    expect(RecipeSchema.safeParse(withoutTitle).success).toBe(false);
  });

  it('rejects an empty title', () => {
    const result = RecipeSchema.safeParse(makeValidPublishedRecipe({ title: '' }));
    expect(result.success).toBe(false);
  });

  it('rejects a missing ingredient group list', () => {
    const recipe = makeValidPublishedRecipe();
    const { ingredientGroups: _ingredientGroups, ...rest } = recipe;
    expect(RecipeSchema.safeParse(rest).success).toBe(false);
  });

  it('rejects an empty ingredient group list', () => {
    const result = RecipeSchema.safeParse(makeValidPublishedRecipe({ ingredientGroups: [] }));
    expect(result.success).toBe(false);
  });

  it('rejects a missing instruction group list', () => {
    const recipe = makeValidPublishedRecipe();
    const { instructionGroups: _instructionGroups, ...rest } = recipe;
    expect(RecipeSchema.safeParse(rest).success).toBe(false);
  });

  it('rejects a missing source / rights attestation', () => {
    const recipe = makeValidPublishedRecipe();
    const { source: _source, ...rest } = recipe;
    expect(RecipeSchema.safeParse(rest).success).toBe(false);
  });

  it('rejects an unknown meal category id', () => {
    const result = RecipeSchema.safeParse(
      makeValidPublishedRecipe({ mealCategoryIds: ['elevenses' as never] }),
    );
    expect(result.success).toBe(false);
  });

  it('rejects an unknown cuisine id', () => {
    const result = RecipeSchema.safeParse(makeValidPublishedRecipe({ cuisineId: 'atlantean' as never }));
    expect(result.success).toBe(false);
  });

  it('rejects negative prep/cook/rest/total times', () => {
    const result = RecipeSchema.safeParse(
      makeValidPublishedRecipe({ times: { prepMinutes: -5 } }),
    );
    expect(result.success).toBe(false);
  });

  it('rejects zero or negative servings', () => {
    expect(RecipeSchema.safeParse(makeValidPublishedRecipe({ servings: { amount: 0 } })).success).toBe(false);
    expect(RecipeSchema.safeParse(makeValidPublishedRecipe({ servings: { amount: -2 } })).success).toBe(false);
  });

  it('rejects an unknown difficulty value', () => {
    const result = RecipeSchema.safeParse(makeValidPublishedRecipe({ difficulty: 'legendary' as never }));
    expect(result.success).toBe(false);
  });

  it('rejects an uppercase or non-kebab slug', () => {
    expect(RecipeSchema.safeParse(makeValidPublishedRecipe({ slug: 'Not A Slug' })).success).toBe(false);
  });

  it('rejects an unrecognized top-level field', () => {
    const recipe = makeValidPublishedRecipe();
    const polluted = { ...recipe, someRandomField: 'nope' };
    expect(RecipeSchema.safeParse(polluted).success).toBe(false);
  });

  it('propagates nested instruction-ordering errors', () => {
    const recipe = makeValidPublishedRecipe({
      instructionGroups: [
        {
          id: 'steps-1',
          instructions: [
            { id: 's1', step: 1, text: 'Chop.' },
            { id: 's2', step: 1, text: 'Sauté.' },
          ],
        },
      ],
    });
    expect(RecipeSchema.safeParse(recipe).success).toBe(false);
  });

  it('exposes every supported publication status', () => {
    expect(RECIPE_STATUS_IDS).toContain('draft');
    expect(RECIPE_STATUS_IDS).toContain('published');
    expect(RECIPE_STATUS_IDS).toContain('hidden');
    expect(RECIPE_STATUS_IDS).toContain('removed');
  });
});

describe('RecipeSchema — allergen evidence ingredientRefs referential integrity', () => {
  it('accepts an ingredientRef that matches a real ingredient id on the recipe', () => {
    const recipe = makeValidPublishedRecipe({
      allergenClassification: {
        statuses: [
          {
            allergenId: 'wheat',
            status: 'detected',
            evidence: [{ source: 'rule', ingredientRefs: ['ing-1'], matchedTerms: [] }],
          },
        ],
        celiacEvidence: [],
      },
    });
    expect(RecipeSchema.safeParse(recipe).success).toBe(true);
  });

  it('(regression) rejects a dangling ingredientRef that matches no ingredient on the recipe', () => {
    const recipe = makeValidPublishedRecipe({
      allergenClassification: {
        statuses: [
          {
            allergenId: 'wheat',
            status: 'detected',
            evidence: [{ source: 'rule', ingredientRefs: ['ing-does-not-exist'], matchedTerms: [] }],
          },
        ],
        celiacEvidence: [],
      },
    });
    const result = RecipeSchema.safeParse(recipe);
    expect(result.success).toBe(false);
  });

  it('is unaffected when evidence carries no ingredientRefs at all', () => {
    const recipe = makeValidPublishedRecipe({
      allergenClassification: {
        statuses: [{ allergenId: 'milk', status: 'unknown', evidence: [] }],
        celiacEvidence: [],
      },
    });
    expect(RecipeSchema.safeParse(recipe).success).toBe(true);
  });
});
