import type { TaxonomyEntry } from '../types/common.ts';

/**
 * International cuisine taxonomy. Deliberately extensible: broad regional
 * buckets (e.g. "european") carry example sub-regional entries via
 * `parentId`, but a recipe is never forced to pick a sub-region it doesn't
 * know — the broad bucket, "regional", "fusion", "other" or "unknown"
 * always remain valid, uncertainty-preserving choices.
 */
export const CUISINE_IDS = [
  // South Asian
  'indian',
  'nepali',
  'pakistani',
  'bangladeshi',
  'sri_lankan',
  // East Asian
  'chinese',
  'japanese',
  'korean',
  // Southeast Asian
  'thai',
  'vietnamese',
  'other_southeast_asian',
  // Middle Eastern
  'middle_eastern',
  'levantine',
  'persian',
  'turkish',
  'gulf',
  // African
  'african',
  'north_african',
  'west_african',
  'east_african',
  'ethiopian',
  // European
  'european',
  'western_european',
  'eastern_european',
  'mediterranean_european',
  'scandinavian',
  // North American
  'north_american',
  'american_regional',
  'cajun_creole',
  'canadian',
  // Latin American
  'latin_american',
  'mexican',
  'brazilian',
  'peruvian',
  'argentinian',
  // Caribbean
  'caribbean',
  // Catch-alls — always valid when more specific information is unavailable
  'regional',
  'fusion',
  'other',
  'unknown',
] as const;

export type CuisineId = (typeof CUISINE_IDS)[number];

const ENTRIES: ReadonlyArray<TaxonomyEntry<CuisineId>> = [
  { id: 'indian', label: 'Indian' },
  { id: 'nepali', label: 'Nepali' },
  { id: 'pakistani', label: 'Pakistani' },
  { id: 'bangladeshi', label: 'Bangladeshi' },
  { id: 'sri_lankan', label: 'Sri Lankan' },

  { id: 'chinese', label: 'Chinese' },
  { id: 'japanese', label: 'Japanese' },
  { id: 'korean', label: 'Korean' },

  { id: 'thai', label: 'Thai' },
  { id: 'vietnamese', label: 'Vietnamese' },
  { id: 'other_southeast_asian', label: 'Other Southeast Asian' },

  { id: 'middle_eastern', label: 'Middle Eastern' },
  { id: 'levantine', label: 'Levantine', parentId: 'middle_eastern' },
  { id: 'persian', label: 'Persian', parentId: 'middle_eastern' },
  { id: 'turkish', label: 'Turkish', parentId: 'middle_eastern' },
  { id: 'gulf', label: 'Gulf', parentId: 'middle_eastern' },

  { id: 'african', label: 'African' },
  { id: 'north_african', label: 'North African', parentId: 'african' },
  { id: 'west_african', label: 'West African', parentId: 'african' },
  { id: 'east_african', label: 'East African', parentId: 'african' },
  { id: 'ethiopian', label: 'Ethiopian', parentId: 'african' },

  { id: 'european', label: 'European' },
  { id: 'western_european', label: 'Western European', parentId: 'european' },
  { id: 'eastern_european', label: 'Eastern European', parentId: 'european' },
  { id: 'mediterranean_european', label: 'Mediterranean European', parentId: 'european' },
  { id: 'scandinavian', label: 'Scandinavian', parentId: 'european' },

  { id: 'north_american', label: 'North American' },
  { id: 'american_regional', label: 'American regional', parentId: 'north_american' },
  { id: 'cajun_creole', label: 'Cajun & Creole', parentId: 'north_american' },
  { id: 'canadian', label: 'Canadian', parentId: 'north_american' },

  { id: 'latin_american', label: 'Latin American' },
  { id: 'mexican', label: 'Mexican', parentId: 'latin_american' },
  { id: 'brazilian', label: 'Brazilian', parentId: 'latin_american' },
  { id: 'peruvian', label: 'Peruvian', parentId: 'latin_american' },
  { id: 'argentinian', label: 'Argentinian', parentId: 'latin_american' },

  { id: 'caribbean', label: 'Caribbean' },

  { id: 'regional', label: 'Regional / local specialty' },
  { id: 'fusion', label: 'Fusion' },
  { id: 'other', label: 'Other' },
  { id: 'unknown', label: 'Unknown' },
];

export const CUISINES: ReadonlyMap<CuisineId, TaxonomyEntry<CuisineId>> = new Map(
  ENTRIES.map((entry) => [entry.id, entry]),
);

export const CUISINE_LIST: ReadonlyArray<TaxonomyEntry<CuisineId>> = ENTRIES;

export function isCuisineId(value: string): value is CuisineId {
  return CUISINES.has(value as CuisineId);
}
