import { QuantitySchema, type Quantity } from '../schemas/quantity.ts';

export type QuantityParseResult =
  | { type: 'parsed'; quantity: Quantity; originalText: string }
  | { type: 'unparsed'; originalText: string; reason: string };

/**
 * Explicitly supported Unicode vulgar fractions. Not every Unicode
 * fraction character exists in this table on purpose — an unsupported one
 * falls through to `unparsed`, never a guess.
 */
const UNICODE_FRACTIONS: ReadonlyMap<string, { numerator: number; denominator: number }> = new Map([
  ['½', { numerator: 1, denominator: 2 }],
  ['¼', { numerator: 1, denominator: 4 }],
  ['¾', { numerator: 3, denominator: 4 }],
  ['⅓', { numerator: 1, denominator: 3 }],
  ['⅔', { numerator: 2, denominator: 3 }],
  ['⅛', { numerator: 1, denominator: 8 }],
  ['⅜', { numerator: 3, denominator: 8 }],
  ['⅝', { numerator: 5, denominator: 8 }],
  ['⅞', { numerator: 7, denominator: 8 }],
]);

const RANGE_SEPARATOR = /\s*[-–—]\s*/;
const PLAIN_NUMBER = /^\d+(\.\d+)?$/;
const ASCII_FRACTION = /^(\d+)\/(\d+)$/;
const MIXED_ASCII_FRACTION = /^(\d+)\s+(\d+)\/(\d+)$/;

/**
 * NFC, not NFKC: NFKC's compatibility decomposition turns a Unicode vulgar
 * fraction like "½" into "1⁄2" (a digit, U+2044 FRACTION SLASH, a digit),
 * destroying the very character `UNICODE_FRACTIONS` below matches on. NFC
 * still composes accents into single codepoints but leaves these fraction
 * characters intact.
 */
function normalize(text: string): string {
  return text.normalize('NFC').trim().replace(/\s+/g, ' ');
}

interface SingleAmount {
  readonly quantity: { kind: 'exact'; amount: number } | { kind: 'fraction'; wholeNumber?: number; numerator: number; denominator: number };
  readonly decimalValue: number;
}

/**
 * Builds a candidate `exact` or `fraction` quantity and validates it against
 * `QuantitySchema` rather than re-deriving `QuantitySchema`'s own positivity
 * rules here — this is the single source of truth for what counts as a
 * valid amount (e.g. a zero numerator, like "0/2", is rejected because the
 * schema requires a positive numerator), so the parser can never silently
 * drift out of sync with it.
 */
function toValidatedSingleAmount(
  quantity: { kind: 'exact'; amount: number } | { kind: 'fraction'; wholeNumber?: number; numerator: number; denominator: number },
  decimalValue: number,
): SingleAmount | null {
  if (!Number.isFinite(decimalValue) || !QuantitySchema.safeParse(quantity).success) {
    return null;
  }
  return { quantity, decimalValue };
}

/** Parses one bare amount (no range, no "to taste"/"as needed"). Returns null, never throws, on anything unrecognized or invalid. */
function parseSingleAmount(text: string): SingleAmount | null {
  if (text.length === 0) {
    return null;
  }

  // Mixed Unicode fraction with no space, e.g. "1½".
  const lastChar = text.slice(-1);
  const unicodeFraction = UNICODE_FRACTIONS.get(lastChar);
  if (unicodeFraction !== undefined) {
    const wholePart = text.slice(0, -1).trim();
    if (wholePart.length === 0) {
      return toValidatedSingleAmount(
        { kind: 'fraction', numerator: unicodeFraction.numerator, denominator: unicodeFraction.denominator },
        unicodeFraction.numerator / unicodeFraction.denominator,
      );
    }
    if (/^\d+$/.test(wholePart)) {
      const wholeNumber = Number.parseInt(wholePart, 10);
      return toValidatedSingleAmount(
        { kind: 'fraction', wholeNumber, numerator: unicodeFraction.numerator, denominator: unicodeFraction.denominator },
        wholeNumber + unicodeFraction.numerator / unicodeFraction.denominator,
      );
    }
    return null;
  }

  // Mixed ASCII fraction, e.g. "1 1/2".
  const mixedMatch = MIXED_ASCII_FRACTION.exec(text);
  if (mixedMatch) {
    const wholeNumber = Number.parseInt(mixedMatch[1], 10);
    const numerator = Number.parseInt(mixedMatch[2], 10);
    const denominator = Number.parseInt(mixedMatch[3], 10);
    return toValidatedSingleAmount(
      { kind: 'fraction', wholeNumber, numerator, denominator },
      wholeNumber + numerator / denominator,
    );
  }

  // Plain ASCII fraction, e.g. "1/2".
  const fractionMatch = ASCII_FRACTION.exec(text);
  if (fractionMatch) {
    const numerator = Number.parseInt(fractionMatch[1], 10);
    const denominator = Number.parseInt(fractionMatch[2], 10);
    return toValidatedSingleAmount({ kind: 'fraction', numerator, denominator }, numerator / denominator);
  }

  // Plain decimal or whole number, e.g. "1" or "0.5".
  if (PLAIN_NUMBER.test(text)) {
    const amount = Number.parseFloat(text);
    return toValidatedSingleAmount({ kind: 'exact', amount }, amount);
  }

  return null;
}

