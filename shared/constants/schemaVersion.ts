/**
 * Explicit schema versions for the JSON documents this shared layer defines.
 * Bump the relevant constant whenever a breaking shape change is made, and
 * add a migration note in docs/architecture.md. Stored documents carry their
 * version so old documents can be detected and migrated rather than
 * misread as the current shape.
 */

export const RECIPE_SCHEMA_VERSION = 1 as const;

export const USER_PREFERENCES_SCHEMA_VERSION = 1 as const;

export type RecipeSchemaVersion = typeof RECIPE_SCHEMA_VERSION;
export type UserPreferencesSchemaVersion = typeof USER_PREFERENCES_SCHEMA_VERSION;
