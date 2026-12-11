import { describe, expect, it } from 'vitest';
import { MEASUREMENT_UNITS, MEASUREMENT_UNIT_REGISTRY_IDS, getMeasurementUnit, isMeasurementUnitRegistryId } from '../measurementUnit.ts';

describe('measurement unit registry', () => {
  it('has no duplicate ids', () => {
    expect(new Set(MEASUREMENT_UNIT_REGISTRY_IDS).size).toBe(MEASUREMENT_UNIT_REGISTRY_IDS.length);
  });

  it('includes every mass unit from the spec', () => {
    for (const id of ['milligram', 'gram', 'kilogram', 'ounce', 'pound']) {
      expect(getMeasurementUnit(id)?.dimension).toBe('mass');
    }
  });

  it('includes every volume unit from the spec', () => {
    for (const id of ['milliliter', 'liter', 'teaspoon', 'tablespoon', 'fluid_ounce_us', 'pint_us', 'quart_us', 'gallon_us']) {
      expect(getMeasurementUnit(id)?.dimension).toBe('volume');
    }
  });

  it('distinguishes US customary cups from metric cups', () => {
    const cupUs = getMeasurementUnit('cup_us');
    const cupMetric = getMeasurementUnit('cup_metric');
    expect(cupUs?.toBaseUnitFactor).toBeCloseTo(236.5882365, 6);
    expect(cupMetric?.toBaseUnitFactor).toBe(250);
    expect(cupUs?.toBaseUnitFactor).not.toBe(cupMetric?.toBaseUnitFactor);
  });

  it('distinguishes mass ounces from fluid ounces', () => {
    const massOunce = getMeasurementUnit('ounce');
    const fluidOunce = getMeasurementUnit('fluid_ounce_us');
    expect(massOunce?.dimension).toBe('mass');
    expect(fluidOunce?.dimension).toBe('volume');
    expect(massOunce?.toBaseUnitFactor).not.toBe(fluidOunce?.toBaseUnitFactor);
  });

  it('includes every count/descriptive unit from the spec with no conversion factor', () => {
    for (const id of [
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
    ]) {
      const unit = getMeasurementUnit(id);
      expect(unit?.dimension).toBe('count');
      expect(unit?.toBaseUnitFactor).toBeUndefined();
    }
  });

  it('uses the exact international pound and US gallon definitions', () => {
    expect(getMeasurementUnit('pound')?.toBaseUnitFactor).toBe(453.59237);
    expect(getMeasurementUnit('ounce')?.toBaseUnitFactor).toBe(28.349523125);
    expect(getMeasurementUnit('gallon_us')?.toBaseUnitFactor).toBe(3785.411784);
  });

  it('isMeasurementUnitRegistryId accepts a real id and rejects a fake one', () => {
    expect(isMeasurementUnitRegistryId('gram')).toBe(true);
    expect(isMeasurementUnitRegistryId('furlong')).toBe(false);
  });

  it('getMeasurementUnit returns undefined for an unknown id', () => {
    expect(getMeasurementUnit('furlong')).toBeUndefined();
  });

  it('every registered unit appears exactly once in MEASUREMENT_UNITS', () => {
    expect(MEASUREMENT_UNITS).toHaveLength(MEASUREMENT_UNIT_REGISTRY_IDS.length);
  });
});
