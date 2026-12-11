import { describe, expect, it } from 'vitest';
import { IdSchema, SlugSchema } from '../primitives.ts';

describe('IdSchema (regression: whitespace-only ids)', () => {
  it('accepts a normal id', () => {
    expect(IdSchema.safeParse('recipe-001').success).toBe(true);
  });

  it('rejects an empty string', () => {
    expect(IdSchema.safeParse('').success).toBe(false);
  });

  it('rejects a whitespace-only string', () => {
    expect(IdSchema.safeParse('   ').success).toBe(false);
    expect(IdSchema.safeParse('\t\n').success).toBe(false);
  });

  it('accepts an id with meaningful internal whitespace trimmed around real content', () => {
    // Not stripped by the schema (no normalization is performed), just not rejected.
    expect(IdSchema.safeParse(' id-1 ').success).toBe(true);
  });
});

describe('SlugSchema', () => {
  it('rejects a whitespace-only slug', () => {
    expect(SlugSchema.safeParse('   ').success).toBe(false);
  });
});
