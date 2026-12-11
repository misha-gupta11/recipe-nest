import { getMeasurementUnit, type MeasurementUnitRegistryId } from './measurementUnit.ts';

export type UnitNormalizationResult =
  | { type: 'exact'; unitId: MeasurementUnitRegistryId; originalText: string }
  | { type: 'alias'; unitId: MeasurementUnitRegistryId; originalText: string }
  | { type: 'ambiguous'; candidateUnitIds: readonly MeasurementUnitRegistryId[]; note?: string; originalText: string }
  | { type: 'unknown'; originalText: string };

/**
 * DOCUMENTED CONVENTIONS used by this normalizer (see also
 * docs/architecture.md §7b):
 *
 *  - Bare "cup"/"cups" is AMBIGUOUS between a US customary cup
 *    (236.5882365 mL) and a metric cup (250 mL) — about a 6% difference
 *    that recipe text alone does not resolve. Only "US cup(s)" or
 *    "metric cup(s)" are unambiguous.
 *  - Bare "oz"/"ounce(s)" is treated as the MASS ounce, by the
 *    near-universal English recipe-writing convention that a fluid ounce
 *    is always written with an explicit "fl" qualifier ("fl oz",
 *    "fluid ounce"). This is a documented convention, not a guess.
 *  - The single uppercase letter "T" means tablespoon and the single
 *    lowercase letter "t" means teaspoon — a well-known case-SENSITIVE
 *    kitchen shorthand, checked before all other matching is folded to
 *    lowercase.
 *  - Pint/quart/gallon/fluid-ounce/teaspoon/tablespoon here are US
 *    customary only. Imperial (UK) variants are NOT modeled — a known
 *    limitation, not an assumed equivalence.
 */

const AMBIGUOUS_CUP_NOTE =
  'A US customary cup (236.5882365 mL) and a metric cup (250 mL) differ by about 6%; plain "cup" does not say which was meant.';

type Resolution =
  | { type: 'exact' | 'alias'; unitId: MeasurementUnitRegistryId }
  | { type: 'ambiguous'; candidateUnitIds: readonly MeasurementUnitRegistryId[]; note?: string };

