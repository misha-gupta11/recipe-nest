import { describe, expect, it } from 'vitest';
import { UserPreferencesSchema } from '../userPreferences.ts';
import { USER_PREFERENCES_SCHEMA_VERSION } from '../../constants/schemaVersion.ts';

const validPreferences = {
  id: 'prefs-1',
  userId: 'user-1',
  schemaVersion: USER_PREFERENCES_SCHEMA_VERSION,
  updatedAt: 1_700_000_000_000,
};

describe('UserPreferencesSchema', () => {
  it('accepts a minimal valid preferences record', () => {
    expect(UserPreferencesSchema.safeParse(validPreferences).success).toBe(true);
  });

  it('defaults to conservative handling of unknown allergen classifications', () => {
    const result = UserPreferencesSchema.parse(validPreferences);
    expect(result.treatUnknownAllergensConservatively).toBe(true);
  });

  it('keeps dietary restrictions and allergies as independent lists', () => {
    const result = UserPreferencesSchema.parse({
      ...validPreferences,
      dietaryRestrictionIds: ['egg_free'],
      allergies: [{ allergenId: 'milk', severity: 'severe' }],
    });
    expect(result.dietaryRestrictionIds).toEqual(['egg_free']);
    expect(result.allergies[0]).toEqual({ allergenId: 'milk', severity: 'severe' });
  });

  it('distinguishes a milk allergy from lactose intolerance', () => {
    const result = UserPreferencesSchema.parse({
      ...validPreferences,
      allergies: [{ allergenId: 'milk', severity: 'moderate' }],
      intoleranceIds: ['lactose_intolerance'],
    });
    expect(result.allergies[0].allergenId).toBe('milk');
    expect(result.intoleranceIds).toEqual(['lactose_intolerance']);
  });

  it('rejects an unknown allergen id in allergies', () => {
    const result = UserPreferencesSchema.safeParse({
      ...validPreferences,
      allergies: [{ allergenId: 'kryptonite' }],
    });
    expect(result.success).toBe(false);
  });

  it('rejects an unknown intolerance id', () => {
    const result = UserPreferencesSchema.safeParse({
      ...validPreferences,
      intoleranceIds: ['made_up_intolerance'],
    });
    expect(result.success).toBe(false);
  });

  it('accepts a custom intolerance reference', () => {
    const result = UserPreferencesSchema.safeParse({
      ...validPreferences,
      intoleranceIds: ['custom:nightshades'],
    });
    expect(result.success).toBe(true);
  });

  it('accepts preferred cuisines and disliked ingredients', () => {
    const result = UserPreferencesSchema.parse({
      ...validPreferences,
      preferredCuisineIds: ['indian', 'japanese'],
      dislikedIngredients: ['cilantro'],
    });
    expect(result.preferredCuisineIds).toEqual(['indian', 'japanese']);
    expect(result.dislikedIngredients).toEqual(['cilantro']);
  });

  it('rejects an unrecognized top-level field', () => {
    const result = UserPreferencesSchema.safeParse({ ...validPreferences, favoriteColor: 'blue' });
    expect(result.success).toBe(false);
  });
});
