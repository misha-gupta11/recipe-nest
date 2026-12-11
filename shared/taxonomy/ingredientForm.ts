import type { TaxonomyEntry } from '../types/common.ts';

/**
 * Forms an ingredient can take. Used to preserve meaningful distinctions
 * (fresh vs. dried, whole vs. ground, raw vs. cooked, …) WITHOUT splitting
 * one ingredient into multiple canonical entries for every form it can
 * appear in — see shared/reference/ingredientLibraryData.ts and
 * shared/reference/ingredientNormalization.ts, where an individual alias
 * can declare the form it implies (e.g. "ground coriander" implies
 * `ground` on the same `coriander_seeds` canonical id as "coriander
 * seeds"). Not exhaustive — "other" keeps it extensible.
 */
export const INGREDIENT_FORM_IDS = [
  'fresh',
  'dried',
  'whole',
  'split',
  'ground',
  'powder',
  'paste',
  'minced',
  'grated',
  'sliced',
  'canned',
  'frozen',
  'raw',
  'cooked',
  'roasted',
  'other',
] as const;

export type IngredientFormId = (typeof INGREDIENT_FORM_IDS)[number];

const ENTRIES: ReadonlyArray<TaxonomyEntry<IngredientFormId>> = [
  { id: 'fresh', label: 'Fresh' },
  { id: 'dried', label: 'Dried' },
  { id: 'whole', label: 'Whole' },
  { id: 'split', label: 'Split' },
  { id: 'ground', label: 'Ground' },
  { id: 'powder', label: 'Powder' },
  { id: 'paste', label: 'Paste' },
  { id: 'minced', label: 'Minced' },
  { id: 'grated', label: 'Grated' },
  { id: 'sliced', label: 'Sliced' },
  { id: 'canned', label: 'Canned' },
  { id: 'frozen', label: 'Frozen' },
  { id: 'raw', label: 'Raw' },
  { id: 'cooked', label: 'Cooked' },
  { id: 'roasted', label: 'Roasted' },
  { id: 'other', label: 'Other' },
];

export const INGREDIENT_FORMS: ReadonlyMap<IngredientFormId, TaxonomyEntry<IngredientFormId>> = new Map(
  ENTRIES.map((entry) => [entry.id, entry]),
);

export const INGREDIENT_FORM_LIST: ReadonlyArray<TaxonomyEntry<IngredientFormId>> = ENTRIES;

export function isIngredientFormId(value: string): value is IngredientFormId {
  return INGREDIENT_FORMS.has(value as IngredientFormId);
}
