import { describe, expect, it } from 'vitest';
import type { Ingredient } from '../../schemas/ingredient.ts';
import {
  canCombineIngredients,
  detectIngredientForm,
  haveCompatibleMeasurementDimensions,
  haveDistinctForms,
  haveSameCanonicalIngredient,
} from '../ingredientCompatibility.ts';

function makeIngredient(overrides: Partial<Ingredient> & { food: string }): Ingredient {
  return {
    id: overrides.id ?? 'ing-1',
    quantity: overrides.quantity ?? { kind: 'exact', amount: 1 },
    unit: overrides.unit,
    food: overrides.food,
    canonicalIngredientId: overrides.canonicalIngredientId,
    preparationNote: overrides.preparationNote,
    optional: overrides.optional ?? false,
    originalText: overrides.originalText ?? overrides.food,
  };
}

describe('haveSameCanonicalIngredient', () => {
  it('is true when both share the same canonicalIngredientId', () => {
    const a = makeIngredient({ food: 'garlic', canonicalIngredientId: 'garlic' });
    const b = makeIngredient({ food: 'fresh garlic', canonicalIngredientId: 'garlic' });
    expect(haveSameCanonicalIngredient(a, b)).toBe(true);
  });

  it('is false when the canonicalIngredientIds differ', () => {
    const a = makeIngredient({ food: 'garlic', canonicalIngredientId: 'garlic' });
    const b = makeIngredient({ food: 'onion', canonicalIngredientId: 'onion' });
    expect(haveSameCanonicalIngredient(a, b)).toBe(false);
  });

  it('is false when either ingredient has no canonicalIngredientId, even if the food text looks the same', () => {
    const a = makeIngredient({ food: 'garlic' });
    const b = makeIngredient({ food: 'garlic', canonicalIngredientId: 'garlic' });
    expect(haveSameCanonicalIngredient(a, b)).toBe(false);
    expect(haveSameCanonicalIngredient(a, a)).toBe(false);
  });
});

describe('haveCompatibleMeasurementDimensions', () => {
  it('is true for two mass units', () => {
    const a = makeIngredient({ food: 'flour', unit: 'gram' });
    const b = makeIngredient({ food: 'sugar', unit: 'kilogram' });
    expect(haveCompatibleMeasurementDimensions(a, b)).toBe(true);
  });

  it('is true for two volume units', () => {
    const a = makeIngredient({ food: 'milk', unit: 'cup' });
    const b = makeIngredient({ food: 'water', unit: 'milliliter' });
    expect(haveCompatibleMeasurementDimensions(a, b)).toBe(true);
  });

  it('is false for a mass unit and a volume unit', () => {
    const a = makeIngredient({ food: 'flour', unit: 'gram' });
    const b = makeIngredient({ food: 'milk', unit: 'cup' });
    expect(haveCompatibleMeasurementDimensions(a, b)).toBe(false);
  });

  it('is false when either unit is a count-dimension unit, even if both match', () => {
    const a = makeIngredient({ food: 'egg', unit: 'piece' });
    const b = makeIngredient({ food: 'egg', unit: 'piece' });
    expect(haveCompatibleMeasurementDimensions(a, b)).toBe(false);
  });

  it('is false when either ingredient has no unit', () => {
    const a = makeIngredient({ food: 'salt', quantity: { kind: 'to_taste' } });
    const b = makeIngredient({ food: 'salt', unit: 'gram' });
    expect(haveCompatibleMeasurementDimensions(a, b)).toBe(false);
  });
});

describe('detectIngredientForm', () => {
  it('detects a form implied by the food text alias', () => {
    const ingredient = makeIngredient({ food: 'ground cumin' });
    expect(detectIngredientForm(ingredient)).toBe('ground');
  });

  it('detects a form implied by the preparation note when the food text implies none', () => {
    const ingredient = makeIngredient({ food: 'basil', preparationNote: 'dried basil' });
    expect(detectIngredientForm(ingredient)).toBe('dried');
  });

  it('returns undefined when no form can be detected (unknown, not a guess)', () => {
    const ingredient = makeIngredient({ food: 'garlic' });
    expect(detectIngredientForm(ingredient)).toBeUndefined();
  });
});

describe('haveDistinctForms', () => {
  it('is true when both ingredients have a detected, differing form', () => {
    const a = makeIngredient({ food: 'fresh basil' });
    const b = makeIngredient({ food: 'dried basil' });
    expect(haveDistinctForms(a, b)).toBe(true);
  });

  it('is false when both have the same detected form', () => {
    const a = makeIngredient({ food: 'ground cumin' });
    const b = makeIngredient({ food: 'cumin powder' });
    expect(haveDistinctForms(a, b)).toBe(false);
  });

  it('is false (unknown, not distinct) when either ingredient has no detected form', () => {
    const a = makeIngredient({ food: 'cumin' });
    const b = makeIngredient({ food: 'dried basil' });
    expect(haveDistinctForms(a, b)).toBe(false);
  });
});

describe('canCombineIngredients', () => {
  it('is combinable when canonical ids match, dimensions match, and no distinct forms are detected', () => {
    const a = makeIngredient({ food: 'cumin seeds', canonicalIngredientId: 'cumin_seeds', unit: 'gram' });
    const b = makeIngredient({ food: 'cumin seeds', canonicalIngredientId: 'cumin_seeds', unit: 'kilogram' });
    expect(canCombineIngredients(a, b)).toEqual({ combinable: true });
  });

  it('is not combinable without a shared canonical ingredient reference, even with identical food text', () => {
    const a = makeIngredient({ food: 'flour', unit: 'gram' });
    const b = makeIngredient({ food: 'flour', unit: 'gram' });
    const result = canCombineIngredients(a, b);
    expect(result.combinable).toBe(false);
    expect(result.reason).toMatch(/canonical/);
  });

  it('is not combinable when measurement dimensions are incompatible', () => {
    const a = makeIngredient({ food: 'milk', canonicalIngredientId: 'milk', unit: 'cup' });
    const b = makeIngredient({ food: 'milk', canonicalIngredientId: 'milk', unit: 'gram' });
    const result = canCombineIngredients(a, b);
    expect(result.combinable).toBe(false);
    expect(result.reason).toMatch(/dimension/);
  });

  it('is not combinable when the two have distinct detected preparation forms', () => {
    const a = makeIngredient({ food: 'fresh basil', canonicalIngredientId: 'basil', unit: 'gram' });
    const b = makeIngredient({ food: 'dried basil', canonicalIngredientId: 'basil', unit: 'gram' });
    const result = canCombineIngredients(a, b);
    expect(result.combinable).toBe(false);
    expect(result.reason).toMatch(/form/);
  });
});
