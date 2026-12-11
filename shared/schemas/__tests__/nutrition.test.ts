import { describe, expect, it } from 'vitest';
import { NutritionFactsSchema, RecipeNutritionSchema } from '../nutrition.ts';

describe('NutritionFactsSchema', () => {
  it('accepts a facts object with only some nutrients known', () => {
    const result = NutritionFactsSchema.parse({
      calories: { amount: 200, unit: 'kcal' },
      source: 'calculated_from_ingredients',
      isEstimated: true,
    });
    expect(result.calories).toEqual({ amount: 200, unit: 'kcal' });
    expect(result.protein).toBeUndefined();
  });

  it('never defaults a missing nutrient to zero', () => {
    const result = NutritionFactsSchema.parse({ source: 'unknown', isEstimated: false });
    expect(result.calories).toBeUndefined();
    expect(result.sodium).toBeUndefined();
    expect('calories' in result).toBe(false);
  });

  it('requires a unit alongside every nutrient amount', () => {
    expect(() =>
      NutritionFactsSchema.parse({
        calories: { amount: 200 },
        source: 'unknown',
        isEstimated: false,
      }),
    ).toThrow();
  });

  it('rejects a negative nutrient amount', () => {
    expect(() =>
      NutritionFactsSchema.parse({
        calories: { amount: -1, unit: 'kcal' },
        source: 'unknown',
        isEstimated: false,
      }),
    ).toThrow();
  });

  it('supports optional micronutrients', () => {
    const result = NutritionFactsSchema.parse({
      source: 'nutrition_label',
      isEstimated: false,
      micronutrients: [{ id: 'vitamin_c', label: 'Vitamin C', amount: 10, unit: 'mg' }],
    });
    expect(result.micronutrients).toHaveLength(1);
  });

  it('(regression) rejects a mass unit for calories', () => {
    expect(() =>
      NutritionFactsSchema.parse({ calories: { amount: 200, unit: 'g' }, source: 'unknown', isEstimated: false }),
    ).toThrow();
  });

  it('(regression) rejects an arbitrary, non-nutritional unit string', () => {
    expect(() =>
      NutritionFactsSchema.parse({ calories: { amount: 1, unit: 'banana' }, source: 'unknown', isEstimated: false }),
    ).toThrow();
    expect(() =>
      NutritionFactsSchema.parse({ protein: { amount: 1, unit: 'banana' }, source: 'unknown', isEstimated: false }),
    ).toThrow();
  });

  it('(regression) accepts kJ for calories and mg for sodium/cholesterol', () => {
    const result = NutritionFactsSchema.parse({
      calories: { amount: 800, unit: 'kJ' },
      sodium: { amount: 400, unit: 'mg' },
      cholesterol: { amount: 10, unit: 'mg' },
      source: 'unknown',
      isEstimated: false,
    });
    expect(result.calories?.unit).toBe('kJ');
    expect(result.sodium?.unit).toBe('mg');
  });

  it('(regression) rejects an energy unit on a mass-based macronutrient', () => {
    expect(() =>
      NutritionFactsSchema.parse({ protein: { amount: 10, unit: 'kcal' }, source: 'unknown', isEstimated: false }),
    ).toThrow();
  });

  it('(regression) rejects a non-nutritional unit on a micronutrient', () => {
    expect(() =>
      NutritionFactsSchema.parse({
        source: 'unknown',
        isEstimated: false,
        micronutrients: [{ id: 'iron', label: 'Iron', amount: 2, unit: 'banana' }],
      }),
    ).toThrow();
  });
});

describe('RecipeNutritionSchema', () => {
  it('supports per-serving, per-recipe and per-100g independently', () => {
    const result = RecipeNutritionSchema.parse({
      perServing: { calories: { amount: 200, unit: 'kcal' }, source: 'unknown', isEstimated: false },
      per100g: { calories: { amount: 350, unit: 'kcal' }, source: 'unknown', isEstimated: false },
    });
    expect(result.perServing).toBeDefined();
    expect(result.per100g).toBeDefined();
    expect(result.perRecipe).toBeUndefined();
  });

  it('accepts a fully unknown nutrition object', () => {
    expect(RecipeNutritionSchema.parse({})).toEqual({});
  });
});
