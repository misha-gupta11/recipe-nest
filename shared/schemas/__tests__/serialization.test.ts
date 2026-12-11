import { describe, expect, it } from 'vitest';
import { RecipeSchema } from '../recipe.ts';
import { UserPreferencesSchema, PRIVATE_PREFERENCE_FIELD_NAMES } from '../userPreferences.ts';
import { USER_PREFERENCES_SCHEMA_VERSION } from '../../constants/schemaVersion.ts';
import { makeValidPublishedRecipe } from '../../fixtures/recipeFixtures.ts';

describe('JSON serialization round-trip', () => {
  it('a valid recipe survives JSON.stringify/JSON.parse and re-validates', () => {
    const recipe = makeValidPublishedRecipe();
    const roundTripped = JSON.parse(JSON.stringify(recipe));
    const result = RecipeSchema.safeParse(roundTripped);
    expect(result.success).toBe(true);
    expect(result.success && result.data).toEqual(recipe);
  });

  it('a valid preferences record survives JSON round-trip', () => {
    const prefs = UserPreferencesSchema.parse({
      id: 'prefs-1',
      userId: 'user-1',
      schemaVersion: USER_PREFERENCES_SCHEMA_VERSION,
      updatedAt: 1_700_000_000_000,
      allergies: [{ allergenId: 'milk', severity: 'severe' }],
    });
    const roundTripped = JSON.parse(JSON.stringify(prefs));
    expect(UserPreferencesSchema.safeParse(roundTripped).success).toBe(true);
  });

  it('produces plain JSON-serializable values only (no functions, dates, maps)', () => {
    const recipe = makeValidPublishedRecipe();
    const serialized = JSON.stringify(recipe);
    const reparsed = JSON.parse(serialized);
    expect(typeof reparsed.createdAt).toBe('number');
    expect(typeof reparsed.updatedAt).toBe('number');
  });
});

describe('separation of private preferences from public recipe data', () => {
  it('RecipeSchema rejects a recipe object with private preference fields merged in', () => {
    const recipe = makeValidPublishedRecipe();
    const polluted = {
      ...recipe,
      userId: 'user-1',
      allergies: [{ allergenId: 'milk', severity: 'severe' }],
      dislikedIngredients: ['cilantro'],
    };
    const result = RecipeSchema.safeParse(polluted);
    expect(result.success).toBe(false);
  });

  it('none of the private preference field names are accepted keys on RecipeSchema', () => {
    const recipe = makeValidPublishedRecipe();
    for (const field of PRIVATE_PREFERENCE_FIELD_NAMES) {
      const polluted = { ...recipe, [field]: 'leaked-value' };
      const result = RecipeSchema.safeParse(polluted);
      expect(result.success).toBe(false);
    }
  });

  it('UserPreferencesSchema rejects recipe-only fields being merged in', () => {
    const prefs = {
      id: 'prefs-1',
      userId: 'user-1',
      schemaVersion: USER_PREFERENCES_SCHEMA_VERSION,
      updatedAt: 1_700_000_000_000,
      ingredientGroups: [],
      instructionGroups: [],
    };
    expect(UserPreferencesSchema.safeParse(prefs).success).toBe(false);
  });
});
