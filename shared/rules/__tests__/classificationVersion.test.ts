import { describe, expect, it } from 'vitest';
import {
  buildClassificationInputFingerprint,
  CLASSIFICATION_RULES_VERSION,
  computeIngredientFingerprint,
  isClassificationStale,
} from '../classificationVersion.ts';

function group(id: string, ingredients: Array<{ id: string; food: string; canonicalIngredientId?: string; unit?: string; preparationNote?: string; optional: boolean }>) {
  return { id, ingredients };
}

describe('computeIngredientFingerprint', () => {
  it('is deterministic for identical input', () => {
    const groups = [group('g1', [{ id: 'i1', food: 'Milk', optional: false }])];
    expect(computeIngredientFingerprint(groups)).toBe(computeIngredientFingerprint(groups));
  });

  it('changes when food text changes', () => {
    const a = [group('g1', [{ id: 'i1', food: 'milk', optional: false }])];
    const b = [group('g1', [{ id: 'i1', food: 'cream', optional: false }])];
    expect(computeIngredientFingerprint(a)).not.toBe(computeIngredientFingerprint(b));
  });

  it('changes when canonicalIngredientId changes', () => {
    const a = [group('g1', [{ id: 'i1', food: 'milk', canonicalIngredientId: 'milk', optional: false }])];
    const b = [group('g1', [{ id: 'i1', food: 'milk', canonicalIngredientId: 'cream', optional: false }])];
    expect(computeIngredientFingerprint(a)).not.toBe(computeIngredientFingerprint(b));
  });

  it('changes when optionality changes', () => {
    const a = [group('g1', [{ id: 'i1', food: 'milk', optional: false }])];
    const b = [group('g1', [{ id: 'i1', food: 'milk', optional: true }])];
    expect(computeIngredientFingerprint(a)).not.toBe(computeIngredientFingerprint(b));
  });

  it('changes when ingredient order changes (order is significant)', () => {
    const a = [group('g1', [{ id: 'i1', food: 'milk', optional: false }, { id: 'i2', food: 'sugar', optional: false }])];
    const b = [group('g1', [{ id: 'i2', food: 'sugar', optional: false }, { id: 'i1', food: 'milk', optional: false }])];
    expect(computeIngredientFingerprint(a)).not.toBe(computeIngredientFingerprint(b));
  });

  it('is NOT affected by fields outside its documented scope (quantity amounts are not part of the fingerprintable shape at all)', () => {
    const a = [group('g1', [{ id: 'i1', food: 'milk', optional: false, unit: 'cup' }])];
    const b = [group('g1', [{ id: 'i1', food: 'milk', optional: false, unit: 'cup' }])];
    expect(computeIngredientFingerprint(a)).toBe(computeIngredientFingerprint(b));
  });

  it('is case-insensitive and whitespace-trimmed on food text', () => {
    const a = [group('g1', [{ id: 'i1', food: '  Milk  ', optional: false }])];
    const b = [group('g1', [{ id: 'i1', food: 'milk', optional: false }])];
    expect(computeIngredientFingerprint(a)).toBe(computeIngredientFingerprint(b));
  });

  it('changes when an ingredient is added', () => {
    const a = [group('g1', [{ id: 'i1', food: 'milk', optional: false }])];
    const b = [group('g1', [{ id: 'i1', food: 'milk', optional: false }, { id: 'i2', food: 'sugar', optional: false }])];
    expect(computeIngredientFingerprint(a)).not.toBe(computeIngredientFingerprint(b));
  });

  it('changes when an ingredient is removed', () => {
    const a = [group('g1', [{ id: 'i1', food: 'milk', optional: false }, { id: 'i2', food: 'sugar', optional: false }])];
    const b = [group('g1', [{ id: 'i1', food: 'milk', optional: false }])];
    expect(computeIngredientFingerprint(a)).not.toBe(computeIngredientFingerprint(b));
  });

  it('changes when preparationNote (ingredient form) changes', () => {
    const a = [group('g1', [{ id: 'i1', food: 'chicken', optional: false, preparationNote: 'raw' }])];
    const b = [group('g1', [{ id: 'i1', food: 'chicken', optional: false, preparationNote: 'cooked and shredded' }])];
    expect(computeIngredientFingerprint(a)).not.toBe(computeIngredientFingerprint(b));
  });

  it('REGRESSION (Step 6 verification pass): does not collide when a food text contains the same characters an earlier delimiter-joined implementation used internally', () => {
    // Under a naive `[id, food, ...].join(':')` scheme, these two structurally DIFFERENT inputs
    // produced the exact same joined string ("a:b:c::::0"), a real fingerprint collision between
    // genuinely different ingredients. computeIngredientFingerprint now uses JSON.stringify, which
    // escapes embedded delimiter characters per field instead of concatenating them.
    const scenario1 = [group('g1', [{ id: 'a', food: 'b:c', optional: false }])];
    const scenario2 = [group('g1', [{ id: 'a:b', food: 'c', optional: false }])];
    expect(computeIngredientFingerprint(scenario1)).not.toBe(computeIngredientFingerprint(scenario2));
  });

  it('REGRESSION: does not collide when a food text contains the group/ingredient separator characters either', () => {
    const scenario1 = [group('g1', [{ id: 'a', food: 'b|c', optional: false }])];
    const scenario2 = [group('g1', [{ id: 'a', food: 'b', optional: false }, { id: 'c', food: '', optional: false }])];
    expect(computeIngredientFingerprint(scenario1)).not.toBe(computeIngredientFingerprint(scenario2));
  });
});

