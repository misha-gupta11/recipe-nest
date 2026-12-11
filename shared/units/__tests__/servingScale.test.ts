import { describe, expect, it } from 'vitest';
import type { IngredientGroup } from '../../schemas/ingredient.ts';
import { scaleIngredientGroups } from '../servingScale.ts';

function makeGroups(): IngredientGroup[] {
  return [
    {
      id: 'g1',
      title: 'Main',
      ingredients: [
        {
          id: 'ing-flour',
          quantity: { kind: 'exact', amount: 2 },
          unit: 'cup',
          food: 'flour',
          canonicalIngredientId: undefined,
          preparationNote: 'sifted',
          optional: false,
          originalText: '2 cups flour',
        },
        {
          id: 'ing-eggs',
          quantity: { kind: 'exact', amount: 2 },
          food: 'eggs',
          optional: false,
          originalText: '2 eggs',
        },
        {
          id: 'ing-salt',
          quantity: { kind: 'to_taste' },
          food: 'salt',
          optional: false,
          originalText: 'salt to taste',
        },
        {
          id: 'ing-sugar-range',
          quantity: { kind: 'range', minAmount: 1, maxAmount: 2 },
          unit: 'tablespoon',
          food: 'sugar',
          optional: true,
          originalText: '1-2 tbsp sugar',
        },
        {
          id: 'ing-vanilla-fraction',
          quantity: { kind: 'fraction', numerator: 1, denominator: 2 },
          unit: 'teaspoon',
          food: 'vanilla extract',
          optional: false,
          originalText: '1/2 tsp vanilla extract',
        },
      ],
    },
  ];
}

