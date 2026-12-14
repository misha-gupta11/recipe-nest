import { describe, expect, it } from 'vitest';
import type { Ingredient } from '../../schemas/ingredient.ts';
import { resolveIngredientIdentity, isIdentityTrustedForFavorableConclusions } from '../ingredientIdentityResolution.ts';

function makeIngredient(overrides: Partial<Ingredient> & Pick<Ingredient, 'food'>): Ingredient {
  return {
    id: 'ing-1',
    quantity: { kind: 'exact', amount: 1 },
    optional: false,
    originalText: overrides.food,
    ...overrides,
  };
}

describe('resolveIngredientIdentity', () => {
  it('is "consistent" when there is no declared canonicalIngredientId and food resolves unambiguously', () => {
    const resolution = resolveIngredientIdentity(makeIngredient({ food: 'cilantro' }));
    expect(resolution.status).toBe('consistent');
    expect(resolution.candidateCanonicalIds).toEqual(['coriander_leaves']);
    expect(isIdentityTrustedForFavorableConclusions(resolution)).toBe(true);
  });

  it('is "consistent" when the declared canonicalIngredientId agrees with food (exact or alias)', () => {
    const resolution = resolveIngredientIdentity(makeIngredient({ food: 'besan', canonicalIngredientId: 'chickpea_flour' }));
    expect(resolution.status).toBe('consistent');
    expect(resolution.candidateCanonicalIds).toEqual(['chickpea_flour']);
  });

  it('(the Step 6 brief\'s worked example) detects a conflict: food "sugar" vs. declared canonicalIngredientId "salt"', () => {
    const resolution = resolveIngredientIdentity(makeIngredient({ food: 'sugar', canonicalIngredientId: 'salt' }));
    expect(resolution.status).toBe('conflict');
    expect(resolution.candidateCanonicalIds).toEqual(expect.arrayContaining(['salt', 'sugar']));
    expect(resolution.candidateCanonicalIds).toHaveLength(2);
    expect(isIdentityTrustedForFavorableConclusions(resolution)).toBe(false);
    expect(resolution.reason).toMatch(/differs from the declared/i);
  });

  it('never resolves a conflict with fuzzy/substring matching — "sugar-free syrup" does not quietly match "sugar"', () => {
    const resolution = resolveIngredientIdentity(makeIngredient({ food: 'sugar-free syrup', canonicalIngredientId: 'salt' }));
    // "sugar-free syrup" is not a registered exact/alias text at all, so this is unverifiable, not a conflict with "sugar".
    expect(resolution.status).toBe('unverifiable');
  });

  it('is "ambiguous" when food resolves to a registered ambiguous alias (no declared id)', () => {
    const resolution = resolveIngredientIdentity(makeIngredient({ food: 'spring onion' }));
    expect(resolution.status).toBe('ambiguous');
    expect(resolution.candidateCanonicalIds).toEqual(expect.arrayContaining(['scallion', 'onion']));
    expect(isIdentityTrustedForFavorableConclusions(resolution)).toBe(false);
  });

  it('is "ambiguous" when food is ambiguous and the declared id is one of the candidates — never silently picked', () => {
    const resolution = resolveIngredientIdentity(makeIngredient({ food: 'spring onion', canonicalIngredientId: 'onion' }));
    expect(resolution.status).toBe('ambiguous');
    expect(resolution.candidateCanonicalIds).toEqual(expect.arrayContaining(['scallion', 'onion']));
    expect(isIdentityTrustedForFavorableConclusions(resolution)).toBe(false);
  });

  it('is "unverifiable" when a canonicalIngredientId is declared but food does not resolve to anything known', () => {
    const resolution = resolveIngredientIdentity(makeIngredient({ food: "grandma's secret spice mix", canonicalIngredientId: 'turmeric' }));
    expect(resolution.status).toBe('unverifiable');
    expect(resolution.candidateCanonicalIds).toEqual(['turmeric']);
    expect(isIdentityTrustedForFavorableConclusions(resolution)).toBe(false);
  });

  it('is "unresolved" when there is no declared id and food does not resolve to anything known', () => {
    const resolution = resolveIngredientIdentity(makeIngredient({ food: 'mystery pantry item #7' }));
    expect(resolution.status).toBe('unresolved');
    expect(resolution.candidateCanonicalIds).toEqual([]);
  });

  it('preserves the original food text and declared id exactly, never rewriting them', () => {
    const resolution = resolveIngredientIdentity(makeIngredient({ food: 'Sugar', canonicalIngredientId: 'salt', id: 'ing-42' }));
    expect(resolution.ingredientId).toBe('ing-42');
    expect(resolution.originalFoodText).toBe('Sugar');
    expect(resolution.declaredCanonicalIngredientId).toBe('salt');
  });

  describe('form inconsistency', () => {
    it('detects food vs. preparationNote implying two different forms', () => {
      const resolution = resolveIngredientIdentity(
        makeIngredient({ food: 'whole cumin', preparationNote: 'ground cumin', canonicalIngredientId: 'cumin_seeds' }),
      );
      expect(resolution.formInconsistency).toBe(true);
    });

    it('does not flag a form inconsistency when the form is undetected on either side (never guessing)', () => {
      const resolution = resolveIngredientIdentity(
        makeIngredient({ food: 'cumin seeds', preparationNote: 'finely chopped', canonicalIngredientId: 'cumin_seeds' }),
      );
      expect(resolution.formInconsistency).toBe(false);
    });

    it('does not flag a form inconsistency when both sides agree', () => {
      const resolution = resolveIngredientIdentity(
        makeIngredient({ food: 'ground cumin', preparationNote: 'cumin powder', canonicalIngredientId: 'cumin_seeds' }),
      );
      expect(resolution.formInconsistency).toBe(false);
    });

    it('is false when there is no preparationNote at all', () => {
      const resolution = resolveIngredientIdentity(makeIngredient({ food: 'ground cumin' }));
      expect(resolution.formInconsistency).toBe(false);
    });
  });
});
