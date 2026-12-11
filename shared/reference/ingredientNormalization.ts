import { AMBIGUOUS_INGREDIENT_ALIASES, INGREDIENT_LIBRARY } from './ingredientLibraryData.ts';
import type { IngredientFormId } from '../taxonomy/ingredientForm.ts';

export type IngredientNormalizationResult =
  | { type: 'exact'; canonicalId: string; originalText: string }
  | { type: 'alias'; canonicalId: string; matchedForm?: IngredientFormId; originalText: string }
  | { type: 'ambiguous'; candidateIds: readonly string[]; note?: string; originalText: string }
  | { type: 'unknown'; originalText: string };

/**
 * Unicode-normalize, trim, and collapse internal whitespace — but do NOT
 * lowercase here, since callers that care about case (none currently in
 * this module) would need the original case preserved for that decision
 * first. Ingredient names have no established case-sensitive shorthand
 * (unlike measurement units' "T"/"t" — see shared/units/unitNormalization.ts),
 * so this module folds case unconditionally in `foldForMatch`.
 */
function normalizeWhitespace(value: string): string {
  return value.normalize('NFKC').trim().replace(/\s+/g, ' ');
}

function foldForMatch(value: string): string {
  return normalizeWhitespace(value).toLowerCase();
}

/** Candidate singular/plural variants to retry, in order, after an exact match fails. Deterministic, not a general stemmer. */
function pluralVariants(folded: string): string[] {
  const variants = [folded];
  if (folded.endsWith('es')) {
    variants.push(folded.slice(0, -2));
  }
  if (folded.endsWith('s') && !folded.endsWith('ss')) {
    variants.push(folded.slice(0, -1));
  }
  return variants;
}

interface MatchIndexes {
  readonly canonicalByFoldedName: ReadonlyMap<string, string>;
  readonly aliasByFoldedText: ReadonlyMap<string, { canonicalId: string; formId?: IngredientFormId }>;
  readonly ambiguousByFoldedText: ReadonlyMap<string, { candidateIds: readonly string[]; note?: string }>;
}

function buildIndexes(): MatchIndexes {
  const canonicalByFoldedName = new Map<string, string>();
  const aliasByFoldedText = new Map<string, { canonicalId: string; formId?: IngredientFormId }>();

  for (const entry of INGREDIENT_LIBRARY) {
    canonicalByFoldedName.set(foldForMatch(entry.canonicalName), entry.id);
    for (const alias of entry.aliases) {
      aliasByFoldedText.set(foldForMatch(alias.text), { canonicalId: entry.id, formId: alias.formId });
    }
  }

  const ambiguousByFoldedText = new Map<string, { candidateIds: readonly string[]; note?: string }>();
  for (const ambiguous of AMBIGUOUS_INGREDIENT_ALIASES) {
    ambiguousByFoldedText.set(foldForMatch(ambiguous.text), {
      candidateIds: ambiguous.candidateIds,
      note: ambiguous.note,
    });
  }

  return { canonicalByFoldedName, aliasByFoldedText, ambiguousByFoldedText };
}

// Built once; the library data is a static module-level constant.
const INDEXES = buildIndexes();

/**
 * Resolves raw ingredient text against the canonical library. Matching is
 * EXACT (after whitespace/Unicode normalization, case-folding, and a
 * deterministic singular/plural retry) only — never substring, never
 * fuzzy. A plausible-but-unmatched name is reported as `unknown`, never
 * guessed; a name genuinely shared by multiple ingredients is reported as
 * `ambiguous`, never silently resolved to one of them.
 */
export function normalizeIngredientName(raw: string): IngredientNormalizationResult {
  const originalText = raw;
  const folded = foldForMatch(raw);

  if (folded.length === 0) {
    return { type: 'unknown', originalText };
  }

  for (const candidate of pluralVariants(folded)) {
    const canonicalId = INDEXES.canonicalByFoldedName.get(candidate);
    if (canonicalId !== undefined) {
      return { type: 'exact', canonicalId, originalText };
    }
  }

  for (const candidate of pluralVariants(folded)) {
    const alias = INDEXES.aliasByFoldedText.get(candidate);
    if (alias !== undefined) {
      return { type: 'alias', canonicalId: alias.canonicalId, matchedForm: alias.formId, originalText };
    }
  }

  for (const candidate of pluralVariants(folded)) {
    const ambiguous = INDEXES.ambiguousByFoldedText.get(candidate);
    if (ambiguous !== undefined) {
      return { type: 'ambiguous', candidateIds: ambiguous.candidateIds, note: ambiguous.note, originalText };
    }
  }

  return { type: 'unknown', originalText };
}
