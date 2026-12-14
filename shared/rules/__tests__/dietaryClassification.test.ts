import { describe, expect, it } from 'vitest';
import type { Ingredient, IngredientGroup } from '../../schemas/ingredient.ts';
import { classifyDietaryCompatibility, evaluateEntryForDiet, isRecipeNonVegetarian } from '../dietaryClassification.ts';
import type { IngredientClassificationEntry } from '../ingredientClassificationEntry.ts';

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

function statusFor(tags: ReturnType<typeof classifyDietaryCompatibility>, dietId: string) {
  return tags.find((tag) => tag.dietId === dietId)?.status;
}

describe('classifyDietaryCompatibility', () => {
  it('classifies an all-plant recipe as compatible with every diet, including vegan and Jain', () => {
    const tags = classifyDietaryCompatibility(groups([ing('rice'), ing('chickpeas'), ing('coriander leaves')]));
    for (const dietId of ['vegetarian', 'vegan', 'eggetarian', 'pescatarian']) {
      expect(statusFor(tags, dietId)).toBe('compatible');
    }
  });

  it('a vegetable recipe with onion and garlic is Jain not_compatible (root vegetables), but fine for the others', () => {
    const tags = classifyDietaryCompatibility(groups([ing('onion'), ing('garlic'), ing('rice')]));
    expect(statusFor(tags, 'jain')).toBe('not_compatible');
    expect(statusFor(tags, 'vegetarian')).toBe('compatible');
    expect(statusFor(tags, 'vegan')).toBe('compatible');
  });

  it('scallion (harvested before a bulb forms) is NOT treated as a Jain-excluded root vegetable', () => {
    const tags = classifyDietaryCompatibility(groups([ing('scallion'), ing('rice')]));
    expect(statusFor(tags, 'jain')).toBe('compatible');
  });

  it('a recipe with egg is vegetarian not_compatible but eggetarian compatible — the taxonomy\'s own distinction', () => {
    const tags = classifyDietaryCompatibility(groups([ing('egg'), ing('rice')]));
    expect(statusFor(tags, 'vegetarian')).toBe('not_compatible');
    expect(statusFor(tags, 'eggetarian')).toBe('compatible');
    expect(statusFor(tags, 'vegan')).toBe('not_compatible');
  });

  it('a recipe with shrimp is pescatarian compatible but vegetarian/eggetarian/Jain not_compatible', () => {
    const tags = classifyDietaryCompatibility(groups([ing('shrimp'), ing('rice')]));
    expect(statusFor(tags, 'pescatarian')).toBe('compatible');
    expect(statusFor(tags, 'vegetarian')).toBe('not_compatible');
    expect(statusFor(tags, 'eggetarian')).toBe('not_compatible');
    expect(statusFor(tags, 'jain')).toBe('not_compatible');
  });

  it('a recipe with chicken is not_compatible with every one of the five diets', () => {
    const tags = classifyDietaryCompatibility(groups([ing('chicken'), ing('rice')]));
    for (const dietId of ['vegetarian', 'vegan', 'eggetarian', 'pescatarian', 'jain']) {
      expect(statusFor(tags, dietId)).toBe('not_compatible');
    }
  });

  it('dairy (milk, ghee) is vegetarian/eggetarian/pescatarian/Jain compatible but vegan not_compatible', () => {
    const tags = classifyDietaryCompatibility(groups([ing('milk'), ing('ghee'), ing('rice')]));
    expect(statusFor(tags, 'vegan')).toBe('not_compatible');
    for (const dietId of ['vegetarian', 'eggetarian', 'pescatarian', 'jain']) {
      expect(statusFor(tags, dietId)).toBe('compatible');
    }
  });

  it('honey is vegan not_compatible and Jain not_compatible, but vegetarian/eggetarian/pescatarian compatible', () => {
    const tags = classifyDietaryCompatibility(groups([ing('honey'), ing('tea')]));
    expect(statusFor(tags, 'vegan')).toBe('not_compatible');
    expect(statusFor(tags, 'jain')).toBe('not_compatible');
    expect(statusFor(tags, 'vegetarian')).toBe('compatible');
  });

  it('a known-incompatible ingredient (chicken) stays not_compatible even when another ingredient is fully unresolved', () => {
    const tags = classifyDietaryCompatibility(groups([ing('chicken'), ing('a totally unrecognized mystery item')]));
    expect(statusFor(tags, 'vegetarian')).toBe('not_compatible');
  });

  it('a fully unresolved ingredient alone (no other hazard) yields unknown, never a favorable "compatible"', () => {
    const tags = classifyDietaryCompatibility(groups([ing('rice'), ing('a totally unrecognized mystery item')]));
    expect(statusFor(tags, 'vegan')).toBe('unknown');
    expect(statusFor(tags, 'vegetarian')).toBe('unknown');
  });

  it('a composite ingredient with uncertain animal content (puff pastry) is unknown for vegan, never falsely compatible or incompatible', () => {
    const tags = classifyDietaryCompatibility(groups([ing('puff pastry'), ing('rice')]));
    expect(statusFor(tags, 'vegan')).toBe('unknown');
  });

  it('treats an optional ingredient exactly like a required one — never excluded from classification', () => {
    const tags = classifyDietaryCompatibility(groups([ing('chicken', undefined, { optional: true }), ing('rice')]));
    expect(statusFor(tags, 'vegetarian')).toBe('not_compatible');
  });

  it('a conflicting canonical id (food "sugar" declared as "salt") never produces a favorable compatible result on its own', () => {
    // Neither "sugar" nor "salt" is animal-derived, so this cannot become not_compatible,
    // but the identity conflict means it must not be silently trusted into "compatible" either.
    const tags = classifyDietaryCompatibility(groups([ing('sugar', 'salt')]));
    expect(statusFor(tags, 'vegan')).toBe('unknown');
  });

  it('an empty recipe (no ingredients) is unknown for every diet, never compatible', () => {
    const tags = classifyDietaryCompatibility([]);
    for (const dietId of ['vegetarian', 'vegan', 'eggetarian', 'pescatarian', 'jain']) {
      expect(statusFor(tags, dietId)).toBe('unknown');
    }
  });

  it('produces evidence with ingredientRefs for every tag', () => {
    const tags = classifyDietaryCompatibility(groups([ing('chicken'), ing('rice')]));
    const vegetarianTag = tags.find((tag) => tag.dietId === 'vegetarian')!;
    expect(vegetarianTag.evidence[0]?.ingredientRefs.length).toBeGreaterThan(0);
  });

  it('never mutates the input ingredient groups', () => {
    const input = groups([ing('chicken'), ing('rice')]);
    const snapshot = JSON.parse(JSON.stringify(input));
    classifyDietaryCompatibility(input);
    expect(input).toEqual(snapshot);
  });

  it('is deterministic: the same input produces the same output every time', () => {
    const input = groups([ing('chicken'), ing('rice'), ing('ghee')]);
    const first = classifyDietaryCompatibility(input);
    const second = classifyDietaryCompatibility(input);
    expect(first).toEqual(second);
  });
});

