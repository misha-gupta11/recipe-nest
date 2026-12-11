import { getMeasurementUnit, type MeasurementUnitRegistryId } from './measurementUnit.ts';

export type ConversionUnsupportedReason =
  | 'invalid_amount'
  | 'unknown_unit'
  | 'cross_dimension'
  | 'non_convertible_unit'
  | 'non_finite_result';

export type ConversionResult =
  | { type: 'converted'; amount: number; fromUnitId: MeasurementUnitRegistryId; toUnitId: MeasurementUnitRegistryId }
  | {
      type: 'unsupported';
      reason: ConversionUnsupportedReason;
      fromUnitId: string;
      toUnitId: string;
    };

/**
 * Converts `amount` of `fromUnitId` into `toUnitId`, at full calculation
 * precision (no rounding — see shared/units/quantityParsing.ts's
 * `formatAmount` for display rounding). Supports mass-to-mass and
 * volume-to-volume only, in either direction (metric-to-US and
 * US-to-metric alike, since both directions just divide by the target
 * unit's base-unit factor).
 *
 * Deliberately unsupported, always, regardless of input:
 *  - Mass <-> volume (would need ingredient-specific density; this module
 *    never introduces a guessed density value).
 *  - Any count/descriptive unit (piece, can, package, pinch, …) — these
 *    carry no conversion factor at all, since "a pinch" or "a can" has no
 *    universal definition and container-size information is not something
 *    this module has.
 *
 * A result that would overflow to a non-finite value (e.g. converting an
 * amount near `Number.MAX_VALUE` into a smaller unit) is also reported as
 * `unsupported` (`non_finite_result`) rather than returned as `Infinity` —
 * this module never returns a non-finite "converted" amount.
 */
export function convertQuantity(
  amount: number,
  fromUnitId: string,
  toUnitId: string,
): ConversionResult {
  if (!Number.isFinite(amount) || amount < 0) {
    return { type: 'unsupported', reason: 'invalid_amount', fromUnitId, toUnitId };
  }

  const fromUnit = getMeasurementUnit(fromUnitId);
  const toUnit = getMeasurementUnit(toUnitId);

  if (fromUnit === undefined || toUnit === undefined) {
    return { type: 'unsupported', reason: 'unknown_unit', fromUnitId, toUnitId };
  }

  if (fromUnit.toBaseUnitFactor === undefined || toUnit.toBaseUnitFactor === undefined) {
    return { type: 'unsupported', reason: 'non_convertible_unit', fromUnitId, toUnitId };
  }

  if (fromUnit.dimension !== toUnit.dimension) {
    return { type: 'unsupported', reason: 'cross_dimension', fromUnitId, toUnitId };
  }

  const amountInBaseUnit = amount * fromUnit.toBaseUnitFactor;
  const convertedAmount = amountInBaseUnit / toUnit.toBaseUnitFactor;

  if (!Number.isFinite(convertedAmount)) {
    return { type: 'unsupported', reason: 'non_finite_result', fromUnitId, toUnitId };
  }

  return { type: 'converted', amount: convertedAmount, fromUnitId: fromUnit.id, toUnitId: toUnit.id };
}
