import type { TaxonomyEntry } from '../types/common.ts';

/**
 * Religious dietary compatibility. Per docs/architecture.md §11.1 statuses
 * are "conflict_detected", "no_conflict_detected" or "unknown" — "Never
 * 'certified'." This file only names the two supported religions; the
 * status enum lives in schemas/dietaryClassification.ts.
 */
export const RELIGIOUS_DIET_IDS = ['halal', 'kosher'] as const;

export type ReligiousDietId = (typeof RELIGIOUS_DIET_IDS)[number];

const ENTRIES: ReadonlyArray<TaxonomyEntry<ReligiousDietId>> = [
  { id: 'halal', label: 'Halal' },
  { id: 'kosher', label: 'Kosher' },
];

export const RELIGIOUS_DIETS: ReadonlyMap<ReligiousDietId, TaxonomyEntry<ReligiousDietId>> = new Map(
  ENTRIES.map((entry) => [entry.id, entry]),
);

export const RELIGIOUS_DIET_LIST: ReadonlyArray<TaxonomyEntry<ReligiousDietId>> = ENTRIES;

export function isReligiousDietId(value: string): value is ReligiousDietId {
  return RELIGIOUS_DIETS.has(value as ReligiousDietId);
}