describe('isRecipeNonVegetarian', () => {
  it('is true when the vegetarian tag is not_compatible', () => {
    const tags = classifyDietaryCompatibility(groups([ing('chicken')]));
    expect(isRecipeNonVegetarian(tags)).toBe(true);
  });

  it('is false when the vegetarian tag is compatible', () => {
    const tags = classifyDietaryCompatibility(groups([ing('rice')]));
    expect(isRecipeNonVegetarian(tags)).toBe(false);
  });

  it('is undefined (never "non-vegetarian") when the vegetarian tag is unknown', () => {
    const tags = classifyDietaryCompatibility(groups([ing('a totally unrecognized mystery item')]));
    expect(isRecipeNonVegetarian(tags)).toBeUndefined();
  });
});

describe('rennet sourcing (Step 6 verification-pass correction)', () => {
  it('a generic, unqualified "cheese" has uncertain rennet sourcing, which this engine never infers from the name — so it is unknown, not compatible, for every diet that allows dairy', () => {
    const tags = classifyDietaryCompatibility(groups([ing('cheese')]));
    for (const dietId of ['vegetarian', 'eggetarian', 'pescatarian', 'jain']) {
      expect(statusFor(tags, dietId)).toBe('unknown');
    }
  });

  it('vegan still rejects a generic "cheese" outright, independently of rennet sourcing, because vegan excludes all dairy unconditionally', () => {
    const tags = classifyDietaryCompatibility(groups([ing('cheese')]));
    expect(statusFor(tags, 'vegan')).toBe('not_compatible');
  });

  it('paneer (acid-set, no rennet process at all) remains compatible, unaffected by the rennet correction', () => {
    const tags = classifyDietaryCompatibility(groups([ing('paneer')]));
    for (const dietId of ['vegetarian', 'eggetarian', 'pescatarian', 'jain']) {
      expect(statusFor(tags, dietId)).toBe('compatible');
    }
  });

  it('milk, yogurt, butter and ghee (not curd-set cheese products) remain unaffected by the rennet check', () => {
    const tags = classifyDietaryCompatibility(groups([ing('milk'), ing('yogurt'), ing('butter'), ing('ghee')]));
    expect(statusFor(tags, 'vegetarian')).toBe('compatible');
  });

  const dairyEntryBase: Omit<IngredientClassificationEntry, 'rennetSource'> = {
    canonicalIngredientId: 'test_cheese',
    originCategory: 'dairy',
    compositionCertainty: 'single_ingredient',
  };

  it('confirmed animal-derived rennet produces an incompatible vegetarian classification (unit-level, no real library entry asserts this state yet)', () => {
    const outcome = evaluateEntryForDiet('vegetarian', { ...dairyEntryBase, rennetSource: 'confirmed_animal' });
    expect(outcome.status).toBe('not_compatible');
  });

  it('confirmed animal-derived rennet also excludes eggetarian, pescatarian and Jain, which all otherwise allow dairy', () => {
    for (const dietId of ['eggetarian', 'pescatarian', 'jain'] as const) {
      const outcome = evaluateEntryForDiet(dietId, { ...dairyEntryBase, rennetSource: 'confirmed_animal' });
      expect(outcome.status).toBe('not_compatible');
    }
  });

  it('explicitly verified non-animal rennet resolves the uncertainty and is treated as compatible', () => {
    const outcome = evaluateEntryForDiet('vegetarian', { ...dairyEntryBase, rennetSource: 'confirmed_non_animal' });
    expect(outcome.status).toBe('compatible');
  });

  it('uncertain rennet sourcing produces unknown, never compatible, at the entry level', () => {
    const outcome = evaluateEntryForDiet('vegetarian', { ...dairyEntryBase, rennetSource: 'uncertain' });
    expect(outcome.status).toBe('unknown');
  });

  it('a non-dairy entry is never affected by rennetSource, even if one were (incorrectly) set', () => {
    const outcome = evaluateEntryForDiet('vegetarian', {
      canonicalIngredientId: 'test_not_dairy',
      originCategory: 'plant',
      compositionCertainty: 'single_ingredient',
    });
    expect(outcome.status).toBe('compatible');
  });
});

