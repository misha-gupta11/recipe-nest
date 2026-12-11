import type { IngredientCategoryId } from '../taxonomy/ingredientCategory.ts';
import type { IngredientFormId } from '../taxonomy/ingredientForm.ts';

/**
 * One alternative name for a canonical ingredient. `formId`, when present,
 * means this specific alias text implies that form (e.g. "ground cumin"
 * implies `ground` on the `cumin_seeds` entry) — the canonical identity
 * stays the same, but the implied form is preserved rather than discarded
 * (see shared/reference/ingredientNormalization.ts).
 */
export interface IngredientAlias {
  readonly text: string;
  readonly formId?: IngredientFormId;
}

/**
 * One entry in the canonical ingredient dictionary. Distinct ingredients
 * (e.g. garlic vs. garlic powder, coriander leaves vs. coriander seeds,
 * milk vs. coconut milk) are always SEPARATE entries with their own id —
 * never merged via aliasing — even when related. Aliases are only used
 * for genuine alternative names for the SAME ingredient (including
 * regional names and common spelling variations).
 */
export interface IngredientLibraryEntry {
  /** Stable canonical id. Never reused or repurposed once published. */
  readonly id: string;
  /** Display name, e.g. "Coriander leaves (cilantro)". */
  readonly canonicalName: string;
  readonly categoryId: IngredientCategoryId;
  /** Forms this entry's aliases collectively cover. Informational; see IngredientAlias.formId for per-alias detail. */
  readonly formIds?: readonly IngredientFormId[];
  readonly aliases: readonly IngredientAlias[];
  /** Optional descriptive metadata — regional nuance, product-difference notes, etc. Never a safety or dietary claim. */
  readonly description?: string;
}

/**
 * A textual alias that is genuinely ambiguous between two or more
 * canonical ingredients (e.g. plain "cup" is ambiguous between a US and a
 * metric cup at the UNIT level; at the ingredient level, "spring onion" is
 * ambiguous between a true scallion and a young, small-bulb onion,
 * depending on regional usage). Registering it here means the normalizer
 * returns an explicit `ambiguous` result instead of silently picking one
 * candidate.
 */
export interface AmbiguousIngredientAlias {
  readonly text: string;
  readonly candidateIds: readonly string[];
  readonly note?: string;
}
