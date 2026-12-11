import { describe, expect, it } from 'vitest';
import { formatAmount, formatQuantity, parseQuantityExpression } from '../quantityParsing.ts';

describe('parseQuantityExpression', () => {
  it('parses a whole number', () => {
    expect(parseQuantityExpression('1')).toEqual({ type: 'parsed', quantity: { kind: 'exact', amount: 1 }, originalText: '1' });
  });

  it('parses a decimal', () => {
    expect(parseQuantityExpression('0.5')).toEqual({
      type: 'parsed',
      quantity: { kind: 'exact', amount: 0.5 },
      originalText: '0.5',
    });
  });

  it('parses a simple ASCII fraction', () => {
    const result = parseQuantityExpression('1/2');
    expect(result).toEqual({ type: 'parsed', quantity: { kind: 'fraction', numerator: 1, denominator: 2 }, originalText: '1/2' });
  });

  it('parses a mixed ASCII fraction', () => {
    const result = parseQuantityExpression('1 1/2');
    expect(result).toEqual({
      type: 'parsed',
      quantity: { kind: 'fraction', wholeNumber: 1, numerator: 1, denominator: 2 },
      originalText: '1 1/2',
    });
  });

  it('parses a Unicode fraction with no attached whole number', () => {
    const result = parseQuantityExpression('½');
    expect(result).toEqual({ type: 'parsed', quantity: { kind: 'fraction', numerator: 1, denominator: 2 }, originalText: '½' });
  });

  it('parses a Unicode fraction with an attached whole number', () => {
    const result = parseQuantityExpression('1½');
    expect(result).toEqual({
      type: 'parsed',
      quantity: { kind: 'fraction', wholeNumber: 1, numerator: 1, denominator: 2 },
      originalText: '1½',
    });
  });

  it.each(['¼', '¾', '⅓', '⅔'])('parses the Unicode fraction %s', (fraction) => {
    expect(parseQuantityExpression(fraction).type).toBe('parsed');
  });

  it('parses a decimal range', () => {
    const result = parseQuantityExpression('1-2');
    expect(result).toEqual({
      type: 'parsed',
      quantity: { kind: 'range', minAmount: 1, maxAmount: 2 },
      originalText: '1-2',
    });
  });

  it('parses an en-dash range', () => {
    const result = parseQuantityExpression('1–2');
    expect(result).toEqual({
      type: 'parsed',
      quantity: { kind: 'range', minAmount: 1, maxAmount: 2 },
      originalText: '1–2',
    });
  });

  it('parses a fraction range', () => {
    const result = parseQuantityExpression('1/2–3/4');
    expect(result).toEqual({
      type: 'parsed',
      quantity: { kind: 'range', minAmount: 0.5, maxAmount: 0.75 },
      originalText: '1/2–3/4',
    });
  });

  it('parses "to taste"', () => {
    expect(parseQuantityExpression('to taste')).toEqual({ type: 'parsed', quantity: { kind: 'to_taste' }, originalText: 'to taste' });
  });

  it('parses "as needed"', () => {
    expect(parseQuantityExpression('as needed')).toEqual({
      type: 'parsed',
      quantity: { kind: 'as_needed' },
      originalText: 'as needed',
    });
  });

  it('parses "unspecified"', () => {
    expect(parseQuantityExpression('unspecified')).toEqual({
      type: 'parsed',
      quantity: { kind: 'unspecified' },
      originalText: 'unspecified',
    });
  });

  it('is case-insensitive for "to taste"/"as needed"/"unspecified"', () => {
    expect(parseQuantityExpression('To Taste').type).toBe('parsed');
    expect(parseQuantityExpression('AS NEEDED').type).toBe('parsed');
  });

  it('rejects empty input', () => {
    expect(parseQuantityExpression('')).toMatchObject({ type: 'unparsed', reason: 'empty' });
    expect(parseQuantityExpression('   ')).toMatchObject({ type: 'unparsed', reason: 'empty' });
  });

  it('rejects a reversed range', () => {
    expect(parseQuantityExpression('2-1')).toMatchObject({ type: 'unparsed', reason: 'reversed_range' });
  });

  it('rejects a zero amount (not a valid positive quantity)', () => {
    expect(parseQuantityExpression('0').type).toBe('unparsed');
  });

  it('rejects a negative amount', () => {
    expect(parseQuantityExpression('-1').type).toBe('unparsed');
  });

  it('rejects an invalid fraction with a zero denominator', () => {
    expect(parseQuantityExpression('1/0').type).toBe('unparsed');
  });

  it('rejects a fraction with a zero numerator', () => {
    expect(parseQuantityExpression('0/2').type).toBe('unparsed');
  });

  it('rejects an unrecognized format rather than guessing', () => {
    expect(parseQuantityExpression('a few').type).toBe('unparsed');
    expect(parseQuantityExpression('some').type).toBe('unparsed');
  });

  it('rejects malformed input without throwing', () => {
    expect(() => parseQuantityExpression('1/2/3')).not.toThrow();
    expect(parseQuantityExpression('1/2/3').type).toBe('unparsed');
  });

  it('preserves the original text on a parse failure', () => {
    const result = parseQuantityExpression('  a few  ');
    expect(result.originalText).toBe('  a few  ');
  });

  it('does not throw on non-finite-looking text', () => {
    expect(() => parseQuantityExpression('Infinity')).not.toThrow();
    expect(parseQuantityExpression('Infinity').type).toBe('unparsed');
    expect(parseQuantityExpression('NaN').type).toBe('unparsed');
  });
});

describe('formatAmount', () => {
  it('formats a whole number without trailing decimals', () => {
    expect(formatAmount(2)).toBe('2');
  });

  it('rounds to 2 decimals by default', () => {
    expect(formatAmount(1 / 3)).toBe('0.33');
  });

  it('respects a custom maxDecimals option', () => {
    expect(formatAmount(1 / 3, { maxDecimals: 4 })).toBe('0.3333');
  });
});

describe('formatQuantity', () => {
  it('formats an exact amount', () => {
    expect(formatQuantity({ kind: 'exact', amount: 2 })).toBe('2');
  });

  it('formats a fraction with no whole number', () => {
    expect(formatQuantity({ kind: 'fraction', numerator: 1, denominator: 2 })).toBe('1/2');
  });

  it('formats a mixed fraction', () => {
    expect(formatQuantity({ kind: 'fraction', wholeNumber: 1, numerator: 1, denominator: 2 })).toBe('1 1/2');
  });

  it('formats a range', () => {
    expect(formatQuantity({ kind: 'range', minAmount: 1, maxAmount: 2 })).toBe('1-2');
  });

  it('formats to_taste, as_needed and unspecified', () => {
    expect(formatQuantity({ kind: 'to_taste' })).toBe('to taste');
    expect(formatQuantity({ kind: 'as_needed' })).toBe('as needed');
    expect(formatQuantity({ kind: 'unspecified' })).toBe('');
  });
});
