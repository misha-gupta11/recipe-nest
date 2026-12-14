import { describe, expect, it } from 'vitest';
import { NUTRITIONAL_PREFERENCE_IDS } from '../../taxonomy/nutritionalPreference.ts';
import { classifyNutritionalPreferences } from '../nutritionalClassification.ts';

describe('classifyNutritionalPreferences', () => {
  it('returns unknown for every taxonomy preference id when nutrition data is missing entirely', () => {
    const tags = classifyNutritionalPreferences(undefined);
    expect(tags).toHaveLength(NUTRITIONAL_PREFERENCE_IDS.length);
    for (const tag of tags) {
      expect(tag.status).toBe('unknown');
      expect(tag.note?.length).toBeGreaterThan(0);
    }
  });

  it('still returns unknown for every preference even when rich nutrition data IS present, because no threshold is approved yet', () => {
    const tags = classifyNutritionalPreferences({
      perServing: {
        calories: { amount: 250, unit: 'kcal' },
        carbohydrates: { amount: 5, unit: 'g' },
        protein: { amount: 30, unit: 'g' },
        totalFat: { amount: 18, unit: 'g' },
        sodium: { amount: 400, unit: 'mg' },
        source: 'calculated_from_ingredients',
        isEstimated: true,
      },
    });
    for (const tag of tags) {
      expect(tag.status).toBe('unknown');
    }
  });

  it('covers exactly the 8 documented taxonomy ids (keto, low_carb, high_protein, low_calorie, low_sodium, low_added_sugar, paleo, mediterranean)', () => {
    const tags = classifyNutritionalPreferences(undefined);
    expect(tags.map((t) => t.tagId).sort()).toEqual([...NUTRITIONAL_PREFERENCE_IDS].sort());
  });

  it('is deterministic', () => {
    expect(classifyNutritionalPreferences(undefined)).toEqual(classifyNutritionalPreferences(undefined));
  });
});
