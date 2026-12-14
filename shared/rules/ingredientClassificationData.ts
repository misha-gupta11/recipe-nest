import type { IngredientClassificationEntry } from './ingredientClassificationEntry.ts';
import { isKnownIngredientId } from '../reference/ingredientLibraryData.ts';

/**
 * Evidence-based classification metadata for the 78-entry canonical
 * ingredient library (shared/reference/ingredientLibraryData.ts), keyed by
 * the SAME `canonicalIngredientId`. Per docs/architecture.md §11.5: a
 * canonical ingredient with no entry here is UNKNOWN for every
 * classification purpose — `getIngredientClassification` returns
 * `undefined`, and every caller in shared/rules/ MUST treat that as
 * "unknown," never as "plant-derived"/"allergen-free"/"compatible" by
 * default.
 *
 * This file asserts ONLY what this engine has deliberately decided, never a
 * full recreation of a real product's ingredient list. Where composition
 * genuinely varies (soy sauce, vegetable oil, baking powder, peanut butter,
 * puff pastry), `compositionCertainty` is `'variable'`/`'composite'` and the
 * allergen/component fields reflect that uncertainty — see each entry's
 * `note`.
 *
 * `originCategory: 'plant'` is used as this engine's generic "not
 * animal-derived, not uncertain" bucket. Three entries (salt, baking soda,
 * yeast) are not literally plant matter (a mineral, a mineral compound and
 * a fungus respectively) — they are still `'plant'` here because no
 * dietary rule in shared/rules/dietaryClassification.ts ever needs to tell
 * plant matter apart from a mineral or a fungus; only "is this
 * animal-derived, and if so what kind" matters to those rules.
 */
