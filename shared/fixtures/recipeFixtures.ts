import type { Recipe, RecipeDraft } from '../schemas/recipe.ts';
import { RECIPE_SCHEMA_VERSION } from '../constants/schemaVersion.ts';

/**
 * Synthetic fixtures only — no real recipe content, no network access, no
 * credentials. Reused across the shared-layer test suites so each test
 * file doesn't have to rebuild an entire valid recipe from scratch.
 */

export function makeValidPublishedRecipe(overrides: Partial<Recipe> = {}): Recipe {
  const base: Recipe = {
    id: 'recipe-001',
    schemaVersion: RECIPE_SCHEMA_VERSION,
    status: 'published',
    title: 'Weeknight Lentil Soup',
    slug: 'weeknight-lentil-soup',
    description: 'A simple, warming lentil soup.',
    ingredientGroups: [
      {
        id: 'group-1',
        ingredients: [
          {
            id: 'ing-1',
            quantity: { kind: 'exact', amount: 1 },
            unit: 'cup',
            food: 'dried red lentils',
            originalText: '1 cup dried red lentils',
            optional: false,
          },
          {
            id: 'ing-2',
            quantity: { kind: 'fraction', numerator: 1, denominator: 2 },
            unit: 'teaspoon',
            food: 'ground cumin',
            originalText: '1/2 teaspoon ground cumin',
            optional: false,
          },
          {
            id: 'ing-3',
            quantity: { kind: 'to_taste' },
            food: 'salt',
            originalText: 'salt, to taste',
            optional: false,
          },
        ],
      },
    ],
    instructionGroups: [
      {
        id: 'steps-1',
        instructions: [
          { id: 'step-1', step: 1, text: 'Rinse the lentils.' },
          { id: 'step-2', step: 2, text: 'Simmer with water and spices for 20 minutes.', timerSeconds: 1200 },
          { id: 'step-3', step: 3, text: 'Season with salt to taste and serve.' },
        ],
      },
    ],
    times: { prepMinutes: 5, cookMinutes: 20, totalMinutes: 25 },
    servings: { amount: 4, unitLabel: 'servings' },
    difficulty: 'easy',
    mealCategoryIds: ['dinner', 'lunch'],
    cuisineId: 'indian',
    cookingMethodIds: ['simmer'],
    equipmentIds: ['stovetop'],
    dietaryClassification: {
      lifestyleCompatibility: [{ dietId: 'vegan', status: 'compatible', evidence: [] }],
      nutritionalTags: [],
      freeFrom: [{ restrictionId: 'gluten_free', status: 'compatible', evidence: [] }],
      religiousCompatibility: [],
    },
    allergenClassification: {
      statuses: [
        {
          allergenId: 'milk',
          status: 'not_detected',
          evidence: [{ source: 'rule', ingredientRefs: [], matchedTerms: [] }],
        },
      ],
      celiacStatus: 'not_detected',
      celiacEvidence: [],
      rulesVersion: 1,
    },
    nutrition: {
      perServing: {
        calories: { amount: 180, unit: 'kcal' },
        protein: { amount: 10, unit: 'g' },
        source: 'calculated_from_ingredients',
        isEstimated: true,
      },
    },
    notes: [],
    images: [
      {
        id: 'img-1',
        url: 'https://images.example.org/lentil-soup.jpg',
        altText: 'A bowl of red lentil soup',
        isPrimary: true,
        attribution: {
          creator: 'Jane Doe',
          license: 'CC BY 2.0',
          licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
          sourcePageUrl: 'https://images.example.org/source',
        },
      },
    ],
    source: {
      type: 'original',
      rightsAttestation: 'own_work',
    },
    moderationStatus: 'approved',
    contributor: { contributorId: 'user-001', displayName: 'Jane Cook' },
    createdAt: 1_700_000_000_000,
    updatedAt: 1_700_000_100_000,
  };

  return { ...base, ...overrides };
}

export function makeIncompleteDraft(overrides: Partial<RecipeDraft> = {}): RecipeDraft {
  const base: RecipeDraft = {
    id: 'recipe-draft-001',
    schemaVersion: RECIPE_SCHEMA_VERSION,
    status: 'draft',
    moderationStatus: 'not_submitted',
    contributor: { contributorId: 'user-001', displayName: 'Jane Cook' },
    createdAt: 1_700_000_000_000,
    updatedAt: 1_700_000_000_000,
    title: 'Untitled soup idea',
  };

  return { ...base, ...overrides };
}
