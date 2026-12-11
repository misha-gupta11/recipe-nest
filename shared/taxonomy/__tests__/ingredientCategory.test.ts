import { describe, expect, it } from 'vitest';
import { INGREDIENT_CATEGORY_IDS, INGREDIENT_CATEGORIES, INGREDIENT_CATEGORY_LIST, isIngredientCategoryId } from '../ingredientCategory.ts';

describe('ingredient category taxonomy', () => {
  it('includes all twenty named categories', () => {
    expect(INGREDIENT_CATEGORY_IDS).toHaveLength(20);
    for (const id of [
      'vegetables',
      'fruits',
      'herbs',
      'spices',
      'grains',
      'rice',
      'flours',
      'pulses_and_legumes',
      'nuts_and_seeds',
      'dairy',
      'eggs',
      'meat',
      'poultry',
      'fish_and_seafood',
      'oils_and_fats',
      'sweeteners',
      'sauces_and_condiments',
      'baking',
      'beverages',
      'packaged_and_composite',
    ]) {
      expect(isIngredientCategoryId(id)).toBe(true);
    }
  });

  it('has no duplicate ids', () => {
    expect(new Set(INGREDIENT_CATEGORY_IDS).size).toBe(INGREDIENT_CATEGORY_IDS.length);
  });

  it('has a map and list entry for every id', () => {
    for (const id of INGREDIENT_CATEGORY_IDS) {
      expect(INGREDIENT_CATEGORIES.get(id)?.id).toBe(id);
    }
    expect(INGREDIENT_CATEGORY_LIST).toHaveLength(INGREDIENT_CATEGORY_IDS.length);
  });

  it('rejects an unknown category id', () => {
    expect(isIngredientCategoryId('condiments_of_the_future')).toBe(false);
  });
});
