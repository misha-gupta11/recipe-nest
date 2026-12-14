import type { AllergenId } from '../taxonomy/allergen.ts';

/**
 * Where an ingredient comes from, at the granularity this engine's dietary
 * rules (shared/rules/dietaryClassification.ts) actually need. Deliberately
 * NOT a single "animal vs. plant" boolean — vegetarian, eggetarian,
 * pescatarian and vegan each draw the line in a different place (e.g. eggs
 * and dairy are vegetarian-compatible but not vegan-compatible), so the
 * rules layer needs to see which KIND of animal-derived product this is,
 * not just that it is one.
 *
 * `other_animal_derived` covers an animal product that isn't meat, poultry,
 * fish, shellfish, eggs, dairy, honey or gelatin (e.g. lard, tallow,
 * cochineal/carmine) — none of the current 78 canonical entries use it, but
 * the type exists so a future entry never has to misuse an existing value.
 *
 * `mixed_or_uncertain` is for a composite/processed ingredient whose origin
 * cannot be stated as a single category without inventing specifics this
 * engine does not have (see `compositionCertainty` below) — it must never
 * be treated as "plant" by default.
 */
export const INGREDIENT_ORIGIN_CATEGORY_IDS = [
  'plant',
  'meat',
  'poultry',
  'fish',
  'shellfish',
  'eggs',
  'dairy',
  'honey',
  'gelatin',
  'other_animal_derived',
  'mixed_or_uncertain',
] as const;

export type IngredientOriginCategory = (typeof INGREDIENT_ORIGIN_CATEGORY_IDS)[number];

export function isIngredientOriginCategoryId(value: string): value is IngredientOriginCategory {
  return (INGREDIENT_ORIGIN_CATEGORY_IDS as readonly string[]).includes(value);
}

/** How certain this entry's composition is — drives how composite ingredients are handled (never inventing an ingredient list). */
export const COMPOSITION_CERTAINTY_IDS = ['single_ingredient', 'variable', 'composite'] as const;
export type CompositionCertainty = (typeof COMPOSITION_CERTAINTY_IDS)[number];

/**
 * Tri-state sourcing of the coagulating enzyme in a curd/cheese-type dairy
 * entry — a Step 6 verification-pass correction (see docs/architecture.md
 * §11.5 "Rennet sourcing"). A plain boolean cannot express "we don't know,"
 * which is the common real-world case for an unqualified ingredient name,
 * so this is three explicit states, never a guess:
 *  - `confirmed_animal`: this entry is specifically known to use
 *    animal-derived rennet (traditional calf/animal rennet).
 *  - `confirmed_non_animal`: this entry is specifically known to use a
 *    microbial, vegetable or synthetic (chymosin) coagulant, or to use no
 *    rennet process at all (e.g. an acid-set cheese).
 *  - `uncertain`: a curd/cheese-type entry whose rennet source is NOT
 *    known — the correct default for a generic/unqualified name like
 *    "cheese," which this engine deliberately does NOT resolve to either
 *    confirmed state just because of its name.
 * Absent/undefined means "not applicable" — this engine has no reason to
 * think rennet sourcing is even a relevant question for this entry (e.g.
 * milk, yogurt, butter, ghee, which are not curd-set cheese products).
 */
export const RENNET_SOURCE_IDS = ['confirmed_animal', 'confirmed_non_animal', 'uncertain'] as const;
export type RennetSource = (typeof RENNET_SOURCE_IDS)[number];

/**
 * One allergen association for a canonical ingredient. `certainty: 'direct'`
 * means this specific ingredient, by itself, is understood to contain that
 * allergen (e.g. milk → milk). `certainty: 'possible'` means it MAY,
 * depending on brand/recipe/processing, but this engine does not assume so
 * (e.g. soy sauce → wheat, since tamari is wheat-free) — the classification
 * engine must never upgrade a `possible` ingredient-level association into a
 * `detected` recipe-level status on its own.
 */
export interface IngredientAllergenEvidence {
  readonly allergenId: AllergenId;
  readonly certainty: 'direct' | 'possible';
  readonly note?: string;
}

/**
 * Evidence-based classification metadata for one canonical ingredient
 * library entry (shared/reference/ingredientLibraryData.ts). A canonical
 * ingredient with NO entry here is UNKNOWN for classification purposes —
 * never treated as plant-derived, allergen-free or otherwise "safe" by
 * default (see `getIngredientClassification` in
 * ingredientClassificationData.ts and docs/architecture.md §11.5).
 */
export interface IngredientClassificationEntry {
  readonly canonicalIngredientId: string;
  readonly originCategory: IngredientOriginCategory;
  /**
   * True only for an underground/root vegetable (onion, garlic, ginger,
   * turmeric, …) — relevant to the Jain dietary profile this engine
   * implements (shared/rules/dietaryClassification.ts). Absent/false for
   * everything else, including above-ground alliums like scallion.
   */
  readonly isRootVegetable?: boolean;
  /**
   * True only for a fungus (mushrooms and similar) — relevant to the Jain
   * dietary profile this engine implements (dietaryClassification.ts),
   * which conservatively excludes fungi alongside root vegetables and
   * honey. Absent/false for everything else. No entry in the current seed
   * library sets this true yet (the library has no mushroom/fungus entry),
   * but the rule is implemented and unit-tested against a synthetic entry
   * (shared/rules/__tests__/dietaryClassification.test.ts) so it is ready
   * for one — adding that entry is deliberately left for a future,
   * separately reviewed library change, not bundled into this rules-layer
   * correction.
   */
  readonly isFungus?: boolean;
  /** See `RennetSource` above — tri-state, relevant to strict vegetarian/eggetarian/pescatarian/Jain evaluation (vegan already rejects all dairy regardless of rennet). */
  readonly rennetSource?: RennetSource;
  /**
   * True when this ingredient commonly contains ethanol (e.g. alcohol-based
   * vanilla extract, or trace fermentation alcohol in soy sauce) — relevant
   * to halal evaluation (shared/rules/religiousClassification.ts). Absent
   * means "not flagged," never "confirmed alcohol-free."
   */
  readonly containsAlcoholRisk?: boolean;
  /**
   * For a `fish` entry only: true when the specific fish is known to have
   * both fins and scales (the kosher fish criterion). Absent/undefined
   * means unknown/unverified — the religious classification engine treats
   * that as "requires verification," never as a pass.
   */
  readonly hasFinsAndScales?: boolean;
  readonly compositionCertainty: CompositionCertainty;
  /**
   * For a `composite` entry: OTHER canonical ingredient ids known, with
   * confidence, to be part of this ingredient as commonly sold/prepared.
   * Never a full recreation of a real ingredient list — only the
   * components this engine has deliberately chosen to assert.
   */
  readonly knownComponentIds?: readonly string[];
  /**
   * For a `composite` or `variable` entry: other canonical ingredient ids
   * that MAY be present depending on brand, recipe or region, but are not
   * asserted as always present. A classification engine must treat these
   * the same way it treats an unresolved ingredient — never favorably.
   */
  readonly possibleComponentIds?: readonly string[];
  readonly allergenEvidence?: readonly IngredientAllergenEvidence[];
  /** Human-readable rationale for a non-obvious call above — required whenever originCategory is 'mixed_or_uncertain' or compositionCertainty is not 'single_ingredient'. */
  readonly note?: string;
}
