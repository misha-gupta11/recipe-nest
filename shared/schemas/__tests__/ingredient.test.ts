import { describe, expect, it } from 'vitest';
import { IngredientSchema, IngredientGroupSchema } from '../ingredient.ts';

const validIngredient = {
  id: 'ing-1',
  quantity: { kind: 'exact' as const, amount: 1 },
  unit: 'cup' as const,
  food: 'flour',
  originalText: '1 cup flour',
  optional: false,
};

describe('IngredientSchema', () => {
  it('accepts a complete ingredient', () => {
    expect(IngredientSchema.parse(validIngredient)).toMatchObject({ food: 'flour' });
  });

  it('preserves the original text independent of the structured fields', () => {
    const result = IngredientSchema.parse({ ...validIngredient, originalText: '1 cup (120g) flour' });
    expect(result.originalText).toBe('1 cup (120g) flour');
  });

  it('supports an optional ingredient with a preparation note', () => {
    const result = IngredientSchema.parse({
      ...validIngredient,
      optional: true,
      preparationNote: 'sifted',
    });
    expect(result.optional).toBe(true);
    expect(result.preparationNote).toBe('sifted');
  });

  it('allows a quantity kind with no unit (e.g. salt to taste)', () => {
    const { unit: _unit, ...withoutUnit } = validIngredient;
    const result = IngredientSchema.parse({ ...withoutUnit, quantity: { kind: 'to_taste' }, food: 'salt' });
    expect(result.unit).toBeUndefined();
  });

  it('rejects a missing food name', () => {
    expect(() => IngredientSchema.parse({ ...validIngredient, food: '' })).toThrow();
  });

  it('rejects a missing originalText', () => {
    const { originalText: _originalText, ...rest } = validIngredient;
    expect(() => IngredientSchema.parse(rest)).toThrow();
  });

  it('rejects a whitespace-only id (regression: min(1) alone does not catch this)', () => {
    expect(() => IngredientSchema.parse({ ...validIngredient, id: '   ' })).toThrow();
  });

  it('is still valid with no canonicalIngredientId (Step 5 backward compatibility)', () => {
    const result = IngredientSchema.parse(validIngredient);
    expect(result.canonicalIngredientId).toBeUndefined();
  });

  it('accepts a canonicalIngredientId that references a known ingredient library entry', () => {
    const result = IngredientSchema.parse({ ...validIngredient, canonicalIngredientId: 'wheat_flour' });
    expect(result.canonicalIngredientId).toBe('wheat_flour');
  });

  it('rejects a canonicalIngredientId that does not reference a known ingredient library entry', () => {
    expect(() => IngredientSchema.parse({ ...validIngredient, canonicalIngredientId: 'not_a_real_ingredient' })).toThrow();
  });
});

describe('IngredientGroupSchema', () => {
  it('accepts an untitled group with ingredients', () => {
    const group = IngredientGroupSchema.parse({ id: 'g1', ingredients: [validIngredient] });
    expect(group.title).toBeUndefined();
  });

  it('accepts a titled group, e.g. "For the sauce"', () => {
    const group = IngredientGroupSchema.parse({ id: 'g1', title: 'For the sauce', ingredients: [validIngredient] });
    expect(group.title).toBe('For the sauce');
  });

  it('rejects an empty ingredient list', () => {
    expect(() => IngredientGroupSchema.parse({ id: 'g1', ingredients: [] })).toThrow();
  });
});