/**
 * Parses a standalone quantity expression: whole numbers, decimals,
 * simple/mixed fractions (ASCII or Unicode), ranges of any of those, "to
 * taste," "as needed," or an explicitly unspecified amount. Never throws;
 * anything unrecognized, negative, non-finite, zero, or a reversed range
 * is returned as `unparsed` with the original text preserved. This is NOT
 * natural-language recipe extraction — it only parses a standalone amount
 * expression, not a full ingredient line.
 */
export function parseQuantityExpression(text: string): QuantityParseResult {
  const originalText = text;
  const normalized = normalize(text);

  if (normalized.length === 0) {
    return { type: 'unparsed', originalText, reason: 'empty' };
  }

  const lower = normalized.toLowerCase();
  if (lower === 'to taste') {
    return { type: 'parsed', quantity: { kind: 'to_taste' }, originalText };
  }
  if (lower === 'as needed') {
    return { type: 'parsed', quantity: { kind: 'as_needed' }, originalText };
  }
  if (lower === 'unspecified') {
    return { type: 'parsed', quantity: { kind: 'unspecified' }, originalText };
  }

  const rangeMatch = normalized.split(RANGE_SEPARATOR);
  if (rangeMatch.length === 2) {
    const [minText, maxText] = rangeMatch;
    const min = parseSingleAmount(minText);
    const max = parseSingleAmount(maxText);
    if (min === null || max === null) {
      return { type: 'unparsed', originalText, reason: 'invalid_range_bound' };
    }
    if (max.decimalValue < min.decimalValue) {
      return { type: 'unparsed', originalText, reason: 'reversed_range' };
    }
    return {
      type: 'parsed',
      quantity: { kind: 'range', minAmount: min.decimalValue, maxAmount: max.decimalValue },
      originalText,
    };
  }

  const single = parseSingleAmount(normalized);
  if (single === null) {
    return { type: 'unparsed', originalText, reason: 'unrecognized_format' };
  }

  return { type: 'parsed', quantity: single.quantity, originalText };
}

/** Generic numeric display formatter — the ONLY place rounding happens; calculation (conversion, scaling) always stays full precision. */
export function formatAmount(amount: number, options: { maxDecimals?: number } = {}): string {
  const maxDecimals = options.maxDecimals ?? 2;
  const rounded = Number(amount.toFixed(maxDecimals));
  return String(rounded);
}

function formatFraction(numerator: number, denominator: number): string {
  return `${numerator}/${denominator}`;
}

/**
 * Formats a structured Quantity for display. Fractions and exact amounts
 * are shown as the contributor originally expressed them (no unit
 * conversion, no re-fractionalizing of an exact decimal). Returns an
 * empty string for `unspecified` — callers decide what placeholder copy
 * to show, since that is a UI concern, not a formatting-utility concern.
 */
export function formatQuantity(quantity: Quantity): string {
  switch (quantity.kind) {
    case 'exact':
      return formatAmount(quantity.amount);
    case 'fraction': {
      const fraction = formatFraction(quantity.numerator, quantity.denominator);
      return quantity.wholeNumber ? `${quantity.wholeNumber} ${fraction}` : fraction;
    }
    case 'range':
      return `${formatAmount(quantity.minAmount)}-${formatAmount(quantity.maxAmount)}`;
    case 'to_taste':
      return 'to taste';
    case 'as_needed':
      return 'as needed';
    case 'unspecified':
      return '';
    default:
      return '';
  }
}
