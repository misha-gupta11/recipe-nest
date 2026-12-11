import { z } from 'zod';

/**
 * Generic identifier. Deliberately not constrained to UUID format: the id
 * strategy (UUID, ULID, etc.) is a storage-layer decision for a later
 * step, and this shared layer should not block on it. It does reject
 * empty and whitespace-only strings — `.min(1)` alone only checks length,
 * so a value like "   " would otherwise pass.
 */
export const IdSchema = z
  .string()
  .min(1)
  .max(128)
  .refine((value) => value.trim().length > 0, { message: 'id must not be empty or whitespace-only' });

/** Unix millisecond timestamp, matching docs/architecture.md §7's storage convention. */
export const TimestampSchema = z.number().int().nonnegative();

/** Lowercase, kebab-case URL slug. */
export const SlugSchema = z
  .string()
  .min(1)
  .max(200)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'slug must be lowercase kebab-case');

export type Id = z.infer<typeof IdSchema>;
export type Timestamp = z.infer<typeof TimestampSchema>;
export type Slug = z.infer<typeof SlugSchema>;