const UNIT_ALIAS_TABLE: ReadonlyArray<readonly [string, Resolution]> = [
  // Mass
  ['mg', { type: 'alias', unitId: 'milligram' }],
  ['milligram', { type: 'exact', unitId: 'milligram' }],
  ['milligrams', { type: 'alias', unitId: 'milligram' }],
  ['g', { type: 'alias', unitId: 'gram' }],
  ['gm', { type: 'alias', unitId: 'gram' }],
  ['gms', { type: 'alias', unitId: 'gram' }],
  ['gram', { type: 'exact', unitId: 'gram' }],
  ['grams', { type: 'alias', unitId: 'gram' }],
  ['kg', { type: 'alias', unitId: 'kilogram' }],
  ['kilo', { type: 'alias', unitId: 'kilogram' }],
  ['kilos', { type: 'alias', unitId: 'kilogram' }],
  ['kilogram', { type: 'exact', unitId: 'kilogram' }],
  ['kilograms', { type: 'alias', unitId: 'kilogram' }],
  ['oz', { type: 'alias', unitId: 'ounce' }],
  ['ounce', { type: 'exact', unitId: 'ounce' }],
  ['ounces', { type: 'alias', unitId: 'ounce' }],
  ['lb', { type: 'alias', unitId: 'pound' }],
  ['lbs', { type: 'alias', unitId: 'pound' }],
  ['pound', { type: 'exact', unitId: 'pound' }],
  ['pounds', { type: 'alias', unitId: 'pound' }],

  // Volume
  ['ml', { type: 'alias', unitId: 'milliliter' }],
  ['milliliter', { type: 'exact', unitId: 'milliliter' }],
  ['milliliters', { type: 'alias', unitId: 'milliliter' }],
  ['millilitre', { type: 'alias', unitId: 'milliliter' }],
  ['millilitres', { type: 'alias', unitId: 'milliliter' }],
  ['l', { type: 'alias', unitId: 'liter' }],
  ['liter', { type: 'exact', unitId: 'liter' }],
  ['liters', { type: 'alias', unitId: 'liter' }],
  ['litre', { type: 'alias', unitId: 'liter' }],
  ['litres', { type: 'alias', unitId: 'liter' }],
  ['tsp', { type: 'alias', unitId: 'teaspoon' }],
  ['tsps', { type: 'alias', unitId: 'teaspoon' }],
  ['teaspoon', { type: 'exact', unitId: 'teaspoon' }],
  ['teaspoons', { type: 'alias', unitId: 'teaspoon' }],
  ['tbsp', { type: 'alias', unitId: 'tablespoon' }],
  ['tbsps', { type: 'alias', unitId: 'tablespoon' }],
  ['tbs', { type: 'alias', unitId: 'tablespoon' }],
  ['tablespoon', { type: 'exact', unitId: 'tablespoon' }],
  ['tablespoons', { type: 'alias', unitId: 'tablespoon' }],
  ['cup', { type: 'ambiguous', candidateUnitIds: ['cup_us', 'cup_metric'], note: AMBIGUOUS_CUP_NOTE }],
  ['cups', { type: 'ambiguous', candidateUnitIds: ['cup_us', 'cup_metric'], note: AMBIGUOUS_CUP_NOTE }],
  ['us cup', { type: 'exact', unitId: 'cup_us' }],
  ['us cups', { type: 'alias', unitId: 'cup_us' }],
  ['metric cup', { type: 'exact', unitId: 'cup_metric' }],
  ['metric cups', { type: 'alias', unitId: 'cup_metric' }],
  ['fl oz', { type: 'alias', unitId: 'fluid_ounce_us' }],
  ['floz', { type: 'alias', unitId: 'fluid_ounce_us' }],
  ['fluid ounce', { type: 'exact', unitId: 'fluid_ounce_us' }],
  ['fluid ounces', { type: 'alias', unitId: 'fluid_ounce_us' }],
  ['pt', { type: 'alias', unitId: 'pint_us' }],
  ['pint', { type: 'exact', unitId: 'pint_us' }],
  ['pints', { type: 'alias', unitId: 'pint_us' }],
  ['qt', { type: 'alias', unitId: 'quart_us' }],
  ['quart', { type: 'exact', unitId: 'quart_us' }],
  ['quarts', { type: 'alias', unitId: 'quart_us' }],
  ['gal', { type: 'alias', unitId: 'gallon_us' }],
  ['gallon', { type: 'exact', unitId: 'gallon_us' }],
  ['gallons', { type: 'alias', unitId: 'gallon_us' }],

  // Count / descriptive
  ['piece', { type: 'exact', unitId: 'piece' }],
  ['pieces', { type: 'alias', unitId: 'piece' }],
  ['pc', { type: 'alias', unitId: 'piece' }],
  ['pcs', { type: 'alias', unitId: 'piece' }],
  ['whole', { type: 'exact', unitId: 'whole' }],
  ['clove', { type: 'exact', unitId: 'clove' }],
  ['cloves', { type: 'alias', unitId: 'clove' }],
  ['slice', { type: 'exact', unitId: 'slice' }],
  ['slices', { type: 'alias', unitId: 'slice' }],
  ['bunch', { type: 'exact', unitId: 'bunch' }],
  ['bunches', { type: 'alias', unitId: 'bunch' }],
  ['sprig', { type: 'exact', unitId: 'sprig' }],
  ['sprigs', { type: 'alias', unitId: 'sprig' }],
  ['pinch', { type: 'exact', unitId: 'pinch' }],
  ['pinches', { type: 'alias', unitId: 'pinch' }],
  ['dash', { type: 'exact', unitId: 'dash' }],
  ['dashes', { type: 'alias', unitId: 'dash' }],
  ['handful', { type: 'exact', unitId: 'handful' }],
  ['handfuls', { type: 'alias', unitId: 'handful' }],
  ['package', { type: 'exact', unitId: 'package' }],
  ['packages', { type: 'alias', unitId: 'package' }],
  ['pkg', { type: 'alias', unitId: 'package' }],
  ['pkgs', { type: 'alias', unitId: 'package' }],
  ['pack', { type: 'alias', unitId: 'package' }],
  ['packs', { type: 'alias', unitId: 'package' }],
  ['can', { type: 'exact', unitId: 'can' }],
  ['cans', { type: 'alias', unitId: 'can' }],
  ['tin', { type: 'alias', unitId: 'can' }],
  ['tins', { type: 'alias', unitId: 'can' }],
  ['bottle', { type: 'exact', unitId: 'bottle' }],
  ['bottles', { type: 'alias', unitId: 'bottle' }],
  ['stick', { type: 'exact', unitId: 'stick' }],
  ['sticks', { type: 'alias', unitId: 'stick' }],
];

const UNIT_TABLE: ReadonlyMap<string, Resolution> = new Map(UNIT_ALIAS_TABLE);

function normalizeWhitespaceAndPunctuation(value: string): string {
  return value
    .normalize('NFKC')
    .trim()
    .replace(/\./g, '')
    .replace(/\s+/g, ' ');
}

/**
 * Resolves a raw unit label. Matching is exact after Unicode/whitespace/
 * punctuation normalization and lowercasing — except the single-character
 * "T"/"t" shorthand, which is checked case-sensitively first. Never
 * substring, never fuzzy; an unrecognized label is reported as `unknown`.
 */
export function normalizeUnitLabel(raw: string): UnitNormalizationResult {
  const originalText = raw;
  const normalized = normalizeWhitespaceAndPunctuation(raw);

  if (normalized.length === 0) {
    return { type: 'unknown', originalText };
  }

  // Case-sensitive kitchen shorthand, checked before folding case.
  if (normalized === 'T') {
    return { type: 'alias', unitId: 'tablespoon', originalText };
  }
  if (normalized === 't') {
    return { type: 'alias', unitId: 'teaspoon', originalText };
  }

  const folded = normalized.toLowerCase();
  const resolution = UNIT_TABLE.get(folded);

  if (resolution === undefined) {
    return { type: 'unknown', originalText };
  }

  if (resolution.type === 'ambiguous') {
    return { type: 'ambiguous', candidateUnitIds: resolution.candidateUnitIds, note: resolution.note, originalText };
  }

  return { type: resolution.type, unitId: resolution.unitId, originalText };
}

/** True if `id` is a registered measurement unit id, re-exported for convenience. */
export function isKnownMeasurementUnit(id: string): boolean {
  return getMeasurementUnit(id) !== undefined;
}
