import { describe, expect, it } from 'vitest';
import {
  AMBIGUOUS_INGREDIENT_ALIASES,
  INGREDIENT_LIBRARY,
  getIngredientLibraryEntry,
  isKnownIngredientId,
} from '../ingredientLibraryData.ts';
import { isIngredientCategoryId } from '../../taxonomy/ingredientCategory.ts';
import { isIngredientFormId } from '../../taxonomy/ingredientForm.ts';
import { normalizeIngredientName } from '../ingredientNormalization.ts';

describe('ingredient library data integrity', () => {
  it('has no duplicate entry ids', () => {
    const ids = INGREDIENT_LIBRARY.map((entry) => entry.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('covers every ingredient category with at least one entry', () => {
    const categoriesUsed = new Set(INGREDIENT_LIBRARY.map((entry) => entry.categoryId));
    expect(categoriesUsed.size).toBe(20);
  });

  it('every entry has a valid categoryId and, when present, valid formIds', () => {
    for (const entry of INGREDIENT_LIBRARY) {
      expect(isIngredientCategoryId(entry.categoryId)).toBe(true);
      for (const formId of entry.formIds ?? []) {
        expect(isIngredientFormId(formId)).toBe(true);
      }
      for (const alias of entry.aliases) {
        if (alias.formId !== undefined) {
          expect(isIngredientFormId(alias.formId)).toBe(true);
        }
      }
    }
  });

  it('for every entry declaring two or more forms, each form is actually reachable through normalizeIngredientName, not just listed (regression: a declared form with no distinct, un-shadowed alias is undetectable, which would let two genuinely different preparations of the same ingredient go uncombined-but-undistinguished instead of blocked by haveDistinctForms)', () => {
    for (const entry of INGREDIENT_LIBRARY) {
      if ((entry.formIds?.length ?? 0) < 2) {
        continue; // A single declared form has no sibling form within this entry to confuse it with — informational only, per IngredientLibraryEntry.formIds.
      }
      for (const formId of entry.formIds ?? []) {
        const resolvableAlias = entry.aliases.find((alias) => {
          if (alias.formId !== formId) {
            return false;
          }
          const result = normalizeIngredientName(alias.text);
          return result.type === 'alias' && result.canonicalId === entry.id && result.matchedForm === formId;
        });
        expect(
          resolvableAlias,
          `${entry.id} declares formId "${formId}" but no alias resolves it via normalizeIngredientName (either untagged, or its text is shadowed by an exact canonical-name match)`,
        ).toBeDefined();
      }
    }
  });

  it('every entry has at least one alias and a non-empty canonical name', () => {
    for (const entry of INGREDIENT_LIBRARY) {
      expect(entry.aliases.length).toBeGreaterThan(0);
      expect(entry.canonicalName.length).toBeGreaterThan(0);
    }
  });

  it('has no alias text reused across two different canonical entries (unintended collisions)', () => {
    const owner = new Map<string, string>();
    for (const entry of INGREDIENT_LIBRARY) {
      for (const alias of entry.aliases) {
        const key = alias.text.trim().toLowerCase();
        const existingOwner = owner.get(key);
        if (existingOwner !== undefined) {
          expect(existingOwner).toBe(entry.id);
        } else {
          owner.set(key, entry.id);
        }
      }
    }
  });

  it('every ambiguous alias candidate id resolves to a real library entry', () => {
    for (const ambiguous of AMBIGUOUS_INGREDIENT_ALIASES) {
      expect(ambiguous.candidateIds.length).toBeGreaterThanOrEqual(2);
      for (const candidateId of ambiguous.candidateIds) {
        expect(getIngredientLibraryEntry(candidateId)).toBeDefined();
      }
    }
  });

  it('isKnownIngredientId / getIngredientLibraryEntry round-trip for a real id and reject a fake one', () => {
    expect(isKnownIngredientId('garlic')).toBe(true);
    expect(getIngredientLibraryEntry('garlic')?.canonicalName).toBe('Garlic');
    expect(isKnownIngredientId('unicorn_meat')).toBe(false);
    expect(getIngredientLibraryEntry('unicorn_meat')).toBeUndefined();
  });

  describe('required explicit aliases from the Step 5 spec', () => {
    it.each([
      ['cilantro', 'coriander_leaves'],
      ['coriander leaves', 'coriander_leaves'],
      ['eggplant', 'eggplant'],
      ['aubergine', 'eggplant'],
      ['brinjal', 'eggplant'],
      ['besan', 'chickpea_flour'],
      ['gram flour', 'chickpea_flour'],
      ['chickpea flour', 'chickpea_flour'],
      ['cumin', 'cumin_seeds'],
      ['jeera', 'cumin_seeds'],
      ['turmeric', 'turmeric'],
      ['haldi', 'turmeric'],
      ['fenugreek leaves', 'fenugreek_leaves'],
      ['methi leaves', 'fenugreek_leaves'],
      ['fenugreek seeds', 'fenugreek_seeds'],
      ['methi seeds', 'fenugreek_seeds'],
      ['ghee', 'ghee'],
      ['clarified butter', 'ghee'],
      ['green onion', 'scallion'],
      ['scallion', 'scallion'],
      ['okra', 'okra'],
      ['bhindi', 'okra'],
      ["lady's finger", 'okra'],
      ['red lentils', 'masoor_dal'],
      ['masoor dal', 'masoor_dal'],
      ['black gram', 'urad_dal'],
      ['urad dal', 'urad_dal'],
      ['flattened rice', 'poha'],
      ['poha', 'poha'],
    ])('%s resolves (exact or alias) to %s', (text, expectedId) => {
      const folded = text.toLowerCase();
      const entry = INGREDIENT_LIBRARY.find(
        (candidate) =>
          candidate.canonicalName.toLowerCase() === folded ||
          candidate.aliases.some((alias) => alias.text.toLowerCase() === folded),
      );
      expect(entry?.id).toBe(expectedId);
    });
  });

  it('does not force "spring onion" to a single candidate — it is registered as ambiguous, not aliased', () => {
    const springOnion = AMBIGUOUS_INGREDIENT_ALIASES.find((entry) => entry.text === 'spring onion');
    expect(springOnion).toBeDefined();
    expect(springOnion?.candidateIds).toContain('scallion');
    expect(springOnion?.candidateIds).toContain('onion');

    for (const entry of INGREDIENT_LIBRARY) {
      expect(entry.aliases.some((alias) => alias.text.toLowerCase() === 'spring onion')).toBe(false);
    }
  });

  describe('preserved distinctions (never aliased together)', () => {
    it.each([
      ['coriander_leaves', 'coriander_seeds'],
      ['garlic', 'garlic_powder'],
      ['onion', 'onion_powder'],
      ['ginger', 'ginger_powder'],
      ['milk', 'coconut_milk'],
      ['butter', 'peanut_butter'],
      ['butter', 'ghee'],
      ['urad_dal', 'urad_whole'],
      ['chana_dal', 'chickpeas'],
      ['tomato_puree', 'tomato_paste'],
      ['baking_powder', 'baking_soda'],
      ['lemon', 'lime'],
      ['jaggery', 'honey'],
    ])('%s and %s are separate entries with no shared alias text', (idA, idB) => {
      const entryA = getIngredientLibraryEntry(idA);
      const entryB = getIngredientLibraryEntry(idB);
      expect(entryA).toBeDefined();
      expect(entryB).toBeDefined();
      const aliasesA = new Set(entryA!.aliases.map((alias) => alias.text.toLowerCase()));
      for (const alias of entryB!.aliases) {
        expect(aliasesA.has(alias.text.toLowerCase())).toBe(false);
      }
    });
  });
});