export const INGREDIENT_CLASSIFICATIONS: readonly IngredientClassificationEntry[] = [
  // ---- vegetables ----
  { canonicalIngredientId: 'eggplant', originCategory: 'plant', compositionCertainty: 'single_ingredient' },
  { canonicalIngredientId: 'okra', originCategory: 'plant', compositionCertainty: 'single_ingredient' },
  {
    canonicalIngredientId: 'scallion',
    originCategory: 'plant',
    compositionCertainty: 'single_ingredient',
    isRootVegetable: false,
    allergenEvidence: [{ allergenId: 'alliums', certainty: 'direct' }],
    note: 'Not flagged as a root vegetable: harvested before a bulb forms (see shared/reference/ingredientLibraryData.ts).',
  },
  {
    canonicalIngredientId: 'onion',
    originCategory: 'plant',
    compositionCertainty: 'single_ingredient',
    isRootVegetable: true,
    allergenEvidence: [{ allergenId: 'alliums', certainty: 'direct' }],
  },
  {
    canonicalIngredientId: 'onion_powder',
    originCategory: 'plant',
    compositionCertainty: 'single_ingredient',
    isRootVegetable: true,
    allergenEvidence: [{ allergenId: 'alliums', certainty: 'direct' }],
  },
  {
    canonicalIngredientId: 'garlic',
    originCategory: 'plant',
    compositionCertainty: 'single_ingredient',
    isRootVegetable: true,
    allergenEvidence: [{ allergenId: 'alliums', certainty: 'direct' }],
  },
  {
    canonicalIngredientId: 'garlic_powder',
    originCategory: 'plant',
    compositionCertainty: 'single_ingredient',
    isRootVegetable: true,
    allergenEvidence: [{ allergenId: 'alliums', certainty: 'direct' }],
  },
  {
    canonicalIngredientId: 'ginger',
    originCategory: 'plant',
    compositionCertainty: 'single_ingredient',
    isRootVegetable: true,
    note: 'A rhizome (root-like underground stem), not an allium — no allergen tag; flagged root-vegetable for the Jain profile only.',
  },
  {
    canonicalIngredientId: 'ginger_powder',
    originCategory: 'plant',
    compositionCertainty: 'single_ingredient',
    isRootVegetable: true,
  },
  {
    canonicalIngredientId: 'tomato',
    originCategory: 'plant',
    compositionCertainty: 'single_ingredient',
    note: 'Botanically a fruit, but not tagged against the "fruits" allergen category here — this library files it under the "vegetables" ingredient category, and the "fruits" allergen tag is reserved for that category (see lemon/lime/tamarind/coconut below). A documented scope decision, not a safety claim.',
  },

  // ---- fruits ----
  {
    canonicalIngredientId: 'coconut',
    originCategory: 'plant',
    compositionCertainty: 'single_ingredient',
    allergenEvidence: [{ allergenId: 'coconut', certainty: 'direct' }],
  },
  {
    canonicalIngredientId: 'lemon',
    originCategory: 'plant',
    compositionCertainty: 'single_ingredient',
    allergenEvidence: [{ allergenId: 'fruits', certainty: 'direct' }],
  },
  {
    canonicalIngredientId: 'lime',
    originCategory: 'plant',
    compositionCertainty: 'single_ingredient',
    allergenEvidence: [{ allergenId: 'fruits', certainty: 'direct' }],
  },
  {
    canonicalIngredientId: 'tamarind',
    originCategory: 'plant',
    compositionCertainty: 'single_ingredient',
    allergenEvidence: [{ allergenId: 'fruits', certainty: 'direct' }],
  },

  // ---- herbs ----
  { canonicalIngredientId: 'coriander_leaves', originCategory: 'plant', compositionCertainty: 'single_ingredient' },
  { canonicalIngredientId: 'fenugreek_leaves', originCategory: 'plant', compositionCertainty: 'single_ingredient' },
  { canonicalIngredientId: 'basil', originCategory: 'plant', compositionCertainty: 'single_ingredient' },
  { canonicalIngredientId: 'mint', originCategory: 'plant', compositionCertainty: 'single_ingredient' },
  { canonicalIngredientId: 'curry_leaves', originCategory: 'plant', compositionCertainty: 'single_ingredient' },

  // ---- spices ----
  {
    canonicalIngredientId: 'coriander_seeds',
    originCategory: 'plant',
    compositionCertainty: 'single_ingredient',
    allergenEvidence: [{ allergenId: 'spices', certainty: 'direct' }],
  },
  {
    canonicalIngredientId: 'cumin_seeds',
    originCategory: 'plant',
    compositionCertainty: 'single_ingredient',
    allergenEvidence: [{ allergenId: 'spices', certainty: 'direct' }],
  },
  {
    canonicalIngredientId: 'turmeric',
    originCategory: 'plant',
    compositionCertainty: 'single_ingredient',
    isRootVegetable: true,
    allergenEvidence: [{ allergenId: 'spices', certainty: 'direct' }],
    note: 'A rhizome, flagged root-vegetable for the Jain profile even though it is categorized and sold as a spice, not a vegetable.',
  },
  {
    canonicalIngredientId: 'fenugreek_seeds',
    originCategory: 'plant',
    compositionCertainty: 'single_ingredient',
    allergenEvidence: [{ allergenId: 'spices', certainty: 'direct' }],
  },
  {
    canonicalIngredientId: 'mustard_seeds',
    originCategory: 'plant',
    compositionCertainty: 'single_ingredient',
    allergenEvidence: [
      { allergenId: 'mustard', certainty: 'direct' },
      { allergenId: 'spices', certainty: 'direct' },
    ],
  },
  {
    canonicalIngredientId: 'black_pepper',
    originCategory: 'plant',
    compositionCertainty: 'single_ingredient',
    allergenEvidence: [{ allergenId: 'spices', certainty: 'direct' }],
  },
  {
    canonicalIngredientId: 'red_chili_powder',
    originCategory: 'plant',
    compositionCertainty: 'single_ingredient',
    allergenEvidence: [{ allergenId: 'spices', certainty: 'direct' }],
  },
  {
    canonicalIngredientId: 'salt',
    originCategory: 'plant',
    compositionCertainty: 'single_ingredient',
    note: 'A mineral, not plant matter — see the file-level note on the "plant" bucket above. Not an allergen source.',
  },

  // ---- grains ----
  {
    canonicalIngredientId: 'oats',
    originCategory: 'plant',
    compositionCertainty: 'single_ingredient',
    note: 'Naturally gluten-free, but commonly grown/processed alongside wheat and subject to real-world cross-contact — see shared/rules/intoleranceClassification.ts, which deliberately does NOT classify oats "gluten_free: compatible" for this reason.',
  },
  {
    canonicalIngredientId: 'semolina',
    originCategory: 'plant',
    compositionCertainty: 'single_ingredient',
    allergenEvidence: [{ allergenId: 'wheat', certainty: 'direct' }],
    note: 'Milled from durum wheat.',
  },

  // ---- rice ----
  { canonicalIngredientId: 'rice', originCategory: 'plant', compositionCertainty: 'single_ingredient' },
  { canonicalIngredientId: 'basmati_rice', originCategory: 'plant', compositionCertainty: 'single_ingredient' },
  { canonicalIngredientId: 'brown_rice', originCategory: 'plant', compositionCertainty: 'single_ingredient' },
  { canonicalIngredientId: 'poha', originCategory: 'plant', compositionCertainty: 'single_ingredient' },

  // ---- flours ----
  {
    canonicalIngredientId: 'wheat_flour',
    originCategory: 'plant',
    compositionCertainty: 'single_ingredient',
    allergenEvidence: [{ allergenId: 'wheat', certainty: 'direct' }],
  },
  {
    canonicalIngredientId: 'all_purpose_flour',
    originCategory: 'plant',
    compositionCertainty: 'single_ingredient',
    allergenEvidence: [{ allergenId: 'wheat', certainty: 'direct' }],
  },
  {
    canonicalIngredientId: 'chickpea_flour',
    originCategory: 'plant',
    compositionCertainty: 'single_ingredient',
    allergenEvidence: [{ allergenId: 'other_legumes', certainty: 'direct' }],
  },
  { canonicalIngredientId: 'rice_flour', originCategory: 'plant', compositionCertainty: 'single_ingredient' },
  {
    canonicalIngredientId: 'cornstarch',
    originCategory: 'plant',
    compositionCertainty: 'single_ingredient',
    allergenEvidence: [{ allergenId: 'corn', certainty: 'direct' }],
  },

  // ---- pulses_and_legumes ----
  {
    canonicalIngredientId: 'masoor_dal',
    originCategory: 'plant',
    compositionCertainty: 'single_ingredient',
    allergenEvidence: [{ allergenId: 'other_legumes', certainty: 'direct' }],
  },
  {
    canonicalIngredientId: 'urad_dal',
    originCategory: 'plant',
    compositionCertainty: 'single_ingredient',
    allergenEvidence: [{ allergenId: 'other_legumes', certainty: 'direct' }],
  },
  {
    canonicalIngredientId: 'urad_whole',
    originCategory: 'plant',
    compositionCertainty: 'single_ingredient',
    allergenEvidence: [{ allergenId: 'other_legumes', certainty: 'direct' }],
  },
  {
    canonicalIngredientId: 'chana_dal',
    originCategory: 'plant',
    compositionCertainty: 'single_ingredient',
    allergenEvidence: [{ allergenId: 'other_legumes', certainty: 'direct' }],
  },
  {
    canonicalIngredientId: 'toor_dal',
    originCategory: 'plant',
    compositionCertainty: 'single_ingredient',
    allergenEvidence: [{ allergenId: 'other_legumes', certainty: 'direct' }],
  },
  {
    canonicalIngredientId: 'chickpeas',
    originCategory: 'plant',
    compositionCertainty: 'single_ingredient',
    allergenEvidence: [{ allergenId: 'other_legumes', certainty: 'direct' }],
  },

  // ---- nuts_and_seeds ----
  {
    canonicalIngredientId: 'almonds',
    originCategory: 'plant',
    compositionCertainty: 'single_ingredient',
    allergenEvidence: [
      { allergenId: 'tree_nuts', certainty: 'direct' },
      { allergenId: 'almond', certainty: 'direct' },
    ],
  },
  {
    canonicalIngredientId: 'cashews',
    originCategory: 'plant',
    compositionCertainty: 'single_ingredient',
    allergenEvidence: [
      { allergenId: 'tree_nuts', certainty: 'direct' },
      { allergenId: 'cashew', certainty: 'direct' },
    ],
  },
  {
    canonicalIngredientId: 'peanuts',
    originCategory: 'plant',
    compositionCertainty: 'single_ingredient',
    allergenEvidence: [{ allergenId: 'peanuts', certainty: 'direct' }],
  },
  {
    canonicalIngredientId: 'sesame_seeds',
    originCategory: 'plant',
    compositionCertainty: 'single_ingredient',
    allergenEvidence: [{ allergenId: 'sesame', certainty: 'direct' }],
  },

  // ---- dairy ----
  {
    canonicalIngredientId: 'milk',
    originCategory: 'dairy',
    compositionCertainty: 'single_ingredient',
    allergenEvidence: [{ allergenId: 'milk', certainty: 'direct' }],
  },
  {
    canonicalIngredientId: 'yogurt',
    originCategory: 'dairy',
    compositionCertainty: 'single_ingredient',
    allergenEvidence: [{ allergenId: 'milk', certainty: 'direct' }],
  },
  {
    canonicalIngredientId: 'paneer',
    originCategory: 'dairy',
    compositionCertainty: 'single_ingredient',
    // Traditionally acid-set (lemon juice, vinegar or whey) — there is no
    // rennet-coagulation process at all here, unlike many Western cheeses,
    // so `rennetSource` is deliberately left absent ("not applicable")
    // rather than set to 'confirmed_non_animal': the latter would imply a
    // rennet process was used and confirmed non-animal, which overstates
    // what is actually true (there is simply no rennet step to source).
    allergenEvidence: [{ allergenId: 'milk', certainty: 'direct' }],
    note: 'Traditionally acid-set, not rennet-set — unlike many Western cheeses, so the rennet-sourcing question this engine applies to curd-set cheese (see "cheese" below) does not arise for paneer at all.',
  },
  {
    canonicalIngredientId: 'butter',
    originCategory: 'dairy',
    compositionCertainty: 'single_ingredient',
    allergenEvidence: [{ allergenId: 'milk', certainty: 'direct' }],
  },
  {
    canonicalIngredientId: 'ghee',
    originCategory: 'dairy',
    compositionCertainty: 'single_ingredient',
    allergenEvidence: [{ allergenId: 'milk', certainty: 'direct' }],
    note: 'Clarifying removes most lactose/casein relative to butter, but trace milk protein can remain — flagged direct for milk-allergen purposes rather than assuming it is safe for a milk allergy.',
  },
  {
    canonicalIngredientId: 'cheese',
    originCategory: 'dairy',
    compositionCertainty: 'single_ingredient',
    rennetSource: 'uncertain',
    allergenEvidence: [{ allergenId: 'milk', certainty: 'direct' }],
    note: 'A deliberately generic entry for an unqualified "cheese" (Step 6 verification-pass addition — see docs/architecture.md §11.5 "Rennet sourcing"): commercial cheese is set with traditional animal rennet, a microbial/vegetable coagulant, or an acid, depending on the specific product, and the generic name alone never tells this engine which — so rennetSource is "uncertain" by design, never inferred from the name itself. A future, more specific entry (e.g. a named cheese confirmed to use animal or microbial rennet) would carry its own canonicalIngredientId and its own confirmed rennetSource instead of this one.',
  },

  // ---- eggs ----
  {
    canonicalIngredientId: 'egg',
    originCategory: 'eggs',
    compositionCertainty: 'single_ingredient',
    allergenEvidence: [{ allergenId: 'eggs', certainty: 'direct' }],
  },

  // ---- meat ----
  { canonicalIngredientId: 'goat_meat', originCategory: 'meat', compositionCertainty: 'single_ingredient' },
  { canonicalIngredientId: 'beef', originCategory: 'meat', compositionCertainty: 'single_ingredient' },

  // ---- poultry ----
  { canonicalIngredientId: 'chicken', originCategory: 'poultry', compositionCertainty: 'single_ingredient' },

  // ---- fish_and_seafood ----
  {
    canonicalIngredientId: 'shrimp',
    originCategory: 'shellfish',
    compositionCertainty: 'single_ingredient',
    allergenEvidence: [
      { allergenId: 'crustacean_shellfish', certainty: 'direct' },
      { allergenId: 'shrimp', certainty: 'direct' },
    ],
  },
  {
    canonicalIngredientId: 'pomfret',
    originCategory: 'fish',
    compositionCertainty: 'single_ingredient',
    hasFinsAndScales: true,
    allergenEvidence: [{ allergenId: 'fish', certainty: 'direct' }],
  },

  // ---- oils_and_fats ----
  {
    canonicalIngredientId: 'vegetable_oil',
    originCategory: 'plant',
    compositionCertainty: 'variable',
    allergenEvidence: [{ allergenId: 'soy', certainty: 'possible' }],
    note: 'Generic "vegetable oil" is a blend label that commonly denotes soybean oil (sometimes sunflower, canola or corn, depending on brand/region) — this engine flags soy as POSSIBLE, never direct, and never assumes a specific source.',
  },
  {
    canonicalIngredientId: 'mustard_oil',
    originCategory: 'plant',
    compositionCertainty: 'single_ingredient',
    allergenEvidence: [{ allergenId: 'mustard', certainty: 'direct' }],
  },
  {
    canonicalIngredientId: 'coconut_oil',
    originCategory: 'plant',
    compositionCertainty: 'single_ingredient',
    allergenEvidence: [{ allergenId: 'coconut', certainty: 'direct' }],
  },
  {
    canonicalIngredientId: 'peanut_butter',
    originCategory: 'plant',
    compositionCertainty: 'variable',
    knownComponentIds: ['peanuts'],
    allergenEvidence: [{ allergenId: 'peanuts', certainty: 'direct' }],
    note: 'Commercial peanut butter commonly adds sugar, salt and/or oil (sometimes hydrogenated) beyond ground peanuts — composition varies by brand; only the peanut component is asserted.',
  },

  // ---- sweeteners ----
  { canonicalIngredientId: 'sugar', originCategory: 'plant', compositionCertainty: 'single_ingredient' },
  { canonicalIngredientId: 'jaggery', originCategory: 'plant', compositionCertainty: 'single_ingredient' },
  { canonicalIngredientId: 'honey', originCategory: 'honey', compositionCertainty: 'single_ingredient' },

  // ---- sauces_and_condiments ----
  {
    canonicalIngredientId: 'soy_sauce',
    originCategory: 'plant',
    compositionCertainty: 'composite',
    containsAlcoholRisk: true,
    allergenEvidence: [
      { allergenId: 'soy', certainty: 'direct' },
      { allergenId: 'wheat', certainty: 'possible', note: 'Most soy sauce includes wheat; wheat-free tamari is a documented exception.' },
    ],
    note: 'A fermented soybean/(usually) wheat/salt/water product. Trace fermentation alcohol is common and may matter for halal evaluation — see shared/rules/religiousClassification.ts.',
  },
  { canonicalIngredientId: 'tomato_puree', originCategory: 'plant', compositionCertainty: 'single_ingredient' },
  { canonicalIngredientId: 'tomato_paste', originCategory: 'plant', compositionCertainty: 'single_ingredient' },

  // ---- baking ----
  {
    canonicalIngredientId: 'baking_powder',
    originCategory: 'plant',
    compositionCertainty: 'variable',
    possibleComponentIds: ['cornstarch'],
    allergenEvidence: [{ allergenId: 'corn', certainty: 'possible', note: 'Commercial baking powder commonly includes a cornstarch anti-caking filler, but not universally.' }],
    note: 'Formulation varies by brand; cornstarch is a common but not universal anti-caking filler, so corn is recorded as possible, never direct.',
  },
  {
    canonicalIngredientId: 'baking_soda',
    originCategory: 'plant',
    compositionCertainty: 'single_ingredient',
    note: 'Sodium bicarbonate — a mineral compound, not plant matter; see the file-level note on the "plant" bucket above.',
  },
  {
    canonicalIngredientId: 'vanilla_extract',
    originCategory: 'plant',
    compositionCertainty: 'variable',
    containsAlcoholRisk: true,
    note: 'Standard vanilla extract is alcohol (ethanol) based; alcohol-free glycerin-based versions also exist and are not distinguished by this entry — flagged as a risk, never a certainty either way.',
  },
  {
    canonicalIngredientId: 'yeast',
    originCategory: 'plant',
    compositionCertainty: 'single_ingredient',
    note: 'A fungus (Saccharomyces cerevisiae), not plant matter; see the file-level note on the "plant" bucket above.',
  },

  // ---- beverages ----
  { canonicalIngredientId: 'tea', originCategory: 'plant', compositionCertainty: 'single_ingredient' },
  { canonicalIngredientId: 'coffee', originCategory: 'plant', compositionCertainty: 'single_ingredient' },

  // ---- packaged_and_composite ----
  {
    canonicalIngredientId: 'coconut_milk',
    originCategory: 'plant',
    compositionCertainty: 'single_ingredient',
    allergenEvidence: [{ allergenId: 'coconut', certainty: 'direct' }],
    note: 'Pressed coconut flesh and water — a plant product, deliberately not dairy (see shared/reference/ingredientLibraryData.ts).',
  },
  {
    canonicalIngredientId: 'puff_pastry',
    originCategory: 'mixed_or_uncertain',
    compositionCertainty: 'composite',
    knownComponentIds: ['all_purpose_flour'],
    possibleComponentIds: ['butter'],
    allergenEvidence: [
      { allergenId: 'wheat', certainty: 'direct' },
      { allergenId: 'milk', certainty: 'possible', note: 'Traditionally made with butter, but vegetable-shortening/margarine-based (and historically, in some places, lard-based) versions exist — the fat source is not asserted.' },
    ],
    note: 'The flour component is known; the fat component is not — originCategory is "mixed_or_uncertain" so this engine never reports puff pastry as vegan-compatible, vegetarian-incompatible or otherwise favorably/unfavorably classified on the fat alone.',
  },
] as const;

const INGREDIENT_CLASSIFICATIONS_BY_ID: ReadonlyMap<string, IngredientClassificationEntry> = new Map(
  INGREDIENT_CLASSIFICATIONS.map((entry) => [entry.canonicalIngredientId, entry]),
);

/**
 * Returns this engine's classification metadata for a canonical ingredient
 * id, or `undefined` if none exists. `undefined` means UNKNOWN — every
 * caller must treat it that way, never as "plant-derived" or
 * "allergen-free" by default (docs/architecture.md §11.5).
 */
export function getIngredientClassification(canonicalIngredientId: string): IngredientClassificationEntry | undefined {
  return INGREDIENT_CLASSIFICATIONS_BY_ID.get(canonicalIngredientId);
}

export function hasIngredientClassification(canonicalIngredientId: string): boolean {
  return INGREDIENT_CLASSIFICATIONS_BY_ID.has(canonicalIngredientId);
}

/** True if every canonical ingredient library entry has classification metadata — asserted by a regression test, not assumed. */
export function isFullyCoveringIngredientLibrary(canonicalIds: readonly string[]): boolean {
  return canonicalIds.every((id) => isKnownIngredientId(id) && hasIngredientClassification(id));
}
