/**
 * The Phase 0 Step 5 measurement unit registry. This is DELIBERATELY a
 * separate, richer vocabulary from the simpler, flat `MeasurementUnitId`
 * in shared/schemas/quantity.ts (kept there, unchanged, for backward
 * compatibility with the Step 4 `Ingredient.unit` field — see
 * docs/architecture.md §7b). This registry is what
 * shared/units/unitNormalization.ts, conversion.ts and servingScale.ts
 * operate on, and it distinguishes conventions the Step 4 enum does not:
 *
 *  - Mass ounces ("ounce") are a separate id from fluid ounces
 *    ("fluid_ounce_us") — already true in the Step 4 enum too.
 *  - A US customary cup ("cup_us", 236.5882365 mL) is a SEPARATE id from a
 *    metric cup ("cup_metric", 250 mL) — the Step 4 enum had one flat
 *    "cup" id with no such distinction.
 *
 * All volume/mass conversion factors below are either exact by
 * international definition (the international pound/yard agreement, and
 * the US customary gallon = 3.785411784 L exactly) or the commonly used
 * exact-by-convention US customary kitchen-measure factors derived from
 * it. Count/descriptive units carry no factor and are not convertible.
 */

export type MeasurementDimension = 'mass' | 'volume' | 'count';
export type MeasurementSystem = 'metric' | 'us_customary' | 'universal';

export interface MeasurementUnitEntry {
  readonly id: string;
  readonly label: string;
  readonly abbreviation: string;
  readonly dimension: MeasurementDimension;
  readonly system: MeasurementSystem;
  /**
   * Conversion factor to this dimension's base unit (gram for mass,
   * milliliter for volume). Absent for count/descriptive units, which are
   * never convertible to mass or volume without explicit, ingredient- or
   * package-specific information this registry does not have.
   */
  readonly toBaseUnitFactor?: number;
}

const MASS_UNITS: readonly MeasurementUnitEntry[] = [
  { id: 'milligram', label: 'Milligram', abbreviation: 'mg', dimension: 'mass', system: 'metric', toBaseUnitFactor: 0.001 },
  { id: 'gram', label: 'Gram', abbreviation: 'g', dimension: 'mass', system: 'metric', toBaseUnitFactor: 1 },
  { id: 'kilogram', label: 'Kilogram', abbreviation: 'kg', dimension: 'mass', system: 'metric', toBaseUnitFactor: 1000 },
  // Avoirdupois (mass) ounce/pound — exact by the international pound/yard agreement (1959): 1 lb = 453.59237 g exactly.
  { id: 'ounce', label: 'Ounce', abbreviation: 'oz', dimension: 'mass', system: 'us_customary', toBaseUnitFactor: 28.349523125 },
  { id: 'pound', label: 'Pound', abbreviation: 'lb', dimension: 'mass', system: 'us_customary', toBaseUnitFactor: 453.59237 },
];

const VOLUME_UNITS: readonly MeasurementUnitEntry[] = [
  { id: 'milliliter', label: 'Milliliter', abbreviation: 'mL', dimension: 'volume', system: 'metric', toBaseUnitFactor: 1 },
  { id: 'liter', label: 'Liter', abbreviation: 'L', dimension: 'volume', system: 'metric', toBaseUnitFactor: 1000 },
  // US customary kitchen measures, exact-by-convention from 1 US gallon = 3.785411784 L exactly.
  {
    id: 'teaspoon',
    label: 'Teaspoon',
    abbreviation: 'tsp',
    dimension: 'volume',
    system: 'us_customary',
    toBaseUnitFactor: 4.92892159375,
  },
  {
    id: 'tablespoon',
    label: 'Tablespoon',
    abbreviation: 'tbsp',
    dimension: 'volume',
    system: 'us_customary',
    toBaseUnitFactor: 14.78676478125,
  },
  {
    id: 'cup_us',
    label: 'Cup (US customary)',
    abbreviation: 'cup (US)',
    dimension: 'volume',
    system: 'us_customary',
    toBaseUnitFactor: 236.5882365,
  },
  {
    id: 'cup_metric',
    label: 'Cup (metric)',
    abbreviation: 'cup (metric)',
    dimension: 'volume',
    system: 'metric',
    toBaseUnitFactor: 250,
  },
  {
    id: 'fluid_ounce_us',
    label: 'Fluid ounce (US)',
    abbreviation: 'fl oz',
    dimension: 'volume',
    system: 'us_customary',
    toBaseUnitFactor: 29.5735295625,
  },
  {
    id: 'pint_us',
    label: 'Pint (US customary)',
    abbreviation: 'pt',
    dimension: 'volume',
    system: 'us_customary',
    toBaseUnitFactor: 473.176473,
  },
  {
    id: 'quart_us',
    label: 'Quart (US customary)',
    abbreviation: 'qt',
    dimension: 'volume',
    system: 'us_customary',
    toBaseUnitFactor: 946.352946,
  },
  {
    id: 'gallon_us',
    label: 'Gallon (US customary)',
    abbreviation: 'gal',
    dimension: 'volume',
    system: 'us_customary',
    toBaseUnitFactor: 3785.411784,
  },
];

const COUNT_UNITS: readonly MeasurementUnitEntry[] = [
  'piece',
  'whole',
  'clove',
  'slice',
  'bunch',
  'sprig',
  'pinch',
  'dash',
  'handful',
  'package',
  'can',
  'bottle',
  'stick',
  'other',
].map((id) => ({
  id,
  label: id.charAt(0).toUpperCase() + id.slice(1),
  abbreviation: id,
  dimension: 'count' as const,
  system: 'universal' as const,
}));

export const MEASUREMENT_UNITS: readonly MeasurementUnitEntry[] = [...MASS_UNITS, ...VOLUME_UNITS, ...COUNT_UNITS];

export const MEASUREMENT_UNIT_REGISTRY_IDS = MEASUREMENT_UNITS.map((unit) => unit.id);
export type MeasurementUnitRegistryId = (typeof MEASUREMENT_UNITS)[number]['id'];

const MEASUREMENT_UNITS_BY_ID: ReadonlyMap<string, MeasurementUnitEntry> = new Map(
  MEASUREMENT_UNITS.map((unit) => [unit.id, unit]),
);

export function getMeasurementUnit(id: string): MeasurementUnitEntry | undefined {
  return MEASUREMENT_UNITS_BY_ID.get(id);
}

export function isMeasurementUnitRegistryId(value: string): boolean {
  return MEASUREMENT_UNITS_BY_ID.has(value);
}
