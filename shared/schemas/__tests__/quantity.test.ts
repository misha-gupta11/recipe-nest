import { describe, expect, it } from 'vitest';
import { QuantitySchema } from '../quantity.ts';

describe('QuantitySchema', () => {
  it('accepts an exact amount: 1 cup', () => {
    expect(QuantitySchema.parse({ kind: 'exact', amount: 1 })).toEqual({ kind: 'exact', amount: 1 });
  });

  it('accepts a fraction: 1/2 teaspoon', () => {
    const result = QuantitySchema.parse({ kind: 'fraction', numerator: 1, denominator: 2 });
    expect(result).toEqual({ kind: 'fraction', numerator: 1, denominator: 2 });
  });

  it('accepts a mixed fraction: 1 1/2 cups', () => {
    const result = QuantitySchema.parse({ kind: 'fraction', wholeNumber: 1, numerator: 1, denominator: 2 });
    expect(result.kind).toBe('fraction');
  });

  it('accepts a range: 1-2 tablespoons', () => {
    const result = QuantitySchema.parse({ kind: 'range', minAmount: 1, maxAmount: 2 });
    expect(result).toEqual({ kind: 'range', minAmount: 1, maxAmount: 2 });
  });

  it('rejects an inverted range', () => {
    expect(() => QuantitySchema.parse({ kind: 'range', minAmount: 3, maxAmount: 1 })).toThrow();
  });

  it('accepts "to taste"', () => {
    expect(QuantitySchema.parse({ kind: 'to_taste' })).toEqual({ kind: 'to_taste' });
  });

  it('accepts "as needed"', () => {
    expect(QuantitySchema.parse({ kind: 'as_needed' })).toEqual({ kind: 'as_needed' });
  });

  it('accepts an unspecified quantity, never fabricating a number', () => {
    const result = QuantitySchema.parse({ kind: 'unspecified' });
    expect(result).toEqual({ kind: 'unspecified' });
    expect('amount' in result).toBe(false);
  });

  it('rejects a negative exact amount', () => {
    expect(() => QuantitySchema.parse({ kind: 'exact', amount: -1 })).toThrow();
  });

  it('rejects a zero exact amount', () => {
    expect(() => QuantitySchema.parse({ kind: 'exact', amount: 0 })).toThrow();
  });

  it('rejects a negative range amount', () => {
    expect(() => QuantitySchema.parse({ kind: 'range', minAmount: -2, maxAmount: 1 })).toThrow();
  });

  it('rejects a zero denominator in a fraction', () => {
    expect(() => QuantitySchema.parse({ kind: 'fraction', numerator: 1, denominator: 0 })).toThrow();
  });

  it('rejects a negative denominator in a fraction', () => {
    expect(() => QuantitySchema.parse({ kind: 'fraction', numerator: 1, denominator: -2 })).toThrow();
  });

  it('accepts equal min/max bounds on a range (a degenerate but valid, non-reversed range)', () => {
    expect(QuantitySchema.safeParse({ kind: 'range', minAmount: 2, maxAmount: 2 }).success).toBe(true);
  });

  it('rejects an unknown kind', () => {
    expect(() => QuantitySchema.parse({ kind: 'a_lot', amount: 1 })).toThrow();
  });

  it('rejects extra fields on a strict variant', () => {
    expect(() => QuantitySchema.parse({ kind: 'to_taste', amount: 1 })).toThrow();
  });
});