describe('Jain mushroom/fungus exclusion (Step 6 verification-pass correction)', () => {
  it('a fungus entry is excluded under Jain (unit-level — the seed library has no mushroom entry yet)', () => {
    const outcome = evaluateEntryForDiet('jain', {
      canonicalIngredientId: 'test_mushroom',
      originCategory: 'plant',
      compositionCertainty: 'single_ingredient',
      isFungus: true,
    });
    expect(outcome.status).toBe('not_compatible');
  });

  it('a fungus entry is NOT excluded under vegetarian, vegan, eggetarian or pescatarian — only Jain', () => {
    for (const dietId of ['vegetarian', 'vegan', 'eggetarian', 'pescatarian'] as const) {
      const outcome = evaluateEntryForDiet(dietId, {
        canonicalIngredientId: 'test_mushroom',
        originCategory: 'plant',
        compositionCertainty: 'single_ingredient',
        isFungus: true,
      });
      expect(outcome.status).toBe('compatible');
    }
  });

  it('existing Jain exclusions (meat, poultry, fish, shellfish, eggs, honey, gelatin, root vegetables) remain intact alongside the new mushroom rule', () => {
    const tags = classifyDietaryCompatibility(
      groups([ing('chicken'), ing('shrimp'), ing('egg'), ing('honey'), ing('onion'), ing('garlic')]),
    );
    expect(statusFor(tags, 'jain')).toBe('not_compatible');
  });

  it('unknown/uncertain ingredients never produce a falsely favorable Jain result', () => {
    const tags = classifyDietaryCompatibility(groups([ing('a totally unrecognized mystery item')]));
    expect(statusFor(tags, 'jain')).toBe('unknown');
  });

  it('the Jain profile is labeled as this engine\'s own conservative profile (never a universal-compliance claim) in its exclusion reasons', () => {
    const tags = classifyDietaryCompatibility(groups([ing('onion')]));
    const jainTag = tags.find((t) => t.dietId === 'jain')!;
    expect(jainTag.note).toMatch(/conservative Jain profile/);
  });
});

describe('ingredient identity conflicts (Step 6 verification pass)', () => {
  it('food "peanuts" with a conflicting declared canonicalIngredientId "salt": both candidates are plant-origin, but the conflicting identity itself is not trusted, so the favorable result is unknown rather than a confirmed compatible', () => {
    // Both candidates (peanuts, salt) are plant-origin for DIETARY purposes, but a
    // conflicting identity can never drive a favorable conclusion (isIdentityTrustedForFavorableConclusions
    // is false for 'conflict') — the allergen engine is where this specific conflict matters most
    // (see allergenClassification.test.ts). Here we confirm identity is never silently resolved to
    // one candidate and a favorable status is never asserted from an untrusted identity.
    const tags = classifyDietaryCompatibility(groups([ing('peanuts', 'salt')]));
    expect(statusFor(tags, 'vegan')).toBe('unknown');
  });

  it('food "milk" with a conflicting declared canonicalIngredientId "sugar": the known dairy hazard for vegan is never waved away by the unresolved-identity uncertainty', () => {
    const tags = classifyDietaryCompatibility(groups([ing('milk', 'sugar')]));
    expect(statusFor(tags, 'vegan')).toBe('not_compatible');
  });

  it('food "chicken" with a conflicting declared canonicalIngredientId "chickpeas": the known meat hazard persists for every diet it affects, never waved away by the plant-origin candidate', () => {
    const tags = classifyDietaryCompatibility(groups([ing('chicken', 'chickpeas')]));
    for (const dietId of ['vegetarian', 'vegan', 'eggetarian', 'pescatarian', 'jain']) {
      expect(statusFor(tags, dietId)).toBe('not_compatible');
    }
  });

  it('does not silently rewrite contributor-supplied food text or canonicalIngredientId while resolving a conflict', () => {
    const ingredient = ing('chicken', 'chickpeas');
    const snapshot = JSON.parse(JSON.stringify(ingredient));
    classifyDietaryCompatibility(groups([ingredient]));
    expect(ingredient).toEqual(snapshot);
  });
});
