import type { TaxonomyEntry } from '../types/common.ts';

/**
 * Common cooking equipment/tools a recipe can call for. Not exhaustive —
 * "other" keeps the taxonomy extensible without forcing a guess. This
 * mirrors docs/architecture.md §4's "ingredient-based and cooking-tool
 * filtering" line item at the taxonomy level only; filtering itself is a
 * later step.
 */
export const EQUIPMENT_IDS = [
  'oven',
  'stovetop',
  'microwave',
  'slow_cooker',
  'pressure_cooker',
  'air_fryer',
  'grill',
  'smoker',
  'blender',
  'food_processor',
  'stand_mixer',
  'hand_mixer',
  'rice_cooker',
  'wok',
  'cast_iron_skillet',
  'dutch_oven',
  'baking_sheet',
  'baking_pan',
  'thermometer',
  'mandoline',
  'other',
] as const;

export type EquipmentId = (typeof EQUIPMENT_IDS)[number];

const ENTRIES: ReadonlyArray<TaxonomyEntry<EquipmentId>> = [
  { id: 'oven', label: 'Oven' },
  { id: 'stovetop', label: 'Stovetop' },
  { id: 'microwave', label: 'Microwave' },
  { id: 'slow_cooker', label: 'Slow cooker' },
  { id: 'pressure_cooker', label: 'Pressure cooker / Instant Pot' },
  { id: 'air_fryer', label: 'Air fryer' },
  { id: 'grill', label: 'Grill' },
  { id: 'smoker', label: 'Smoker' },
  { id: 'blender', label: 'Blender' },
  { id: 'food_processor', label: 'Food processor' },
  { id: 'stand_mixer', label: 'Stand mixer' },
  { id: 'hand_mixer', label: 'Hand mixer' },
  { id: 'rice_cooker', label: 'Rice cooker' },
  { id: 'wok', label: 'Wok' },
  { id: 'cast_iron_skillet', label: 'Cast iron skillet' },
  { id: 'dutch_oven', label: 'Dutch oven' },
  { id: 'baking_sheet', label: 'Baking sheet' },
  { id: 'baking_pan', label: 'Baking pan' },
  { id: 'thermometer', label: 'Thermometer' },
  { id: 'mandoline', label: 'Mandoline' },
  { id: 'other', label: 'Other' },
];

export const EQUIPMENT: ReadonlyMap<EquipmentId, TaxonomyEntry<EquipmentId>> = new Map(
  ENTRIES.map((entry) => [entry.id, entry]),
);

export const EQUIPMENT_LIST: ReadonlyArray<TaxonomyEntry<EquipmentId>> = ENTRIES;

export function isEquipmentId(value: string): value is EquipmentId {
  return EQUIPMENT.has(value as EquipmentId);
}
