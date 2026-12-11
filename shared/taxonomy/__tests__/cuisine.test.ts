import { describe, expect, it } from 'vitest';
import { CUISINES, isCuisineId } from '../cuisine.ts';

describe('cuisine taxonomy', () => {
  it('recognizes required top-level cuisines', () => {
    for (const id of [
      'indian',
      'nepali',
      'pakistani',
      'bangladeshi',
      'sri_lankan',
      'chinese',
      'japanese',
      'korean',
      'thai',
      'vietnamese',
      'other_southeast_asian',
      'middle_eastern',
      'african',
      'european',
      'north_american',
      'latin_american',
      'caribbean',
      'regional',
      'fusion',
      'other',
      'unknown',
    ]) {
      expect(isCuisineId(id)).toBe(true);
    }
  });

  it('rejects an unknown cuisine id', () => {
    expect(isCuisineId('atlantean')).toBe(false);
  });

  it('every regional subcategory references a valid parent', () => {
    for (const entry of CUISINES.values()) {
      if (entry.parentId !== undefined) {
        expect(CUISINES.has(entry.parentId)).toBe(true);
      }
    }
  });

  it('does not force classification when only broad buckets are known', () => {
    expect(isCuisineId('unknown')).toBe(true);
    expect(isCuisineId('other')).toBe(true);
  });
});
