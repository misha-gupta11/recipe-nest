import type { AmbiguousIngredientAlias, IngredientLibraryEntry } from './ingredientLibraryEntry.ts';

/**
 * A STARTER canonical ingredient dictionary, weighted toward South Asian
 * cooking as requested, covering every category in
 * shared/taxonomy/ingredientCategory.ts with at least one entry. This is
 * NOT exhaustive — it is a seed set, extensible by adding entries without
 * any schema change (see ingredientLibraryEntry.ts).
 *
 * Design rule: ingredients that are meaningfully DIFFERENT (garlic vs.
 * garlic powder, coriander leaves vs. coriander seeds, milk vs. coconut
 * milk, butter vs. peanut butter, whole vs. split urad dal, …) always get
 * separate entries — the distinction is structural, not just a comment.
 * Genuine alternative names for the SAME ingredient (including regional
 * names) are listed as aliases on one entry.
 */
export const INGREDIENT_LIBRARY: readonly IngredientLibraryEntry[] = [
  // ---- vegetables ----
  {
    id: 'eggplant',
    canonicalName: 'Eggplant',
    categoryId: 'vegetables',
    aliases: [{ text: 'eggplant' }, { text: 'aubergine' }, { text: 'brinjal' }, { text: 'baingan' }],
  },
  {
    id: 'okra',
    canonicalName: 'Okra',
    categoryId: 'vegetables',
    aliases: [
      { text: 'okra' },
      { text: 'bhindi' },
      { text: "lady's finger" },
      { text: 'ladies finger' },
      { text: 'lady finger' },
    ],
  },
  {
    id: 'scallion',
    canonicalName: 'Scallion / green onion',
    categoryId: 'vegetables',
    formIds: ['fresh'],
    aliases: [{ text: 'scallion' }, { text: 'green onion' }, { text: 'green onions' }, { text: 'salad onion' }],
    description:
      'Immature onion harvested before a bulb forms. "Spring onion" is treated as genuinely ambiguous (see AMBIGUOUS_INGREDIENT_ALIASES below) rather than aliased here, because in some regions it instead means a young onion with a small developing bulb.',
  },
  {
    id: 'onion',
    canonicalName: 'Onion',
    categoryId: 'vegetables',
    formIds: ['fresh'],
    aliases: [{ text: 'onion' }, { text: 'yellow onion' }, { text: 'red onion' }, { text: 'white onion' }],
    description:
      'Variety-level distinctions (red/yellow/white) are not separately modeled yet — a known starter-library limitation, not an equivalence claim.',
  },
  {
    id: 'onion_powder',
    canonicalName: 'Onion powder',
    categoryId: 'spices',
    aliases: [{ text: 'onion powder' }, { text: 'dried onion powder' }],
    description: 'Deliberately a separate entry from "onion" — see docs/architecture.md §7b.',
  },
  {
    id: 'garlic',
    canonicalName: 'Garlic',
    categoryId: 'vegetables',
    formIds: ['fresh'],
    aliases: [{ text: 'garlic' }, { text: 'fresh garlic' }, { text: 'garlic cloves' }],
  },
  {
    id: 'garlic_powder',
    canonicalName: 'Garlic powder',
    categoryId: 'spices',
    aliases: [{ text: 'garlic powder' }, { text: 'dried garlic powder' }],
    description: 'Deliberately a separate entry from "garlic" — see docs/architecture.md §7b.',
  },
  {
    id: 'ginger',
    canonicalName: 'Ginger',
    categoryId: 'vegetables',
    formIds: ['fresh'],
    aliases: [{ text: 'ginger' }, { text: 'fresh ginger' }, { text: 'ginger root' }],
  },
  {
    id: 'ginger_powder',
    canonicalName: 'Ginger powder',
    categoryId: 'spices',
    aliases: [{ text: 'ginger powder' }, { text: 'ground ginger' }, { text: 'dried ginger' }],
  },
  {
    id: 'tomato',
    canonicalName: 'Tomato',
    categoryId: 'vegetables',
    formIds: ['fresh'],
    aliases: [{ text: 'tomato' }, { text: 'tomatoes' }],
  },

  // ---- fruits ----
  {
    id: 'coconut',
    canonicalName: 'Coconut',
    categoryId: 'fruits',
    formIds: ['fresh', 'dried', 'grated'],
    aliases: [
      { text: 'coconut' },
      { text: 'fresh coconut', formId: 'fresh' },
      { text: 'grated coconut', formId: 'grated' },
      { text: 'desiccated coconut', formId: 'dried' },
    ],
  },
  {
    id: 'lemon',
    canonicalName: 'Lemon',
    categoryId: 'fruits',
    aliases: [{ text: 'lemon' }, { text: 'lemons' }],
  },
  {
    id: 'lime',
    canonicalName: 'Lime',
    categoryId: 'fruits',
    aliases: [{ text: 'lime' }, { text: 'limes' }],
    description: 'Deliberately not aliased to "lemon" — a different citrus fruit, not a regional name for the same one.',
  },
  {
    id: 'tamarind',
    canonicalName: 'Tamarind',
    categoryId: 'fruits',
    formIds: ['paste'],
    aliases: [{ text: 'tamarind' }, { text: 'imli' }, { text: 'tamarind pulp' }, { text: 'tamarind paste', formId: 'paste' }],
  },

  // ---- herbs ----
  {
    id: 'coriander_leaves',
    canonicalName: 'Coriander leaves (cilantro)',
    categoryId: 'herbs',
    formIds: ['fresh'],
    aliases: [
      { text: 'cilantro' },
      { text: 'coriander' },
      { text: 'coriander leaves' },
      { text: 'fresh coriander' },
      { text: 'dhania' },
    ],
    description: 'Deliberately a separate entry from "coriander_seeds" — the leaf and the seed are different culinary ingredients.',
  },
  {
    id: 'fenugreek_leaves',
    canonicalName: 'Fenugreek leaves',
    categoryId: 'herbs',
    formIds: ['fresh', 'dried'],
    aliases: [
      { text: 'methi leaves' },
      { text: 'methi' },
      { text: 'fenugreek leaves' },
      { text: 'fenugreek greens' },
      { text: 'fresh fenugreek leaves', formId: 'fresh' },
      { text: 'kasuri methi', formId: 'dried' },
      { text: 'dried fenugreek leaves', formId: 'dried' },
    ],
    description: 'Deliberately a separate entry from "fenugreek_seeds" — the leaf and the seed are different culinary ingredients.',
  },
  {
    id: 'basil',
    canonicalName: 'Basil',
    categoryId: 'herbs',
    formIds: ['fresh', 'dried'],
    aliases: [
      { text: 'basil' },
      { text: 'fresh basil', formId: 'fresh' },
      { text: 'dried basil', formId: 'dried' },
      { text: 'sweet basil' },
    ],
  },
  {
    id: 'mint',
    canonicalName: 'Mint',
    categoryId: 'herbs',
    formIds: ['fresh', 'dried'],
    aliases: [{ text: 'mint' }, { text: 'pudina' }, { text: 'fresh mint', formId: 'fresh' }, { text: 'dried mint', formId: 'dried' }],
  },
  {
    id: 'curry_leaves',
    canonicalName: 'Curry leaves',
    categoryId: 'herbs',
    formIds: ['fresh'],
    aliases: [{ text: 'curry leaves' }, { text: 'kadi patta' }],
    description: 'Not related to, and never aliased with, "curry powder" — a different, Western-invented spice blend.',
  },

  // ---- spices ----
  {
    id: 'coriander_seeds',
    canonicalName: 'Coriander seeds',
    categoryId: 'spices',
    formIds: ['whole', 'ground'],
    aliases: [
      { text: 'coriander seeds' },
      { text: 'coriander seed' },
      { text: 'whole coriander', formId: 'whole' },
      { text: 'ground coriander', formId: 'ground' },
      { text: 'coriander powder', formId: 'ground' },
    ],
  },
  {
    id: 'cumin_seeds',
    canonicalName: 'Cumin seeds',
    categoryId: 'spices',
    formIds: ['whole', 'ground'],
    aliases: [
      { text: 'cumin' },
      { text: 'cumin seeds' },
      { text: 'cumin seed' },
      { text: 'jeera' },
      { text: 'whole cumin', formId: 'whole' },
      { text: 'ground cumin', formId: 'ground' },
      { text: 'cumin powder', formId: 'ground' },
    ],
  },
  {
    id: 'turmeric',
    canonicalName: 'Turmeric',
    categoryId: 'spices',
    formIds: ['ground'],
    aliases: [{ text: 'turmeric' }, { text: 'haldi' }, { text: 'turmeric powder', formId: 'ground' }],
    description: 'Models ground turmeric, the common pantry form. Fresh turmeric root is a distinct, not-yet-catalogued ingredient.',
  },
  {
    id: 'fenugreek_seeds',
    canonicalName: 'Fenugreek seeds',
    categoryId: 'spices',
    formIds: ['whole', 'ground'],
    aliases: [
      { text: 'methi seeds' },
      { text: 'methi dana' },
      { text: 'fenugreek seeds' },
      { text: 'fenugreek seed' },
      { text: 'whole fenugreek seeds', formId: 'whole' },
      { text: 'ground fenugreek seeds', formId: 'ground' },
      { text: 'fenugreek powder', formId: 'ground' },
    ],
  },
  {
    id: 'mustard_seeds',
    canonicalName: 'Mustard seeds',
    categoryId: 'spices',
    formIds: ['whole'],
    aliases: [{ text: 'mustard seeds' }, { text: 'mustard seed' }, { text: 'rai' }, { text: 'sarson' }],
  },
  {
    id: 'black_pepper',
    canonicalName: 'Black pepper',
    categoryId: 'spices',
    formIds: ['whole', 'ground'],
    aliases: [
      { text: 'black pepper' },
      { text: 'pepper' },
      { text: 'kali mirch' },
      { text: 'peppercorns', formId: 'whole' },
      { text: 'ground pepper', formId: 'ground' },
      { text: 'ground black pepper', formId: 'ground' },
    ],
  },
  {
    id: 'red_chili_powder',
    canonicalName: 'Red chili powder',
    categoryId: 'spices',
    formIds: ['ground'],
    aliases: [{ text: 'red chili powder' }, { text: 'red chilli powder' }, { text: 'lal mirch powder' }],
    description:
      'Deliberately not aliased to Western "chili powder" blends (which usually include cumin, oregano, garlic) — a different, composite product.',
  },
  {
    id: 'salt',
    canonicalName: 'Salt',
    categoryId: 'spices',
    aliases: [{ text: 'salt' }, { text: 'table salt' }, { text: 'sea salt' }, { text: 'kosher salt' }],
    description: 'Variety-level distinctions (table/sea/kosher) are not separately modeled yet — a known starter-library limitation.',
  },

  // ---- grains ----
  {
    id: 'oats',
    canonicalName: 'Oats',
    categoryId: 'grains',
    // No `formIds` declared: none of "oats"/"rolled oats"/"oatmeal" aliases
    // below actually distinguish a "whole" (e.g. steel-cut) vs. "ground"
    // (oat flour) form, so declaring those forms here would overstate what
    // the alias data can actually resolve — see the form-coverage
    // regression test in ingredientLibrary.test.ts.
    aliases: [{ text: 'oats' }, { text: 'rolled oats' }, { text: 'oatmeal' }],
  },
  {
    id: 'semolina',
    canonicalName: 'Semolina',
    categoryId: 'grains',
    aliases: [{ text: 'semolina' }, { text: 'sooji' }, { text: 'rava' }],
  },

  // ---- rice ----
  {
    id: 'rice',
    canonicalName: 'Rice',
    categoryId: 'rice',
    aliases: [{ text: 'rice' }, { text: 'white rice' }],
    description: 'A generic rice entry. "basmati_rice" and "brown_rice" are kept as separate entries for meaningful variety distinctions.',
  },
  {
    id: 'basmati_rice',
    canonicalName: 'Basmati rice',
    categoryId: 'rice',
    aliases: [{ text: 'basmati rice' }, { text: 'basmati' }],
  },
  {
    id: 'brown_rice',
    canonicalName: 'Brown rice',
    categoryId: 'rice',
    aliases: [{ text: 'brown rice' }],
  },
  {
    id: 'poha',
    canonicalName: 'Flattened rice (poha)',
    categoryId: 'rice',
    aliases: [{ text: 'poha' }, { text: 'flattened rice' }, { text: 'beaten rice' }, { text: 'rice flakes' }],
  },

  // ---- flours ----
  {
    id: 'wheat_flour',
    canonicalName: 'Whole wheat flour',
    categoryId: 'flours',
    aliases: [{ text: 'whole wheat flour' }, { text: 'atta' }, { text: 'chapati flour' }],
  },
  {
    id: 'all_purpose_flour',
    canonicalName: 'All-purpose flour',
    categoryId: 'flours',
    aliases: [{ text: 'all-purpose flour' }, { text: 'all purpose flour' }, { text: 'plain flour' }, { text: 'maida' }],
    description:
      'Maida (refined wheat flour) is commonly equated with Western all-purpose flour, but is typically more refined/bleached — a documented regional-product nuance, not an exact equivalence claim.',
  },
  {
    id: 'chickpea_flour',
    canonicalName: 'Chickpea flour',
    categoryId: 'flours',
    aliases: [{ text: 'chickpea flour' }, { text: 'besan' }, { text: 'gram flour' }, { text: 'chana flour' }],
    description:
      'Besan is specifically milled from chana dal (split Bengal gram). "Gram flour" can loosely refer to other pulse flours in some regions — a documented regional-product nuance.',
  },
  {
    id: 'rice_flour',
    canonicalName: 'Rice flour',
    categoryId: 'flours',
    aliases: [{ text: 'rice flour' }, { text: 'rice powder' }],
  },
  {
    id: 'cornstarch',
    canonicalName: 'Cornstarch',
    categoryId: 'flours',
    aliases: [{ text: 'cornstarch' }, { text: 'corn starch' }, { text: 'corn flour' }],
    description:
      'Deliberately aliased to "corn flour" per US usage (where corn flour = cornstarch), while noting that in British usage "corn flour" means the same thing, but some regions use "corn flour" for finely ground cornmeal instead — a documented regional-naming nuance.',
  },

  // ---- pulses_and_legumes ----
  {
    id: 'masoor_dal',
    canonicalName: 'Red lentils (masoor dal)',
    categoryId: 'pulses_and_legumes',
    formIds: ['split'],
    aliases: [{ text: 'red lentils' }, { text: 'red lentil' }, { text: 'masoor dal' }, { text: 'masoor' }],
  },
  {
    id: 'urad_dal',
    canonicalName: 'Split black gram (urad dal)',
    categoryId: 'pulses_and_legumes',
    formIds: ['split'],
    aliases: [{ text: 'urad dal' }, { text: 'urad' }, { text: 'black gram' }, { text: 'split black gram' }],
    description: 'Models the common split/husked form. "urad_whole" is a separate entry for whole, unskinned black gram.',
  },
  {
    id: 'urad_whole',
    canonicalName: 'Whole black gram (whole urad)',
    categoryId: 'pulses_and_legumes',
    formIds: ['whole'],
    aliases: [{ text: 'whole urad' }, { text: 'whole black gram' }, { text: 'sabut urad' }, { text: 'black urad' }],
  },
  {
    id: 'chana_dal',
    canonicalName: 'Split Bengal gram (chana dal)',
    categoryId: 'pulses_and_legumes',
    formIds: ['split'],
    aliases: [{ text: 'chana dal' }, { text: 'split bengal gram' }, { text: 'split chickpeas' }],
  },
  {
    id: 'toor_dal',
    canonicalName: 'Split pigeon peas (toor dal)',
    categoryId: 'pulses_and_legumes',
    formIds: ['split'],
    aliases: [{ text: 'toor dal' }, { text: 'arhar dal' }, { text: 'pigeon peas' }, { text: 'split pigeon peas' }],
  },
  {
    id: 'chickpeas',
    canonicalName: 'Chickpeas',
    categoryId: 'pulses_and_legumes',
    formIds: ['whole'],
    aliases: [{ text: 'chickpeas' }, { text: 'garbanzo beans' }, { text: 'kabuli chana' }],
    description: 'Deliberately a separate entry from "chana_dal" — whole chickpeas and split Bengal gram are different pantry items.',
  },

  // ---- nuts_and_seeds ----
  {
    id: 'almonds',
    canonicalName: 'Almonds',
    categoryId: 'nuts_and_seeds',
    aliases: [{ text: 'almonds' }, { text: 'almond' }, { text: 'badam' }],
  },
  {
    id: 'cashews',
    canonicalName: 'Cashews',
    categoryId: 'nuts_and_seeds',
    aliases: [{ text: 'cashews' }, { text: 'cashew' }, { text: 'cashew nuts' }, { text: 'kaju' }],
  },
  {
    id: 'peanuts',
    canonicalName: 'Peanuts',
    categoryId: 'nuts_and_seeds',
    aliases: [{ text: 'peanuts' }, { text: 'peanut' }, { text: 'groundnuts' }],
  },
  {
    id: 'sesame_seeds',
    canonicalName: 'Sesame seeds',
    categoryId: 'nuts_and_seeds',
    formIds: ['whole'],
    aliases: [{ text: 'sesame seeds' }, { text: 'sesame' }, { text: 'til' }],
  },

  // ---- dairy ----
  {
    id: 'milk',
    canonicalName: 'Milk',
    categoryId: 'dairy',
    aliases: [{ text: 'milk' }, { text: 'whole milk' }, { text: 'dairy milk' }, { text: 'cow milk' }],
    description: 'Deliberately NOT aliased to "coconut_milk" — a different, non-dairy ingredient despite the shared name.',
  },
  {
    id: 'yogurt',
    canonicalName: 'Yogurt',
    categoryId: 'dairy',
    aliases: [{ text: 'yogurt' }, { text: 'yoghurt' }, { text: 'curd' }, { text: 'dahi' }, { text: 'plain yogurt' }],
  },
  {
    id: 'paneer',
    canonicalName: 'Paneer',
    categoryId: 'dairy',
    aliases: [{ text: 'paneer' }, { text: 'indian cottage cheese' }],
  },
  {
    id: 'butter',
    canonicalName: 'Butter',
    categoryId: 'dairy',
    aliases: [{ text: 'butter' }, { text: 'unsalted butter' }, { text: 'salted butter' }],
    description: 'Deliberately NOT aliased to "peanut_butter" or "ghee" — related but distinct products.',
  },
  {
    id: 'ghee',
    canonicalName: 'Ghee (clarified butter)',
    categoryId: 'dairy',
    aliases: [{ text: 'ghee' }, { text: 'clarified butter' }, { text: 'usli ghee' }],
    description:
      'Ghee is traditionally simmered longer than some Western "clarified butter" preparations, developing a nuttier flavor from browned milk solids — a documented process nuance, aliased together because they are the same base product.',
  },
  {
    id: 'cheese',
    canonicalName: 'Cheese (generic)',
    categoryId: 'dairy',
    aliases: [{ text: 'cheese' }],
    description:
      'A deliberately generic entry (Step 6 verification-pass addition) for an unqualified "cheese" with no named variety. Distinct from paneer, which already has its own id. Added specifically so this engine never has to infer a real cheese\'s rennet sourcing from the bare word "cheese" — see shared/rules/ingredientClassificationData.ts.',
  },

  // ---- eggs ----
  {
    id: 'egg',
    canonicalName: 'Egg',
    categoryId: 'eggs',
    aliases: [{ text: 'egg' }, { text: 'eggs' }, { text: 'chicken egg' }, { text: 'whole egg' }],
  },

  // ---- meat ----
  {
    id: 'goat_meat',
    canonicalName: 'Goat meat',
    categoryId: 'meat',
    aliases: [{ text: 'goat meat' }, { text: 'mutton' }, { text: 'goat' }],
    description:
      '"Mutton" in South Asian usage commonly means goat meat, unlike its British meaning (mature sheep meat) — a documented regional-naming difference, not a universal equivalence.',
  },
  {
    id: 'beef',
    canonicalName: 'Beef',
    categoryId: 'meat',
    aliases: [{ text: 'beef' }],
  },

  // ---- poultry ----
  {
    id: 'chicken',
    canonicalName: 'Chicken',
    categoryId: 'poultry',
    formIds: ['raw', 'cooked'],
    aliases: [
      { text: 'chicken' },
      { text: 'chicken meat' },
      { text: 'raw chicken', formId: 'raw' },
      { text: 'cooked chicken', formId: 'cooked' },
    ],
  },

  // ---- fish_and_seafood ----
  {
    id: 'shrimp',
    canonicalName: 'Shrimp',
    categoryId: 'fish_and_seafood',
    aliases: [{ text: 'shrimp' }, { text: 'prawns' }],
    description:
      '"Shrimp" and "prawns" are used near-interchangeably in most recipe contexts, even though they differ biologically — a documented, common recipe-usage simplification.',
  },
  {
    id: 'pomfret',
    canonicalName: 'Pomfret',
    categoryId: 'fish_and_seafood',
    aliases: [{ text: 'pomfret' }],
  },

  // ---- oils_and_fats ----
  {
    id: 'vegetable_oil',
    canonicalName: 'Vegetable oil',
    categoryId: 'oils_and_fats',
    aliases: [{ text: 'vegetable oil' }, { text: 'cooking oil' }],
  },
  {
    id: 'mustard_oil',
    canonicalName: 'Mustard oil',
    categoryId: 'oils_and_fats',
    aliases: [{ text: 'mustard oil' }, { text: 'sarson ka tel' }],
  },
  {
    id: 'coconut_oil',
    canonicalName: 'Coconut oil',
    categoryId: 'oils_and_fats',
    aliases: [{ text: 'coconut oil' }],
  },
  {
    id: 'peanut_butter',
    canonicalName: 'Peanut butter',
    categoryId: 'oils_and_fats',
    aliases: [{ text: 'peanut butter' }],
    description: 'Deliberately a separate entry from "butter" and from "peanuts" — see docs/architecture.md §7b.',
  },

  // ---- sweeteners ----
  {
    id: 'sugar',
    canonicalName: 'Sugar',
    categoryId: 'sweeteners',
    aliases: [{ text: 'sugar' }, { text: 'white sugar' }, { text: 'granulated sugar' }],
  },
  {
    id: 'jaggery',
    canonicalName: 'Jaggery',
    categoryId: 'sweeteners',
    aliases: [{ text: 'jaggery' }, { text: 'gur' }],
    description: 'Deliberately NOT aliased to "palm sugar" — a related but not always identical product, depending on source.',
  },
  {
    id: 'honey',
    canonicalName: 'Honey',
    categoryId: 'sweeteners',
    aliases: [{ text: 'honey' }, { text: 'raw honey' }],
  },

  // ---- sauces_and_condiments ----
  {
    id: 'soy_sauce',
    canonicalName: 'Soy sauce',
    categoryId: 'sauces_and_condiments',
    aliases: [{ text: 'soy sauce' }, { text: 'shoyu' }],
  },
  {
    id: 'tomato_puree',
    canonicalName: 'Tomato puree',
    categoryId: 'sauces_and_condiments',
    aliases: [{ text: 'tomato puree' }, { text: 'tomato purée' }],
    description: 'Deliberately a separate entry from "tomato_paste" — a less concentrated product, not interchangeable 1:1.',
  },
  {
    id: 'tomato_paste',
    canonicalName: 'Tomato paste',
    categoryId: 'sauces_and_condiments',
    aliases: [{ text: 'tomato paste' }],
  },

  // ---- baking ----
  {
    id: 'baking_powder',
    canonicalName: 'Baking powder',
    categoryId: 'baking',
    aliases: [{ text: 'baking powder' }],
    description: 'Deliberately NOT aliased to "baking_soda" — chemically different leavening agents.',
  },
  {
    id: 'baking_soda',
    canonicalName: 'Baking soda',
    categoryId: 'baking',
    aliases: [{ text: 'baking soda' }, { text: 'bicarbonate of soda' }, { text: 'sodium bicarbonate' }],
  },
  {
    id: 'vanilla_extract',
    canonicalName: 'Vanilla extract',
    categoryId: 'baking',
    aliases: [{ text: 'vanilla extract' }, { text: 'vanilla essence' }],
  },
  {
    id: 'yeast',
    canonicalName: 'Yeast',
    categoryId: 'baking',
    aliases: [{ text: 'yeast' }, { text: 'active dry yeast' }],
  },

  // ---- beverages ----
  {
    id: 'tea',
    canonicalName: 'Tea',
    categoryId: 'beverages',
    aliases: [{ text: 'tea' }, { text: 'chai' }, { text: 'black tea' }],
  },
  {
    id: 'coffee',
    canonicalName: 'Coffee',
    categoryId: 'beverages',
    aliases: [{ text: 'coffee' }],
  },

  // ---- packaged_and_composite ----
  {
    id: 'coconut_milk',
    canonicalName: 'Coconut milk',
    categoryId: 'packaged_and_composite',
    aliases: [{ text: 'coconut milk' }],
    description: 'A processed/canned plant-based product; deliberately NOT categorized as dairy and NOT aliased to "milk".',
  },
  {
    id: 'puff_pastry',
    canonicalName: 'Puff pastry',
    categoryId: 'packaged_and_composite',
    aliases: [{ text: 'puff pastry' }],
  },
] as const;

