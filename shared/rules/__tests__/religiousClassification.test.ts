import { describe, expect, it } from 'vitest';
import type { Ingredient, IngredientGroup } from '../../schemas/ingredient.ts';
import { classifyReligiousCompatibility } from '../religiousClassification.ts';

let nextId = 0;
function ing(food: string, canonicalIngredientId?: string): Ingredient {
  nextId += 1;
  return {
    id: `ing-${nextId}`,
    quantity: { kind: 'exact', amount: 1 },
    food,
    canonicalIngredientId,
    optional: false,
    originalText: food,
  };
}

function groups(ingredients: Ingredient[]): IngredientGroup[] {
  return [{ id: 'g1', ingredients }];
}

function statusFor(tags: ReturnType<typeof classifyReligiousCompatibility>, religionId: 'halal' | 'kosher') {
  return tags.find((t) => t.religionId === religionId)?.status;
}

describe('classifyReligiousCompatibility', () => {
  it('meat requires further verification for both halal and kosher (slaughter method cannot be confirmed from identity alone)', () => {
    const tags = classifyReligiousCompatibility(groups([ing('goat meat')]));
    expect(statusFor(tags, 'halal')).toBe('unknown');
    expect(statusFor(tags, 'kosher')).toBe('unknown');
  });

  it('shrimp is unconditionally kosher-conflicting but only halal-uncertain (school of thought varies)', () => {
    const tags = classifyReligiousCompatibility(groups([ing('shrimp')]));
    expect(statusFor(tags, 'kosher')).toBe('conflict_detected');
    expect(statusFor(tags, 'halal')).toBe('unknown');
  });

  it('pomfret (a known fins-and-scales fish) is compatible for both traditions', () => {
    const tags = classifyReligiousCompatibility(groups([ing('pomfret')]));
    expect(statusFor(tags, 'halal')).toBe('no_conflict_detected');
    expect(statusFor(tags, 'kosher')).toBe('no_conflict_detected');
  });

  it('honey is a documented exception and is compatible for both traditions despite its animal origin', () => {
    const tags = classifyReligiousCompatibility(groups([ing('honey')]));
    expect(statusFor(tags, 'halal')).toBe('no_conflict_detected');
    expect(statusFor(tags, 'kosher')).toBe('no_conflict_detected');
  });

  it('vanilla extract (commonly contains alcohol) is halal-uncertain but kosher-compatible', () => {
    const tags = classifyReligiousCompatibility(groups([ing('vanilla extract')]));
    expect(statusFor(tags, 'halal')).toBe('unknown');
    expect(statusFor(tags, 'kosher')).toBe('no_conflict_detected');
  });

  it('soy sauce (commonly contains alcohol) is halal-uncertain but kosher-compatible', () => {
    const tags = classifyReligiousCompatibility(groups([ing('soy sauce')]));
    expect(statusFor(tags, 'halal')).toBe('unknown');
    expect(statusFor(tags, 'kosher')).toBe('no_conflict_detected');
  });

  it('a plain plant ingredient is compatible for both, but never phrased as a certification', () => {
    const tags = classifyReligiousCompatibility(groups([ing('rice')]));
    expect(statusFor(tags, 'halal')).toBe('no_conflict_detected');
    expect(statusFor(tags, 'kosher')).toBe('no_conflict_detected');
    const halalTag = tags.find((t) => t.religionId === 'halal')!;
    expect(halalTag.note).toMatch(/not a certification/i);
  });

  it('a fully unresolved ingredient forces both religions to at least unknown, never a false no_conflict_detected', () => {
    const tags = classifyReligiousCompatibility(groups([ing('a totally unrecognized mystery item')]));
    expect(statusFor(tags, 'halal')).toBe('unknown');
    expect(statusFor(tags, 'kosher')).toBe('unknown');
  });

  it('a known kosher conflict (shrimp) persists even alongside an unresolved ingredient', () => {
    const tags = classifyReligiousCompatibility(groups([ing('shrimp'), ing('a totally unrecognized mystery item')]));
    expect(statusFor(tags, 'kosher')).toBe('conflict_detected');
  });

  it('a conflicting canonical id (declared id disagrees with food text) can only raise caution, never produce a false no_conflict_detected', () => {
    // food "shrimp" vs. declared canonicalIngredientId "rice" is a conflict; shrimp is one of the candidates.
    const tags = classifyReligiousCompatibility(groups([ing('shrimp', 'rice')]));
    expect(statusFor(tags, 'kosher')).not.toBe('no_conflict_detected');
  });

  it('an empty/incomplete recipe draft reports unknown for both, never a falsely favorable no_conflict_detected (Step 6 verification-pass correction)', () => {
    const tags = classifyReligiousCompatibility([]);
    expect(statusFor(tags, 'halal')).toBe('unknown');
    expect(statusFor(tags, 'kosher')).toBe('unknown');
  });

  it('is deterministic and never mutates its input', () => {
    const input = groups([ing('shrimp'), ing('honey')]);
    const snapshot = JSON.parse(JSON.stringify(input));
    const first = classifyReligiousCompatibility(input);
    const second = classifyReligiousCompatibility(input);
    expect(input).toEqual(snapshot);
    expect(first).toEqual(second);
  });
});
