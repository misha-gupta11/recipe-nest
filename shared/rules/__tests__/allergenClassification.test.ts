import { describe, expect, it } from 'vitest';
import type { Ingredient, IngredientGroup } from '../../schemas/ingredient.ts';
import { classifyAllergens } from '../allergenClassification.ts';

let nextId = 0;
function ing(food: string, canonicalIngredientId?: string, overrides: Partial<Ingredient> = {}): Ingredient {
  nextId += 1;
  return {
    id: `ing-${nextId}`,
    quantity: { kind: 'exact', amount: 1 },
    food,
    canonicalIngredientId,
    optional: false,
    originalText: food,
    ...overrides,
  };
}

function groups(ingredients: Ingredient[]): IngredientGroup[] {
  return [{ id: 'g1', ingredients }];
}

function statusFor(result: ReturnType<typeof classifyAllergens>, allergenId: string) {
  return result.statuses.find((entry) => entry.allergenId === allergenId)?.status;
}

describe('classifyAllergens', () => {
  it('classifies every major allergen it checks as not_detected for a plain plant recipe with nothing unresolved', () => {
    const result = classifyAllergens(groups([ing('rice'), ing('basmati rice')]));
    for (const allergenId of ['milk', 'eggs', 'peanuts', 'tree_nuts', 'wheat', 'soy', 'fish', 'crustacean_shellfish', 'sesame']) {
      expect(statusFor(result, allergenId)).toBe('not_detected');
    }
  });

  it('detects milk directly from a consistently-identified ingredient', () => {
    const result = classifyAllergens(groups([ing('milk')]));
    expect(statusFor(result, 'milk')).toBe('detected');
    const entry = result.statuses.find((e) => e.allergenId === 'milk')!;
    expect(entry.evidence[0]?.ingredientRefs).toEqual([expect.stringMatching(/^ing-/)]);
  });

  it('detects a tree-nut subtype (almond) AND auto-raises the tree_nuts parent, but never the reverse', () => {
    const result = classifyAllergens(groups([ing('almonds')]));
    expect(statusFor(result, 'tree_nuts')).toBe('detected');
    expect(statusFor(result, 'almond')).toBe('detected');
    // No other subtype is ever inferred merely because the parent is present.
    expect(result.statuses.some((entry) => entry.allergenId === 'cashew')).toBe(false);
    expect(result.statuses.some((entry) => entry.allergenId === 'walnut')).toBe(false);
  });

  it('never auto-populates a subtype entry just because an unrelated recipe has zero tree nuts at all', () => {
    const result = classifyAllergens(groups([ing('rice')]));
    expect(result.statuses.some((entry) => entry.allergenId === 'almond')).toBe(false);
  });

  it('marks soy sauce\'s wheat content as "possible", never "detected" (tamari is wheat-free)', () => {
    const result = classifyAllergens(groups([ing('soy sauce')]));
    expect(statusFor(result, 'soy')).toBe('detected');
    expect(statusFor(result, 'wheat')).toBe('possible');
  });

  it('a fully unresolved ingredient forces every checked allergen to at least "unknown", never "not_detected"', () => {
    const result = classifyAllergens(groups([ing('a totally unrecognized mystery item')]));
    for (const allergenId of ['milk', 'eggs', 'peanuts', 'wheat']) {
      expect(statusFor(result, allergenId)).toBe('unknown');
    }
  });

  it('a conflicting canonical id downgrades a real hazard to "possible", never silently to "not_detected" nor falsely to "detected"', () => {
    // food "peanuts" vs. declared canonicalIngredientId "rice" — conflict; candidates are ['rice','peanuts'].
    const result = classifyAllergens(groups([ing('peanuts', 'rice')]));
    expect(statusFor(result, 'peanuts')).toBe('possible');
  });

  it('an ambiguous ingredient (spring onion) never produces a "detected" allergen result, only "possible" at most', () => {
    const result = classifyAllergens(groups([ing('spring onion')]));
    expect(statusFor(result, 'alliums')).toBe('possible');
  });

  it('a known hazard (peanuts) stays detected even when another ingredient in the same recipe is unresolved', () => {
    const result = classifyAllergens(groups([ing('peanuts'), ing('a totally unrecognized mystery item')]));
    expect(statusFor(result, 'peanuts')).toBe('detected');
  });

  it('treats an optional allergenic ingredient exactly like a required one — never absent', () => {
    const result = classifyAllergens(groups([ing('milk', undefined, { optional: true })]));
    expect(statusFor(result, 'milk')).toBe('detected');
  });

  it('flags a documented cross-contact risk (oats) on the wheat entry without raising wheat to detected/possible by itself', () => {
    const result = classifyAllergens(groups([ing('oats')]));
    const wheatEntry = result.statuses.find((entry) => entry.allergenId === 'wheat')!;
    expect(wheatEntry.status).toBe('not_detected');
    expect(wheatEntry.crossContactRisk?.status).toBe('possible');
  });

  it('raises celiacStatus to at least "possible" when oats are present, and records celiacEvidence', () => {
    const result = classifyAllergens(groups([ing('oats')]));
    expect(result.celiacStatus).toBe('possible');
    expect(result.celiacEvidence.length).toBeGreaterThan(0);
  });

  it('celiacStatus is not_detected for a recipe with neither wheat nor oats', () => {
    const result = classifyAllergens(groups([ing('rice')]));
    expect(result.celiacStatus).toBe('not_detected');
  });

  it('celiacStatus is detected when wheat is directly present', () => {
    const result = classifyAllergens(groups([ing('whole wheat flour')]));
    expect(result.celiacStatus).toBe('detected');
  });

  it('is deterministic and never mutates its input', () => {
    const input = groups([ing('milk'), ing('almonds'), ing('shrimp')]);
    const snapshot = JSON.parse(JSON.stringify(input));
    const first = classifyAllergens(input);
    const second = classifyAllergens(input);
    expect(input).toEqual(snapshot);
    expect(first).toEqual(second);
  });

  it('an empty/incomplete recipe draft reports unknown, never a falsely favorable not_detected, for every major allergen (Step 6 verification-pass correction)', () => {
    const result = classifyAllergens([]);
    for (const allergenId of ['milk', 'eggs', 'peanuts', 'wheat']) {
      expect(statusFor(result, allergenId)).toBe('unknown');
    }
    expect(result.celiacStatus).toBe('unknown');
  });
});

