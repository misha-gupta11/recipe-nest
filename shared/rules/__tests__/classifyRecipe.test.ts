import { describe, expect, it } from 'vitest';
import type { Ingredient, IngredientGroup } from '../../schemas/ingredient.ts';
import type { RecipeAllergenClassification } from '../../schemas/allergenClassification.ts';
import { classifyRecipe, mergeWithExistingAllergenClassification } from '../classifyRecipe.ts';
import { classifyAllergens } from '../allergenClassification.ts';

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

describe('classifyRecipe', () => {
  it('runs every classifier and assembles both the dietary and allergen classification shapes, plus a fingerprint', () => {
    const result = classifyRecipe({ ingredientGroups: groups([ing('milk'), ing('shrimp')]) });
    expect(result.dietaryClassification.lifestyleCompatibility.length).toBeGreaterThan(0);
    expect(result.dietaryClassification.religiousCompatibility.length).toBe(2);
    expect(result.dietaryClassification.nutritionalTags.every((t) => t.status === 'unknown')).toBe(true);
    expect(result.dietaryClassification.freeFrom.length).toBeGreaterThan(0);
    expect(result.allergenClassification.statuses.length).toBeGreaterThan(0);
    expect(result.fingerprint.rulesVersion).toBeDefined();
    expect(result.fingerprint.ingredientFingerprint.length).toBeGreaterThan(0);
  });

  it('handles an empty/incomplete recipe draft without throwing, returning unknown everywhere rather than a falsely favorable default', () => {
    const result = classifyRecipe({ ingredientGroups: [] });
    expect(result.dietaryClassification.lifestyleCompatibility.every((t) => t.status === 'unknown')).toBe(true);
    expect(result.dietaryClassification.religiousCompatibility.every((t) => t.status === 'unknown')).toBe(true);
    expect(result.allergenClassification.statuses.every((s) => s.status === 'unknown')).toBe(true);
    expect(result.allergenClassification.celiacStatus).toBe('unknown');
  });

  it('a recipe with both a known hazard (peanuts) and an unknown ingredient keeps the known hazard detected while other allergens become unknown', () => {
    const result = classifyRecipe({ ingredientGroups: groups([ing('peanuts'), ing('a totally unrecognized mystery item')]) });
    const peanutStatus = result.allergenClassification.statuses.find((s) => s.allergenId === 'peanuts')?.status;
    const milkStatus = result.allergenClassification.statuses.find((s) => s.allergenId === 'milk')?.status;
    expect(peanutStatus).toBe('detected');
    expect(milkStatus).toBe('unknown');
  });

  it('is deterministic and never mutates its input', () => {
    const input = { ingredientGroups: groups([ing('milk'), ing('shrimp')]) };
    const snapshot = JSON.parse(JSON.stringify(input));
    const first = classifyRecipe(input);
    const second = classifyRecipe(input);
    expect(input).toEqual(snapshot);
    expect(first).toEqual(second);
  });

  it('never overwrites existing contributor-sourced evidence/status when freshly recomputed evidence is more favorable', () => {
    const existing: RecipeAllergenClassification = {
      statuses: [
        {
          allergenId: 'peanuts',
          status: 'detected',
          evidence: [{ source: 'contributor', ingredientRefs: [], matchedTerms: [], note: 'Moderator verified traces of peanut oil in the sauce.' }],
        },
      ],
      celiacStatus: 'not_detected',
      celiacEvidence: [],
    };
    // Fresh ingredients no longer mention peanuts at all — would otherwise recompute to not_detected.
    const result = classifyRecipe({ ingredientGroups: groups([ing('rice')]), existingAllergenClassification: existing });
    const peanutEntry = result.allergenClassification.statuses.find((s) => s.allergenId === 'peanuts')!;
    expect(peanutEntry.status).toBe('detected');
    expect(peanutEntry.evidence.some((e) => e.source === 'contributor')).toBe(true);
  });

  it('a purely rule-sourced existing status (no human evidence) is freely replaced by the fresh recompute', () => {
    const existing: RecipeAllergenClassification = {
      statuses: [{ allergenId: 'peanuts', status: 'detected', evidence: [{ source: 'rule', ingredientRefs: [], matchedTerms: [] }] }],
      celiacStatus: 'not_detected',
      celiacEvidence: [],
    };
    const result = classifyRecipe({ ingredientGroups: groups([ing('rice')]), existingAllergenClassification: existing });
    const peanutEntry = result.allergenClassification.statuses.find((s) => s.allergenId === 'peanuts')!;
    expect(peanutEntry.status).toBe('not_detected');
  });
});

