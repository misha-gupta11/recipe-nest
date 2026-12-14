import { describe, expect, it } from 'vitest';
import type { Ingredient, IngredientGroup } from '../../schemas/ingredient.ts';
import { classifyAllergens } from '../allergenClassification.ts';
import {
  classifyFreeFromRestrictions,
  getMilkAllergyStatus,
  getUnmodeledIntoleranceResult,
  getWheatAllergyStatus,
  UNMODELED_INTOLERANCE_IDS,
} from '../intoleranceClassification.ts';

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

function freeFromStatus(tags: ReturnType<typeof classifyFreeFromRestrictions>, restrictionId: string) {
  return tags.find((t) => t.restrictionId === restrictionId)?.status;
}

describe('classifyFreeFromRestrictions', () => {
  it('a recipe with no dairy, gluten, eggs, nuts or soy is compatible with every free-from label', () => {
    const allergens = classifyAllergens(groups([ing('rice')]));
    const tags = classifyFreeFromRestrictions(allergens);
    for (const restrictionId of ['gluten_free', 'dairy_free', 'lactose_free', 'egg_free', 'nut_free', 'soy_free']) {
      expect(freeFromStatus(tags, restrictionId)).toBe('compatible');
    }
  });

  it('distinguishes milk ALLERGY from lactose INTOLERANCE: a milk-allergen-tagged ingredient makes dairy_free not_compatible but only makes lactose_free unknown, never not_compatible nor compatible (Step 6 verification-pass correction)', () => {
    const allergens = classifyAllergens(groups([ing('milk')]));
    expect(getMilkAllergyStatus(allergens)).toBe('detected');
    const tags = classifyFreeFromRestrictions(allergens);
    expect(freeFromStatus(tags, 'dairy_free')).toBe('not_compatible');
    expect(freeFromStatus(tags, 'lactose_free')).toBe('unknown');
    const lactoseTag = tags.find((t) => t.restrictionId === 'lactose_free')!;
    expect(lactoseTag.note).toMatch(/does not establish lactose presence or quantity/);
  });

  it('dairy_free and lactose_free are never interchangeable: lactose_free is compatible only when there is no milk-allergen evidence at all, while dairy_free tracks the milk allergen directly', () => {
    const noMilk = classifyAllergens(groups([ing('rice')]));
    expect(freeFromStatus(classifyFreeFromRestrictions(noMilk), 'dairy_free')).toBe('compatible');
    expect(freeFromStatus(classifyFreeFromRestrictions(noMilk), 'lactose_free')).toBe('compatible');

    const withMilk = classifyAllergens(groups([ing('milk')]));
    const withMilkTags = classifyFreeFromRestrictions(withMilk);
    expect(freeFromStatus(withMilkTags, 'dairy_free')).not.toBe(freeFromStatus(withMilkTags, 'lactose_free'));
  });

  it('a conflicting canonical id that only makes the milk allergen "possible" still keeps lactose_free at unknown, never compatible', () => {
    // food "milk" vs. declared canonicalIngredientId "sugar" is a conflict — untrusted, so milk's direct evidence can only become "possible".
    const allergens = classifyAllergens(groups([ing('milk', 'sugar')]));
    expect(getMilkAllergyStatus(allergens)).toBe('possible');
    expect(freeFromStatus(classifyFreeFromRestrictions(allergens), 'lactose_free')).toBe('unknown');
  });

  it('milk-allergen warnings remain intact and unaffected by the lactose_free correction', () => {
    const allergens = classifyAllergens(groups([ing('milk')]));
    const milkEntry = allergens.statuses.find((s) => s.allergenId === 'milk')!;
    expect(milkEntry.status).toBe('detected');
    expect(milkEntry.evidence.length).toBeGreaterThan(0);
  });

  it('distinguishes wheat ALLERGY (bare allergen) from the broader gluten_free restriction, which also folds in oats cross-contact', () => {
    const wheatAllergens = classifyAllergens(groups([ing('whole wheat flour')]));
    expect(getWheatAllergyStatus(wheatAllergens)).toBe('detected');
    expect(freeFromStatus(classifyFreeFromRestrictions(wheatAllergens), 'gluten_free')).toBe('not_compatible');

    const oatsAllergens = classifyAllergens(groups([ing('oats')]));
    expect(getWheatAllergyStatus(oatsAllergens)).toBe('not_detected');
    expect(freeFromStatus(classifyFreeFromRestrictions(oatsAllergens), 'gluten_free')).toBe('not_compatible');
  });

  it('nut_free is not_compatible if EITHER peanuts or tree nuts are present', () => {
    const peanutAllergens = classifyAllergens(groups([ing('peanuts')]));
    expect(freeFromStatus(classifyFreeFromRestrictions(peanutAllergens), 'nut_free')).toBe('not_compatible');

    const almondAllergens = classifyAllergens(groups([ing('almonds')]));
    expect(freeFromStatus(classifyFreeFromRestrictions(almondAllergens), 'nut_free')).toBe('not_compatible');
  });

  it('a fully unresolved ingredient makes every free-from label unknown, never falsely compatible', () => {
    const allergens = classifyAllergens(groups([ing('a totally unrecognized mystery item')]));
    const tags = classifyFreeFromRestrictions(allergens);
    for (const restrictionId of ['gluten_free', 'dairy_free', 'egg_free', 'nut_free', 'soy_free']) {
      expect(freeFromStatus(tags, restrictionId)).toBe('unknown');
    }
  });

  it('every tag carries rule evidence with ingredientRefs and a classificationVersion', () => {
    const allergens = classifyAllergens(groups([ing('milk')]));
    const tags = classifyFreeFromRestrictions(allergens);
    const dairyTag = tags.find((t) => t.restrictionId === 'dairy_free')!;
    expect(dairyTag.evidence[0]?.source).toBe('rule');
    expect(dairyTag.evidence[0]?.ingredientRefs.length).toBeGreaterThan(0);
    expect(dairyTag.classificationVersion).toBeDefined();
  });

  it('is deterministic', () => {
    const allergens = classifyAllergens(groups([ing('milk'), ing('almonds')]));
    expect(classifyFreeFromRestrictions(allergens)).toEqual(classifyFreeFromRestrictions(allergens));
  });
});

describe('getUnmodeledIntoleranceResult', () => {
  it('always reports unknown with a documented deferral note, never a guess', () => {
    const result = getUnmodeledIntoleranceResult();
    expect(result.status).toBe('unknown');
    expect(result.note.length).toBeGreaterThan(0);
  });

  it('covers exactly the six taxonomy intolerances with no per-ingredient evidence (fructose, histamine, sulfite, FODMAP, caffeine, salicylate)', () => {
    expect(UNMODELED_INTOLERANCE_IDS).toEqual([
      'fructose_intolerance',
      'histamine_intolerance',
      'sulfite_sensitivity',
      'fodmap_sensitivity',
      'caffeine_sensitivity',
      'salicylate_sensitivity',
    ]);
  });

  it('does not include lactose_intolerance or non_celiac_gluten_sensitivity, which ARE partially modeled via free-from derivation', () => {
    expect(UNMODELED_INTOLERANCE_IDS).not.toContain('lactose_intolerance');
    expect(UNMODELED_INTOLERANCE_IDS).not.toContain('non_celiac_gluten_sensitivity');
  });
});
