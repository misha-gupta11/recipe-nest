import type { TaxonomyEntry } from '../types/common.ts';

/**
 * The nine major US food allergens, per docs/architecture.md §11.1.
 */
export const MAJOR_ALLERGEN_IDS = [
  'milk',
  'eggs',
  'peanuts',
  'tree_nuts',
  'wheat',
  'soy',
  'fish',
  'crustacean_shellfish',
  'sesame',
] as const;

/**
 * Additional allergens and ingredient-exclusion categories beyond the
 * major nine.
 */
export const ADDITIONAL_ALLERGEN_IDS = [
  'mollusks',
  'mustard',
  'celery',
  'lupin',
  'coconut',
  'corn',
  'other_legumes',
  'fruits',
  'alliums',
  'spices',
] as const;

/**
 * Individual subtypes of major/additional allergens (tree nuts, fish and
 * shellfish are the subtyped groups called out in the product spec).
 * Each subtype's `parentId` names the major or additional allergen it
 * narrows. Excluding the parent implicitly excludes every subtype;
 * excluding one subtype marks the unspecified parent-level flag as
 * "possible" — that merge behaviour belongs to a future classification
 * step, not this taxonomy.
 */
export const ALLERGEN_SUBTYPE_IDS = [
  // Tree nuts
  'almond',
  'cashew',
  'walnut',
  'pecan',
  'pistachio',
  'hazelnut',
  'brazil_nut',
  'macadamia',
  'pine_nut',
  // Fish
  'salmon',
  'tuna',
  'cod',
  'halibut',
  // Crustacean shellfish
  'shrimp',
  'crab',
  'lobster',
  'crayfish',
  // Mollusks
  'clam',
  'mussel',
  'oyster',
  'scallop',
  'squid',
  'octopus',
] as const;

export const ALLERGEN_IDS = [...MAJOR_ALLERGEN_IDS, ...ADDITIONAL_ALLERGEN_IDS, ...ALLERGEN_SUBTYPE_IDS] as const;

export type MajorAllergenId = (typeof MAJOR_ALLERGEN_IDS)[number];
export type AdditionalAllergenId = (typeof ADDITIONAL_ALLERGEN_IDS)[number];
export type AllergenSubtypeId = (typeof ALLERGEN_SUBTYPE_IDS)[number];
export type AllergenId = (typeof ALLERGEN_IDS)[number];

/** Prefix for a contributor- or user-defined allergen exclusion not in the fixed taxonomy. */
export const CUSTOM_ALLERGEN_PREFIX = 'custom:';

const ENTRIES: ReadonlyArray<TaxonomyEntry<AllergenId>> = [
  { id: 'milk', label: 'Milk' },
  { id: 'eggs', label: 'Eggs' },
  { id: 'peanuts', label: 'Peanuts' },
  { id: 'tree_nuts', label: 'Tree nuts' },
  { id: 'wheat', label: 'Wheat' },
  { id: 'soy', label: 'Soy' },
  { id: 'fish', label: 'Fish' },
  { id: 'crustacean_shellfish', label: 'Crustacean shellfish' },
  { id: 'sesame', label: 'Sesame' },

  { id: 'mollusks', label: 'Mollusks' },
  { id: 'mustard', label: 'Mustard' },
  { id: 'celery', label: 'Celery' },
  { id: 'lupin', label: 'Lupin' },
  { id: 'coconut', label: 'Coconut' },
  { id: 'corn', label: 'Corn' },
  { id: 'other_legumes', label: 'Other legumes' },
  { id: 'fruits', label: 'Fruits' },
  { id: 'alliums', label: 'Alliums' },
  { id: 'spices', label: 'Spices' },

  { id: 'almond', label: 'Almond', parentId: 'tree_nuts' },
  { id: 'cashew', label: 'Cashew', parentId: 'tree_nuts' },
  { id: 'walnut', label: 'Walnut', parentId: 'tree_nuts' },
  { id: 'pecan', label: 'Pecan', parentId: 'tree_nuts' },
  { id: 'pistachio', label: 'Pistachio', parentId: 'tree_nuts' },
  { id: 'hazelnut', label: 'Hazelnut', parentId: 'tree_nuts' },
  { id: 'brazil_nut', label: 'Brazil nut', parentId: 'tree_nuts' },
  { id: 'macadamia', label: 'Macadamia', parentId: 'tree_nuts' },
  { id: 'pine_nut', label: 'Pine nut', parentId: 'tree_nuts' },

  { id: 'salmon', label: 'Salmon', parentId: 'fish' },
  { id: 'tuna', label: 'Tuna', parentId: 'fish' },
  { id: 'cod', label: 'Cod', parentId: 'fish' },
  { id: 'halibut', label: 'Halibut', parentId: 'fish' },

  { id: 'shrimp', label: 'Shrimp', parentId: 'crustacean_shellfish' },
  { id: 'crab', label: 'Crab', parentId: 'crustacean_shellfish' },
  { id: 'lobster', label: 'Lobster', parentId: 'crustacean_shellfish' },
  { id: 'crayfish', label: 'Crayfish', parentId: 'crustacean_shellfish' },

  { id: 'clam', label: 'Clam', parentId: 'mollusks' },
  { id: 'mussel', label: 'Mussel', parentId: 'mollusks' },
  { id: 'oyster', label: 'Oyster', parentId: 'mollusks' },
  { id: 'scallop', label: 'Scallop', parentId: 'mollusks' },
  { id: 'squid', label: 'Squid', parentId: 'mollusks' },
  { id: 'octopus', label: 'Octopus', parentId: 'mollusks' },
];

export const ALLERGENS: ReadonlyMap<AllergenId, TaxonomyEntry<AllergenId>> = new Map(
  ENTRIES.map((entry) => [entry.id, entry]),
);

export const ALLERGEN_LIST: ReadonlyArray<TaxonomyEntry<AllergenId>> = ENTRIES;

export function isAllergenId(value: string): value is AllergenId {
  return ALLERGENS.has(value as AllergenId);
}

/** True for a known taxonomy allergen id, or a well-formed `custom:<label>` reference. */
export function isAllergenReference(value: string): boolean {
  if (isAllergenId(value)) {
    return true;
  }
  return value.startsWith(CUSTOM_ALLERGEN_PREFIX) && value.length > CUSTOM_ALLERGEN_PREFIX.length;
}

/**
 * Documented merge-order reference only (docs/architecture.md §11.3):
 * detected > possible > unknown > not_detected. No merge function is
 * implemented here — building the classification engine is a later step.
 */
export const ALLERGEN_STATUS_PRECEDENCE = ['detected', 'possible', 'unknown', 'not_detected'] as const;