describe('mergeWithExistingAllergenClassification', () => {
  it('protects a contributor-backed celiac status from being silently downgraded', () => {
    const existing: RecipeAllergenClassification = {
      statuses: [],
      celiacStatus: 'detected',
      celiacEvidence: [{ source: 'moderator', ingredientRefs: [], matchedTerms: [], note: 'Confirmed via shared-fryer cross-contact report.' }],
    };
    const fresh = classifyAllergens([]);
    const merged = mergeWithExistingAllergenClassification(existing, fresh);
    expect(merged.celiacStatus).toBe('detected');
    expect(merged.celiacEvidence.some((e) => e.source === 'moderator')).toBe(true);
  });

  it('keeps evidence from both sides when merging a protected status', () => {
    const existing: RecipeAllergenClassification = {
      statuses: [
        { allergenId: 'milk', status: 'detected', evidence: [{ source: 'contributor', ingredientRefs: [], matchedTerms: [] }] },
      ],
      celiacStatus: 'not_detected',
      celiacEvidence: [],
    };
    const fresh = classifyAllergens([{ id: 'g1', ingredients: [{ id: 'i1', quantity: { kind: 'exact', amount: 1 }, food: 'milk', optional: false, originalText: 'milk' }] }]);
    const merged = mergeWithExistingAllergenClassification(existing, fresh);
    const milkEntry = merged.statuses.find((s) => s.allergenId === 'milk')!;
    expect(milkEntry.evidence.length).toBeGreaterThanOrEqual(2);
  });

  it('contradictory human evidence that would LOWER a status cannot erase a known, freshly-recomputed ingredient-derived hazard (Step 6 verification pass)', () => {
    // A contributor incorrectly marks peanuts "not_detected" by hand, but the recipe's own
    // ingredients still contain peanuts — the merge must stay at the stricter, ingredient-derived status.
    const existing: RecipeAllergenClassification = {
      statuses: [
        { allergenId: 'peanuts', status: 'not_detected', evidence: [{ source: 'contributor', ingredientRefs: [], matchedTerms: [], note: 'Marked peanut-free by the contributor.' }] },
      ],
      celiacStatus: 'not_detected',
      celiacEvidence: [],
    };
    const result = classifyRecipe({ ingredientGroups: groups([ing('peanuts')]), existingAllergenClassification: existing });
    const peanutEntry = result.allergenClassification.statuses.find((s) => s.allergenId === 'peanuts')!;
    expect(peanutEntry.status).toBe('detected');
  });

  it('a contributor-protected celiac status propagates end-to-end into the derived gluten_free free-from tag, not just the raw allergen classification', () => {
    const existing: RecipeAllergenClassification = {
      statuses: [],
      celiacStatus: 'detected',
      celiacEvidence: [{ source: 'contributor', ingredientRefs: [], matchedTerms: [], note: 'Contributor confirmed this recipe is not gluten-free.' }],
    };
    // Fresh ingredients contain nothing gluten-related at all — would otherwise recompute favorably.
    const result = classifyRecipe({ ingredientGroups: groups([ing('rice')]), existingAllergenClassification: existing });
    expect(result.allergenClassification.celiacStatus).toBe('detected');
    const glutenFreeTag = result.dietaryClassification.freeFrom.find((t) => t.restrictionId === 'gluten_free')!;
    expect(glutenFreeTag.status).toBe('not_compatible');
  });
});