/**
 * Textual aliases that genuinely cannot be resolved to one canonical
 * ingredient without more context — registered explicitly so the
 * normalizer returns `ambiguous`, never a silent guess (docs/architecture.md
 * §11.1-style "unknown is not resolved" posture, applied to ingredient
 * identity instead of allergen status).
 */
export const AMBIGUOUS_INGREDIENT_ALIASES: readonly AmbiguousIngredientAlias[] = [
  {
    text: 'spring onion',
    candidateIds: ['scallion', 'onion'],
    note: 'In some regions "spring onion" means a true scallion (no bulb); in others it means a young onion with a small developing bulb.',
  },
  {
    text: 'spring onions',
    candidateIds: ['scallion', 'onion'],
    note: 'Plural form of the "spring onion" ambiguity above.',
  },
];

const INGREDIENT_LIBRARY_BY_ID: ReadonlyMap<string, IngredientLibraryEntry> = new Map(
  INGREDIENT_LIBRARY.map((entry) => [entry.id, entry]),
);

/** Used by shared/schemas/ingredient.ts to validate an optional `canonicalIngredientId` reference. */
export function isKnownIngredientId(value: string): boolean {
  return INGREDIENT_LIBRARY_BY_ID.has(value);
}

export function getIngredientLibraryEntry(id: string): IngredientLibraryEntry | undefined {
  return INGREDIENT_LIBRARY_BY_ID.get(id);
}
