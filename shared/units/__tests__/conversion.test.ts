import { describe, expect, it } from 'vitest';
import { convertQuantity } from '../conversion.ts';

describe('convertQuantity', () => {
  it('converts 1 kg to 1000 g', () => {
    const result = convertQuantity(1, 'kilogram', 'gram');
    expect(result).toMatchObject({ type: 'converted', amount: 1000 });
  });

  it('converts 1 tbsp to 3 tsp (US customary)', () => {
    const result = convertQuantity(1, 'tablespoon', 'teaspoon');
    expect(result.type).toBe('converted');
    if (result.type === 'converted') {
      expect(result.amount).toBeCloseTo(3, 6);
    }
  });

  it('converts 1 lb to 453.59237 g exactly', () => {
    const result = convertQuantity(1, 'pound', 'gram');
    expect(result).toMatchObject({ type: 'converted', amount: 453.59237 });
  });

  it('converts 1 US cup to approximately 236.588 mL', () => {
    const result = convertQuantity(1, 'cup_us', 'milliliter');
    expect(result.type).toBe('converted');
    if (result.type === 'converted') {
      expect(result.amount).toBeCloseTo(236.588, 3);
    }
  });

  it('converts metric to US customary and back within the same dimension', () => {
    const toUs = convertQuantity(1, 'liter', 'quart_us');
    expect(toUs.type).toBe('converted');
    if (toUs.type === 'converted') {
      const roundTrip = convertQuantity(toUs.amount, 'quart_us', 'liter');
      expect(roundTrip.type).toBe('converted');
      if (roundTrip.type === 'converted') {
        expect(roundTrip.amount).toBeCloseTo(1, 9);
      }
    }
  });

  it('never converts mass to volume, even for common kitchen units', () => {
    const result = convertQuantity(1, 'gram', 'milliliter');
    expect(result).toEqual({ type: 'unsupported', reason: 'cross_dimension', fromUnitId: 'gram', toUnitId: 'milliliter' });
  });

  it('never converts a descriptive/count unit to mass or volume', () => {
    expect(convertQuantity(1, 'pinch', 'gram')).toMatchObject({ type: 'unsupported', reason: 'non_convertible_unit' });
    expect(convertQuantity(1, 'can', 'milliliter')).toMatchObject({ type: 'unsupported', reason: 'non_convertible_unit' });
  });

  it('never converts between two different count units', () => {
    expect(convertQuantity(1, 'can', 'package')).toMatchObject({ type: 'unsupported', reason: 'non_convertible_unit' });
  });

  it('returns unsupported, not a guessed value, for an unknown unit id', () => {
    const result = convertQuantity(1, 'furlong', 'gram');
    expect(result).toEqual({ type: 'unsupported', reason: 'unknown_unit', fromUnitId: 'furlong', toUnitId: 'gram' });
  });

  it('rejects a negative amount as invalid rather than converting it', () => {
    expect(convertQuantity(-1, 'gram', 'kilogram')).toMatchObject({ type: 'unsupported', reason: 'invalid_amount' });
  });

  it('rejects a non-finite amount as invalid', () => {
    expect(convertQuantity(Number.POSITIVE_INFINITY, 'gram', 'kilogram')).toMatchObject({
      type: 'unsupported',
      reason: 'invalid_amount',
    });
    expect(convertQuantity(Number.NaN, 'gram', 'kilogram')).toMatchObject({ type: 'unsupported', reason: 'invalid_amount' });
  });

  it('allows an amount of exactly zero', () => {
    expect(convertQuantity(0, 'gram', 'kilogram')).toMatchObject({ type: 'converted', amount: 0 });
  });

  it('rejects a result that overflows to a non-finite value, rather than returning Infinity', () => {
    const result = convertQuantity(Number.MAX_VALUE, 'kilogram', 'milligram');
    expect(result).toEqual({
      type: 'unsupported',
      reason: 'non_finite_result',
      fromUnitId: 'kilogram',
      toUnitId: 'milligram',
    });
  });

  it('preserves full calculation precision — no premature rounding', () => {
    const result = convertQuantity(1, 'cup_us', 'cup_metric');
    expect(result.type).toBe('converted');
    if (result.type === 'converted') {
      expect(result.amount).toBe(236.5882365 / 250);
    }
  });
});
