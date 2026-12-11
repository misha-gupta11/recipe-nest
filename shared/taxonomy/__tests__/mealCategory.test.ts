import { describe, expect, it } from 'vitest';
import { isMealCategoryId, MEAL_CATEGORY_LIST } from '../mealCategory.ts';

describe('mealCategory taxonomy', () => {
  it('recognizes a known id', () => {
    expect(isMealCategoryId('breakfast')).toBe(true);
  });

  it('rejects an unknown id', () => {
    expect(isMealCategoryId('elevenses')).toBe(false);
  });

  it('every entry has a non-empty label', () => {
    for (const entry of MEAL_CATEGORY_LIST) {
      expect(entry.label.length).toBeGreaterThan(0);
    }
  });
});