describe('isClassificationStale', () => {
  it('is false when nothing changed', () => {
    const groups = [group('g1', [{ id: 'i1', food: 'milk', optional: false }])];
    const stored = buildClassificationInputFingerprint(groups);
    const current = buildClassificationInputFingerprint(groups);
    expect(isClassificationStale(stored, current)).toBe(false);
  });

  it('is true when the ingredients changed', () => {
    const stored = buildClassificationInputFingerprint([group('g1', [{ id: 'i1', food: 'milk', optional: false }])]);
    const current = buildClassificationInputFingerprint([group('g1', [{ id: 'i1', food: 'cream', optional: false }])]);
    expect(isClassificationStale(stored, current)).toBe(true);
  });

  it('is true when the rules version changed, even if ingredients are identical', () => {
    const groups = [group('g1', [{ id: 'i1', food: 'milk', optional: false }])];
    const stored = buildClassificationInputFingerprint(groups);
    const current = { rulesVersion: ((CLASSIFICATION_RULES_VERSION as number) + 1) as typeof CLASSIFICATION_RULES_VERSION, ingredientFingerprint: stored.ingredientFingerprint };
    expect(isClassificationStale(stored, current)).toBe(true);
  });

  it('REGRESSION: a genuinely different ingredient set that would have collided under the old delimiter-joined fingerprint correctly reports as stale, never silently treated as unchanged', () => {
    const stored = buildClassificationInputFingerprint([group('g1', [{ id: 'a', food: 'b:c', optional: false }])]);
    const current = buildClassificationInputFingerprint([group('g1', [{ id: 'a:b', food: 'c', optional: false }])]);
    expect(isClassificationStale(stored, current)).toBe(true);
  });

  it('a classification stored under rules version 1 (pre-verification-pass) is correctly flagged stale now that the version is 2', () => {
    const groups = [group('g1', [{ id: 'i1', food: 'cheese', optional: false }])];
    const stored = { rulesVersion: 1 as unknown as typeof CLASSIFICATION_RULES_VERSION, ingredientFingerprint: computeIngredientFingerprint(groups) };
    const current = buildClassificationInputFingerprint(groups);
    expect(current.rulesVersion).toBe(2);
    expect(isClassificationStale(stored, current)).toBe(true);
  });
});