describe('ingredient identity conflicts (Step 6 verification pass)', () => {
  it('food "peanuts" with a conflicting declared canonicalIngredientId "salt" can only produce possible-hazard evidence, never a confirmed detected', () => {
    const result = classifyAllergens(groups([ing('peanuts', 'salt')]));
    expect(statusFor(result, 'peanuts')).toBe('possible');
  });

  it('food "milk" with a conflicting declared canonicalIngredientId "sugar" can only produce possible-hazard evidence for milk, never a confirmed detected nor a silent not_detected', () => {
    const result = classifyAllergens(groups([ing('milk', 'sugar')]));
    expect(statusFor(result, 'milk')).toBe('possible');
  });

  it('food "chicken" with a conflicting declared canonicalIngredientId "chickpeas" does not silently discard the chicken candidate\'s evidence just because identity is uncertain', () => {
    // Chicken itself carries no major/additional allergen evidence in this library, so this
    // confirms the conflict is resolved without error and without inventing allergen evidence —
    // not that chicken triggers an allergen (it does not).
    const result = classifyAllergens(groups([ing('chicken', 'chickpeas')]));
    for (const allergenId of ['milk', 'eggs', 'peanuts', 'wheat']) {
      expect(statusFor(result, allergenId)).toBe('not_detected');
    }
  });

  it('does not silently rewrite contributor-supplied food text or canonicalIngredientId while resolving a conflict', () => {
    const ingredient = ing('milk', 'sugar');
    const snapshot = JSON.parse(JSON.stringify(ingredient));
    classifyAllergens(groups([ingredient]));
    expect(ingredient).toEqual(snapshot);
  });
});

describe('gluten and celiac evaluation (Step 6 verification pass)', () => {
  it('barley, rye and malt are not modeled in the seed ingredient library — free text naming them resolves as unresolved, forcing celiac to unknown rather than a false not_detected', () => {
    for (const food of ['barley', 'rye', 'malt']) {
      const result = classifyAllergens(groups([ing(food)]));
      expect(result.celiacStatus).toBe('unknown');
      expect(statusFor(result, 'wheat')).toBe('unknown');
    }
  });

  it('malt with an otherwise-recognized recipe: the one unresolved ingredient still forces celiac to unknown even though every other ingredient is clean', () => {
    const result = classifyAllergens(groups([ing('rice'), ing('malt')]));
    expect(result.celiacStatus).toBe('unknown');
  });

  it('a composite ingredient with possible, not direct, gluten evidence (soy sauce) produces celiacStatus "possible", never "detected" nor "not_detected"', () => {
    const result = classifyAllergens(groups([ing('soy sauce')]));
    expect(statusFor(result, 'wheat')).toBe('possible');
    expect(result.celiacStatus).toBe('possible');
  });

  it('does not infer gluten-free or celiac suitability merely from the absence of wheat when another ingredient is unresolved', () => {
    const result = classifyAllergens(groups([ing('rice'), ing('an entirely unrecognized item')]));
    expect(statusFor(result, 'wheat')).toBe('unknown');
    expect(result.celiacStatus).toBe('unknown');
  });

  it('wheat allergy (bare allergen) and celiac concern move together for direct wheat, but are read through separate accessors', () => {
    const result = classifyAllergens(groups([ing('whole wheat flour')]));
    expect(statusFor(result, 'wheat')).toBe('detected');
    expect(result.celiacStatus).toBe('detected');
  });

  it('does not infer manufacturing or preparation safety: oats cross-contact is reported as a risk flag, never as evidence the recipe itself is gluten-contaminated', () => {
    const result = classifyAllergens(groups([ing('oats')]));
    const wheatEntry = result.statuses.find((e) => e.allergenId === 'wheat')!;
    expect(wheatEntry.status).toBe('not_detected');
    expect(wheatEntry.crossContactRisk?.status).toBe('possible');
    expect(wheatEntry.crossContactRisk?.note).not.toMatch(/manufactur/i);
  });
});
