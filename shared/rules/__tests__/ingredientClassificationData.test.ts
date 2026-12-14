import { describe, expect, it } from 'vitest';
import { INGREDIENT_LIBRARY } from '../../reference/ingredientLibraryData.ts';
import {
  INGREDIENT_CLASSIFICATIONS,
  getIngredientClassification,
  hasIngredientClassification,
  isFullyCoveringIngredientLibrary,
} from '../ingredientClassificationData.ts';
import { isIngredientOriginCategoryId } from '../ingredientClassificationEntry.ts';
import { isAllergenId } from '../../taxonomy/allergen.ts';

describe('INGREDIENT_CLASSIFICATIONS coverage', () => {
  it('has exactly one entry per canonical ingredient library entry — no gaps, no orphans', () => {
    const libraryIds = new Set(INGREDIENT_LIBRARY.map((entry) => entry.id));
    const classifiedIds = new Set(INGREDIENT_CLASSIFICATIONS.map((entry) => entry.canonicalIngredientId));
    expect(classifiedIds.size).toBe(INGREDIENT_CLASSIFICATIONS.length); // no duplicate keys
    expect([...classifiedIds].sort()).toEqual([...libraryIds].sort());
  });

  it('isFullyCoveringIngredientLibrary is true for the real 78-entry library', () => {
    expect(isFullyCoveringIngredientLibrary(INGREDIENT_LIBRARY.map((entry) => entry.id))).toBe(true);
  });

  it('getIngredientClassification/hasIngredientClassification round-trip, and return unknown (undefined/false) for a fake id', () => {
    expect(hasIngredientClassification('chicken')).toBe(true);
    expect(getIngredientClassification('chicken')?.originCategory).toBe('poultry');
    expect(hasIngredientClassification('unicorn_meat')).toBe(false);
    expect(getIngredientClassification('unicorn_meat')).toBeUndefined();
  });

  it('every entry has a valid originCategory and, when present, valid allergenIds', () => {
    for (const entry of INGREDIENT_CLASSIFICATIONS) {
      expect(isIngredientOriginCategoryId(entry.originCategory)).toBe(true);
      for (const evidence of entry.allergenEvidence ?? []) {
        expect(isAllergenId(evidence.allergenId)).toBe(true);
      }
    }
  });

  it('every composite or variable-composition entry documents why (never silent)', () => {
    for (const entry of INGREDIENT_CLASSIFICATIONS) {
      if (entry.compositionCertainty !== 'single_ingredient' || entry.originCategory === 'mixed_or_uncertain') {
        expect(entry.note, `${entry.canonicalIngredientId} should document its composition/origin uncertainty`).toBeTruthy();
      }
    }
  });

  it('never asserts a composite ingredient is plant-derived with certainty when its fat/animal component is unknown (puff pastry)', () => {
    const puffPastry = getIngredientClassification('puff_pastry');
    expect(puffPastry?.originCategory).toBe('mixed_or_uncertain');
    expect(puffPastry?.possibleComponentIds).toContain('butter');
  });

  it('flags only true underground/root vegetables, never above-ground alliums like scallion', () => {
    expect(getIngredientClassification('onion')?.isRootVegetable).toBe(true);
    expect(getIngredientClassification('garlic')?.isRootVegetable).toBe(true);
    expect(getIngredientClassification('ginger')?.isRootVegetable).toBe(true);
    expect(getIngredientClassification('turmeric')?.isRootVegetable).toBe(true);
    expect(getIngredientClassification('scallion')?.isRootVegetable).toBeFalsy();
  });

  it('documents that paneer is traditionally acid-set, not rennet-set, and leaves rennetSource absent (not applicable) rather than falsely confirming a non-animal rennet process', () => {
    const paneer = getIngredientClassification('paneer');
    expect(paneer?.rennetSource).toBeUndefined();
    expect(paneer?.note).toMatch(/acid-set/i);
  });

  it('a generic "cheese" entry records its rennet sourcing as uncertain, never inferred from the name', () => {
    const cheese = getIngredientClassification('cheese');
    expect(cheese?.rennetSource).toBe('uncertain');
    expect(cheese?.note).toMatch(/never inferred from the name/i);
  });

  it('flags shrimp as crustacean_shellfish + the shrimp subtype, never promoting the subtype onto unrelated ingredients', () => {
    const shrimp = getIngredientClassification('shrimp');
    expect(shrimp?.allergenEvidence).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ allergenId: 'crustacean_shellfish', certainty: 'direct' }),
        expect.objectContaining({ allergenId: 'shrimp', certainty: 'direct' }),
      ]),
    );
    const pomfret = getIngredientClassification('pomfret');
    expect(pomfret?.allergenEvidence?.some((e) => e.allergenId === 'shrimp')).toBe(false);
  });

  it('never assumes all ingredients within a broad category share identical properties (milk vs. coconut_milk)', () => {
    expect(getIngredientClassification('milk')?.originCategory).toBe('dairy');
    expect(getIngredientClassification('coconut_milk')?.originCategory).toBe('plant');
    expect(getIngredientClassification('coconut_milk')?.allergenEvidence?.some((e) => e.allergenId === 'milk')).toBeFalsy();
  });
});
