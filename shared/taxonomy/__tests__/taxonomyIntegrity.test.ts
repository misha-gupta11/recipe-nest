import { describe, expect, it } from 'vitest';
import { MEAL_CATEGORY_IDS } from '../mealCategory.ts';
import { CUISINE_IDS } from '../cuisine.ts';
import { DIETARY_LIFESTYLE_IDS } from '../dietaryLifestyle.ts';
import { RECIPE_DIET_IDS } from '../recipeDietCompatibility.ts';
import { NUTRITIONAL_PREFERENCE_IDS } from '../nutritionalPreference.ts';
import { INGREDIENT_RESTRICTION_IDS } from '../ingredientRestriction.ts';
import { RELIGIOUS_DIET_IDS } from '../religiousDiet.ts';
import { ALLERGEN_IDS, MAJOR_ALLERGEN_IDS, ADDITIONAL_ALLERGEN_IDS, ALLERGEN_SUBTYPE_IDS } from '../allergen.ts';
import { INTOLERANCE_IDS } from '../intolerance.ts';
import { COOKING_METHOD_IDS } from '../cookingMethod.ts';
import { EQUIPMENT_IDS } from '../equipment.ts';
import { INGREDIENT_CATEGORY_IDS } from '../ingredientCategory.ts';
import { INGREDIENT_FORM_IDS } from '../ingredientForm.ts';

const TAXONOMIES: Record<string, readonly string[]> = {
  mealCategory: MEAL_CATEGORY_IDS,
  cuisine: CUISINE_IDS,
  dietaryLifestyle: DIETARY_LIFESTYLE_IDS,
  recipeDiet: RECIPE_DIET_IDS,
  nutritionalPreference: NUTRITIONAL_PREFERENCE_IDS,
  ingredientRestriction: INGREDIENT_RESTRICTION_IDS,
  religiousDiet: RELIGIOUS_DIET_IDS,
  allergen: ALLERGEN_IDS,
  intolerance: INTOLERANCE_IDS,
  cookingMethod: COOKING_METHOD_IDS,
  equipment: EQUIPMENT_IDS,
  ingredientCategory: INGREDIENT_CATEGORY_IDS,
  ingredientForm: INGREDIENT_FORM_IDS,
};

describe('taxonomy identifier uniqueness', () => {
  for (const [name, ids] of Object.entries(TAXONOMIES)) {
    it(`${name} has no duplicate ids`, () => {
      expect(new Set(ids).size).toBe(ids.length);
    });

    it(`${name} is non-empty`, () => {
      expect(ids.length).toBeGreaterThan(0);
    });
  }

  it('allergen major/additional/subtype groups do not overlap each other', () => {
    const major = new Set<string>(MAJOR_ALLERGEN_IDS);
    const additional = new Set<string>(ADDITIONAL_ALLERGEN_IDS);
    const subtype = new Set<string>(ALLERGEN_SUBTYPE_IDS);

    for (const id of major) expect(additional.has(id)).toBe(false);
    for (const id of major) expect(subtype.has(id)).toBe(false);
    for (const id of additional) expect(subtype.has(id)).toBe(false);
  });
});
