import { describe, expect, it } from 'vitest';
import { INGREDIENT_FORM_IDS, INGREDIENT_FORMS, INGREDIENT_FORM_LIST, isIngredientFormId } from '../ingredientForm.ts';

describe('ingredient form taxonomy', () => {
  it('includes the documented forms', () => {
    for (const id of ['fresh', 'dried', 'whole', 'ground', 'raw', 'cooked', 'other']) {
      expect(isIngredientFormId(id)).toBe(true);
    }
  });

  it('has no duplicate ids', () => {
    expect(new Set(INGREDIENT_FORM_IDS).size).toBe(INGREDIENT_FORM_IDS.length);
  });

  it('has a map and list entry for every id', () => {
    for (const id of INGREDIENT_FORM_IDS) {
      expect(INGREDIENT_FORMS.get(id)?.id).toBe(id);
    }
    expect(INGREDIENT_FORM_LIST).toHaveLength(INGREDIENT_FORM_IDS.length);
  });

  it('rejects an unknown form id', () => {
    expect(isIngredientFormId('fermented')).toBe(false);
  });
});
