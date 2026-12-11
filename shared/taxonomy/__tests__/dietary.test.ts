import { describe, expect, it } from 'vitest';
import { isDietaryLifestyleId, DIETARY_LIFESTYLE_IDS } from '../dietaryLifestyle.ts';
import { isRecipeDietId, RECIPE_DIET_IDS } from '../recipeDietCompatibility.ts';
import { isReligiousDietId } from '../religiousDiet.ts';
import { isNutritionalPreferenceId } from '../nutritionalPreference.ts';
import { isIngredientRestrictionId } from '../ingredientRestriction.ts';

describe('dietary taxonomies', () => {
  it('pins the exact eight dietary lifestyle identifiers', () => {
    expect([...DIETARY_LIFESTYLE_IDS]).toEqual([
      'omnivore',
      'vegetarian',
      'non_vegetarian',
      'vegan',
      'eggetarian',
      'pescatarian',
      'jain',
      'flexitarian',
    ]);
  });

  it('pins the exact five recipe-level dietary compatibility identifiers', () => {
    expect([...RECIPE_DIET_IDS]).toEqual(['vegetarian', 'vegan', 'eggetarian', 'pescatarian', 'jain']);
  });

  it('every lifestyle excluded from recipe compatibility describes the eater, not the recipe', () => {
    const excluded = (DIETARY_LIFESTYLE_IDS as readonly string[]).filter(
      (id) => !(RECIPE_DIET_IDS as readonly string[]).includes(id),
    );
    // omnivore: "eats everything" is a trait of the person, not a property
    //   a recipe can satisfy or fail — every recipe is compatible with an
    //   omnivore, so it carries no classification information.
    // non_vegetarian: likewise describes the eater's own choice, not an
    //   attribute of the recipe (a recipe isn't "non_vegetarian" — it
    //   simply isn't vegetarian, which recipeDietCompatibility already
    //   captures via the "vegetarian" status itself).
    // flexitarian: by definition varies by occasion — docs/architecture.md
    //   §11.1 states explicitly it "shapes filtering and ranking, not
    //   recipe classifications," since no fixed recipe attribute
    //   corresponds to "sometimes vegetarian."
    expect(excluded.sort()).toEqual(['flexitarian', 'non_vegetarian', 'omnivore']);
  });

  it('flexitarian and omnivore are user lifestyles, not recipe diets', () => {
    expect(isDietaryLifestyleId('flexitarian')).toBe(true);
    expect(isDietaryLifestyleId('omnivore')).toBe(true);
    expect(isRecipeDietId('flexitarian')).toBe(false);
    expect(isRecipeDietId('omnivore')).toBe(false);
  });

  it('recipe diets are a strict subset of dietary lifestyles', () => {
    for (const id of RECIPE_DIET_IDS) {
      expect((DIETARY_LIFESTYLE_IDS as readonly string[]).includes(id)).toBe(true);
    }
  });

  it('recognizes halal and kosher as religious diets, not certifications', () => {
    expect(isReligiousDietId('halal')).toBe(true);
    expect(isReligiousDietId('kosher')).toBe(true);
    expect(isReligiousDietId('certified_kosher')).toBe(false);
  });

  it('recognizes nutritional preference ids', () => {
    expect(isNutritionalPreferenceId('keto')).toBe(true);
    expect(isNutritionalPreferenceId('low_carb')).toBe(true);
    expect(isNutritionalPreferenceId('made_up_diet')).toBe(false);
  });

  it('keeps egg-free and dairy-free independently configurable', () => {
    expect(isIngredientRestrictionId('egg_free')).toBe(true);
    expect(isIngredientRestrictionId('dairy_free')).toBe(true);
    expect(isIngredientRestrictionId('lactose_free')).toBe(true);
  });
});