describe('scaleIngredientGroups', () => {
  it('scales an exact quantity proportionally', () => {
    const result = scaleIngredientGroups(makeGroups(), 4, 8);
    expect(result.type).toBe('scaled');
    if (result.type === 'scaled') {
      const flour = result.ingredientGroups[0].ingredients.find((ingredient) => ingredient.id === 'ing-flour');
      expect(flour?.quantity).toEqual({ kind: 'exact', amount: 4 });
    }
  });

  it('scales a fraction quantity to an exact decimal, never re-fractionalized', () => {
    const result = scaleIngredientGroups(makeGroups(), 4, 8);
    expect(result.type).toBe('scaled');
    if (result.type === 'scaled') {
      const vanilla = result.ingredientGroups[0].ingredients.find((ingredient) => ingredient.id === 'ing-vanilla-fraction');
      expect(vanilla?.quantity).toEqual({ kind: 'exact', amount: 1 });
    }
  });

  it('scales both bounds of a range quantity', () => {
    const result = scaleIngredientGroups(makeGroups(), 4, 8);
    expect(result.type).toBe('scaled');
    if (result.type === 'scaled') {
      const sugar = result.ingredientGroups[0].ingredients.find((ingredient) => ingredient.id === 'ing-sugar-range');
      expect(sugar?.quantity).toEqual({ kind: 'range', minAmount: 2, maxAmount: 4 });
    }
  });

  it('passes through to_taste, as_needed and unspecified quantities unchanged', () => {
    const result = scaleIngredientGroups(makeGroups(), 4, 8);
    expect(result.type).toBe('scaled');
    if (result.type === 'scaled') {
      const salt = result.ingredientGroups[0].ingredients.find((ingredient) => ingredient.id === 'ing-salt');
      expect(salt?.quantity).toEqual({ kind: 'to_taste' });
    }
  });

  it('preserves ingredient ids, units, preparation notes and original text', () => {
    const result = scaleIngredientGroups(makeGroups(), 4, 8);
    expect(result.type).toBe('scaled');
    if (result.type === 'scaled') {
      const flour = result.ingredientGroups[0].ingredients.find((ingredient) => ingredient.id === 'ing-flour');
      expect(flour?.unit).toBe('cup');
      expect(flour?.preparationNote).toBe('sifted');
      expect(flour?.originalText).toBe('2 cups flour');
    }
  });

  it('preserves the optional flag', () => {
    const result = scaleIngredientGroups(makeGroups(), 4, 8);
    expect(result.type).toBe('scaled');
    if (result.type === 'scaled') {
      const sugar = result.ingredientGroups[0].ingredients.find((ingredient) => ingredient.id === 'ing-sugar-range');
      expect(sugar?.optional).toBe(true);
    }
  });

  it('preserves group ids and titles', () => {
    const result = scaleIngredientGroups(makeGroups(), 4, 8);
    expect(result.type).toBe('scaled');
    if (result.type === 'scaled') {
      expect(result.ingredientGroups[0].id).toBe('g1');
      expect(result.ingredientGroups[0].title).toBe('Main');
    }
  });

  it('never mutates the original recipe', () => {
    const originalGroups = makeGroups();
    const snapshotBefore = JSON.parse(JSON.stringify(originalGroups));
    scaleIngredientGroups(originalGroups, 4, 8);
    expect(originalGroups).toEqual(snapshotBefore);
  });

  it('flags a count-style ingredient (no unit) that scales to a non-integer amount, without rounding it', () => {
    const result = scaleIngredientGroups(makeGroups(), 4, 6);
    expect(result.type).toBe('scaled');
    if (result.type === 'scaled') {
      const eggs = result.ingredientGroups[0].ingredients.find((ingredient) => ingredient.id === 'ing-eggs');
      expect(eggs?.quantity).toEqual({ kind: 'exact', amount: 3 });
      expect(result.advisories).toHaveLength(0);
    }
  });

  it('raises an advisory, with the unrounded value, when scaling makes a count-style ingredient non-integer', () => {
    const result = scaleIngredientGroups(makeGroups(), 4, 5);
    expect(result.type).toBe('scaled');
    if (result.type === 'scaled') {
      const eggs = result.ingredientGroups[0].ingredients.find((ingredient) => ingredient.id === 'ing-eggs');
      expect(eggs?.quantity).toEqual({ kind: 'exact', amount: 2.5 });
      expect(result.advisories).toEqual([{ ingredientId: 'ing-eggs', scaledAmount: 2.5, reason: 'non_integer_count' }]);
    }
  });

  it('does not raise an advisory for an ingredient that has a unit, even when it scales to a non-integer', () => {
    const result = scaleIngredientGroups(makeGroups(), 4, 5);
    expect(result.type).toBe('scaled');
    if (result.type === 'scaled') {
      expect(result.advisories.some((advisory) => advisory.ingredientId === 'ing-flour')).toBe(false);
    }
  });

  it('returns unsupported when the original servings are unknown', () => {
    expect(scaleIngredientGroups(makeGroups(), undefined, 8)).toEqual({ type: 'unsupported', reason: 'unknown_original_servings' });
  });

  it('returns unsupported for an invalid (zero, negative or non-finite) original serving count', () => {
    expect(scaleIngredientGroups(makeGroups(), 0, 8)).toEqual({ type: 'unsupported', reason: 'invalid_original_servings' });
    expect(scaleIngredientGroups(makeGroups(), -2, 8)).toEqual({ type: 'unsupported', reason: 'invalid_original_servings' });
    expect(scaleIngredientGroups(makeGroups(), Number.NaN, 8)).toEqual({ type: 'unsupported', reason: 'invalid_original_servings' });
  });

  it('returns unsupported for an invalid (zero, negative or non-finite) target serving count', () => {
    expect(scaleIngredientGroups(makeGroups(), 4, 0)).toEqual({ type: 'unsupported', reason: 'invalid_target_servings' });
    expect(scaleIngredientGroups(makeGroups(), 4, -1)).toEqual({ type: 'unsupported', reason: 'invalid_target_servings' });
    expect(scaleIngredientGroups(makeGroups(), 4, Number.POSITIVE_INFINITY)).toEqual({
      type: 'unsupported',
      reason: 'invalid_target_servings',
    });
  });

  it('returns unsupported, rather than an Infinity amount, when the scale factor overflows a quantity', () => {
    const overflowGroups: IngredientGroup[] = [
      {
        id: 'g1',
        ingredients: [
          {
            id: 'ing-overflow',
            quantity: { kind: 'exact', amount: Number.MAX_VALUE },
            unit: 'gram',
            food: 'flour',
            optional: false,
            originalText: 'a lot of flour',
          },
        ],
      },
    ];
    expect(scaleIngredientGroups(overflowGroups, 1, 1e10)).toEqual({
      type: 'unsupported',
      reason: 'non_finite_scaled_amount',
    });
  });

  it('supports scaling down as well as up', () => {
    const result = scaleIngredientGroups(makeGroups(), 8, 4);
    expect(result.type).toBe('scaled');
    if (result.type === 'scaled') {
      const flour = result.ingredientGroups[0].ingredients.find((ingredient) => ingredient.id === 'ing-flour');
      expect(flour?.quantity).toEqual({ kind: 'exact', amount: 1 });
    }
  });

  it('supports multiple ingredient groups independently', () => {
    const groups: IngredientGroup[] = [
      ...makeGroups(),
      {
        id: 'g2',
        title: 'Topping',
        ingredients: [
          {
            id: 'ing-cinnamon',
            quantity: { kind: 'exact', amount: 1 },
            unit: 'teaspoon',
            food: 'cinnamon',
            optional: false,
            originalText: '1 tsp cinnamon',
          },
        ],
      },
    ];
    const result = scaleIngredientGroups(groups, 4, 8);
    expect(result.type).toBe('scaled');
    if (result.type === 'scaled') {
      expect(result.ingredientGroups).toHaveLength(2);
      const cinnamon = result.ingredientGroups[1].ingredients.find((ingredient) => ingredient.id === 'ing-cinnamon');
      expect(cinnamon?.quantity).toEqual({ kind: 'exact', amount: 2 });
    }
  });
});
