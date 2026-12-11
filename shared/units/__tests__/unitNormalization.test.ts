import { describe, expect, it } from 'vitest';
import { normalizeUnitLabel } from '../unitNormalization.ts';

describe('normalizeUnitLabel', () => {
  it.each([
    ['g', 'gram'],
    ['gram', 'gram'],
    ['grams', 'gram'],
    ['kg', 'kilogram'],
    ['kilogram', 'kilogram'],
    ['kilograms', 'kilogram'],
    ['tsp', 'teaspoon'],
    ['teaspoon', 'teaspoon'],
    ['teaspoons', 'teaspoon'],
    ['tbsp', 'tablespoon'],
    ['tablespoon', 'tablespoon'],
    ['tablespoons', 'tablespoon'],
    ['ml', 'milliliter'],
    ['mL', 'milliliter'],
    ['milliliter', 'milliliter'],
  ])('normalizes "%s" to %s', (label, expectedUnitId) => {
    const result = normalizeUnitLabel(label);
    expect(result.type === 'exact' || result.type === 'alias').toBe(true);
    if (result.type === 'exact' || result.type === 'alias') {
      expect(result.unitId).toBe(expectedUnitId);
    }
  });

  it('normalizes "oz" and "ounce(s)" to the MASS ounce, by documented convention', () => {
    for (const label of ['oz', 'ounce', 'ounces']) {
      const result = normalizeUnitLabel(label);
      expect(result.type === 'exact' || result.type === 'alias').toBe(true);
      if (result.type === 'exact' || result.type === 'alias') {
        expect(result.unitId).toBe('ounce');
      }
    }
  });

  it('normalizes "fl oz" and "fluid ounce(s)" to the fluid ounce, distinct from the mass ounce', () => {
    for (const label of ['fl oz', 'fluid ounce', 'fluid ounces']) {
      const result = normalizeUnitLabel(label);
      expect(result.type === 'exact' || result.type === 'alias').toBe(true);
      if (result.type === 'exact' || result.type === 'alias') {
        expect(result.unitId).toBe('fluid_ounce_us');
      }
    }
  });

  it('returns ambiguous for bare "cup"/"cups" rather than guessing US or metric', () => {
    for (const label of ['cup', 'cups', 'Cup']) {
      const result = normalizeUnitLabel(label);
      expect(result.type).toBe('ambiguous');
      if (result.type === 'ambiguous') {
        expect(result.candidateUnitIds).toEqual(['cup_us', 'cup_metric']);
        expect(result.note).toBeDefined();
      }
    }
  });

  it('resolves "US cup" and "metric cup" unambiguously', () => {
    const usCup = normalizeUnitLabel('US cup');
    const metricCup = normalizeUnitLabel('metric cup');
    expect(usCup).toMatchObject({ unitId: 'cup_us' });
    expect(metricCup).toMatchObject({ unitId: 'cup_metric' });
  });

  it('treats uppercase "T" as tablespoon and lowercase "t" as teaspoon (case-sensitive shorthand)', () => {
    expect(normalizeUnitLabel('T')).toMatchObject({ type: 'alias', unitId: 'tablespoon' });
    expect(normalizeUnitLabel('t')).toMatchObject({ type: 'alias', unitId: 'teaspoon' });
  });

  it('is case-insensitive for everything other than the single-letter T/t shorthand', () => {
    expect(normalizeUnitLabel('GRAM')).toMatchObject({ unitId: 'gram' });
    expect(normalizeUnitLabel('Tbsp')).toMatchObject({ unitId: 'tablespoon' });
  });

  it('strips periods used as abbreviation punctuation', () => {
    expect(normalizeUnitLabel('tsp.')).toMatchObject({ unitId: 'teaspoon' });
  });

  it('normalizes internal whitespace', () => {
    expect(normalizeUnitLabel('  fl   oz  ')).toMatchObject({ unitId: 'fluid_ounce_us' });
  });

  it('returns unknown for an unrecognized label, never a guess', () => {
    expect(normalizeUnitLabel('smidgen').type).toBe('unknown');
  });

  it('returns unknown for empty or whitespace-only input', () => {
    expect(normalizeUnitLabel('').type).toBe('unknown');
    expect(normalizeUnitLabel('   ').type).toBe('unknown');
  });

  it('preserves the original text on every result type', () => {
    expect(normalizeUnitLabel('  TSP  ').originalText).toBe('  TSP  ');
    expect(normalizeUnitLabel('smidgen').originalText).toBe('smidgen');
  });

  it('normalizes count/descriptive unit labels', () => {
    expect(normalizeUnitLabel('cloves')).toMatchObject({ unitId: 'clove' });
    expect(normalizeUnitLabel('pinch')).toMatchObject({ unitId: 'pinch' });
    expect(normalizeUnitLabel('cans')).toMatchObject({ unitId: 'can' });
  });
});
