/**
 * Plain TypeScript types shared across the domain layer. These are not
 * derived from Zod schemas (see shared/schemas for the runtime-validated
 * counterparts) — they describe shapes used purely at the type level, such
 * as taxonomy entries.
 */

/** A stable, displayable entry in a taxonomy list (meal category, cuisine, allergen, …). */
export interface TaxonomyEntry<Id extends string = string> {
  readonly id: Id;
  readonly label: string;
  readonly description?: string;
  /** Id of a broader entry in the same taxonomy, for regional/sub-type grouping. */
  readonly parentId?: Id;
}

/** Unix millisecond timestamp, matching the storage convention in docs/architecture.md §7. */
export type UnixMillisTimestamp = number;
