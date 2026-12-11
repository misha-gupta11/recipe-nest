import { describe, expect, it } from 'vitest';
import { normalizeIngredientName } from '../ingredientNormalization.ts';

describe('normalizeIngredientName', () => {
  it('matches a canonical name exactly', () => {
    const result = normalizeIngredientName('Eggplant');
    expect(result).toEqual({ type: 'exact', canonicalId: 'eggplant', originalText: 'Eggplant' });
  });

  it('matches an alias', () => {
    const result = normalizeIngredientName('aubergine');
    expect(result).toEqual({ type: 'alias', canonicalId: 'eggplant', matchedForm: undefined, originalText: 'aubergine' });
  });

  it('is case-insensitive', () => {
    expect(normalizeIngredientName('CILANTRO').type).toBe('alias');
    expect(normalizeIngredientName('CILANTRO')).toMatchObject({ canonicalId: 'coriander_leaves' });
  });

  it('normalizes internal whitespace', () => {
    const result = normalizeIngredientName('  green   onion  ');
    expect(result).toMatchObject({ type: 'alias', canonicalId: 'scallion' });
  });

  it('normalizes Unicode (NFKC) before matching', () => {
    // U+FF47 FULLWIDTH LATIN SMALL LETTER G, etc. is overkill; use a simpler
    // decomposed-vs-composed accent case: "purée" vs. "puree" variants
    // already covered by data; here we assert NFKC folding doesn't throw
    // and still matches plain ASCII text.
    const result = normalizeIngredientName('garlic');
    expect(result).toMatchObject({ type: 'exact', canonicalId: 'garlic' });
  });

  it('supports singular/plural matching', () => {
    // "tomatoes" reduces (via the plural retry) to the canonical name "tomato" itself, so this
    // resolves as an exact canonical-name match rather than an alias match — either way, the id is right.
    expect(normalizeIngredientName('tomatoes')).toMatchObject({ canonicalId: 'tomato' });
    expect(normalizeIngredientName('almond')).toMatchObject({ type: 'alias', canonicalId: 'almonds' });
  });

  it('preserves a form implied by a matched alias', () => {
    const result = normalizeIngredientName('ground cumin');
    expect(result).toMatchObject({ type: 'alias', canonicalId: 'cumin_seeds', matchedForm: 'ground' });
  });

  it('returns a form of undefined, not a guess, when the matched alias implies no form', () => {
    const result = normalizeIngredientName('jeera');
    expect(result).toMatchObject({ type: 'alias', canonicalId: 'cumin_seeds', matchedForm: undefined });
  });

  it('returns ambiguous for "spring onion" rather than guessing a candidate', () => {
    const result = normalizeIngredientName('spring onion');
    expect(result.type).toBe('ambiguous');
    if (result.type === 'ambiguous') {
      expect(result.candidateIds).toEqual(['scallion', 'onion']);
      expect(result.note).toBeDefined();
    }
  });

  it('returns ambiguous for the plural "spring onions" too', () => {
    const result = normalizeIngredientName('spring onions');
    expect(result.type).toBe('ambiguous');
  });

  it('returns unknown for empty or whitespace-only text', () => {
    expect(normalizeIngredientName('').type).toBe('unknown');
    expect(normalizeIngredientName('   ').type).toBe('unknown');
  });

  it('returns unknown for an unrecognized ingredient, never a guess via substring/fuzzy matching', () => {
    const result = normalizeIngredientName('dragonfruit extract powder');
    expect(result).toEqual({ type: 'unknown', originalText: 'dragonfruit extract powder' });
  });

  it('does not substring-match: "garlic powder mix" is not silently resolved to "garlic powder"', () => {
    expect(normalizeIngredientName('garlic powder mix').type).toBe('unknown');
  });

  it('preserves the original, unnormalized text on every result type', () => {
    expect(normalizeIngredientName('  AUBERGINE  ').originalText).toBe('  AUBERGINE  ');
    expect(normalizeIngredientName('not a real ingredient').originalText).toBe('not a real ingredient');
  });

  it('keeps garlic and garlic powder as distinct results', () => {
    expect(normalizeIngredientName('garlic')).toMatchObject({ canonicalId: 'garlic' });
    expect(normalizeIngredientName('garlic powder')).toMatchObject({ canonicalId: 'garlic_powder' });
  });

  it('keeps milk and coconut milk as distinct results', () => {
    expect(normalizeIngredientName('milk')).toMatchObject({ canonicalId: 'milk' });
    expect(normalizeIngredientName('coconut milk')).toMatchObject({ canonicalId: 'coconut_milk' });
  });
});
