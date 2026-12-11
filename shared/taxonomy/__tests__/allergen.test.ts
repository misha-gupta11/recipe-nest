import { describe, expect, it } from 'vitest';
import {
  ALLERGENS,
  isAllergenId,
  isAllergenReference,
  MAJOR_ALLERGEN_IDS,
  CUSTOM_ALLERGEN_PREFIX,
} from '../allergen.ts';

describe('allergen taxonomy', () => {
  it('includes all nine major US allergens', () => {
    expect(MAJOR_ALLERGEN_IDS).toHaveLength(9);
    for (const id of [
      'milk',
      'eggs',
      'peanuts',
      'tree_nuts',
      'wheat',
      'soy',
      'fish',
      'crustacean_shellfish',
      'sesame',
    ]) {
      expect(isAllergenId(id)).toBe(true);
    }
  });

  it('supports individual tree nut, fish and shellfish subtypes', () => {
    expect(ALLERGENS.get('almond')?.parentId).toBe('tree_nuts');
    expect(ALLERGENS.get('salmon')?.parentId).toBe('fish');
    expect(ALLERGENS.get('shrimp')?.parentId).toBe('crustacean_shellfish');
  });

  it('rejects an unknown allergen id', () => {
    expect(isAllergenId('kryptonite')).toBe(false);
  });

  it('accepts a well-formed custom allergen reference', () => {
    expect(isAllergenReference(`${CUSTOM_ALLERGEN_PREFIX}dragon_fruit`)).toBe(true);
  });

  it('rejects an empty custom allergen reference', () => {
    expect(isAllergenReference(CUSTOM_ALLERGEN_PREFIX)).toBe(false);
  });

  it('rejects a plain unknown string as a reference', () => {
    expect(isAllergenReference('not_a_real_allergen')).toBe(false);
  });
});
