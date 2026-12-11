import { describe, expect, it } from 'vitest';
import { isIntoleranceId, INTOLERANCE_IDS } from '../intolerance.ts';
import { isAllergenId } from '../allergen.ts';

describe('intolerance taxonomy', () => {
  it('recognizes all required intolerances', () => {
    for (const id of [
      'lactose_intolerance',
      'non_celiac_gluten_sensitivity',
      'fructose_intolerance',
      'histamine_intolerance',
      'sulfite_sensitivity',
      'fodmap_sensitivity',
      'caffeine_sensitivity',
      'salicylate_sensitivity',
    ]) {
      expect(isIntoleranceId(id)).toBe(true);
    }
  });

  it('keeps celiac disease out of the intolerance list entirely', () => {
    expect((INTOLERANCE_IDS as readonly string[])).not.toContain('celiac');
    expect((INTOLERANCE_IDS as readonly string[])).not.toContain('celiac_disease');
  });

  it('does not overlap with the allergen taxonomy', () => {
    for (const id of INTOLERANCE_IDS) {
      expect(isAllergenId(id)).toBe(false);
    }
  });
});
