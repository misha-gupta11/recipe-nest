/**
 * Framework-independent shared domain layer: recipe schemas, taxonomies,
 * constants and types intended for eventual use by both the React
 * frontend and the planned Cloudflare Worker backend (docs/architecture.md
 * §6). Nothing here imports React, browser APIs, Node-specific APIs,
 * Cloudflare APIs or the Anthropic SDK.
 */
export * from './constants/index.ts';
export * from './types/index.ts';
export * from './taxonomy/index.ts';
export * from './schemas/index.ts';
export * from './reference/index.ts';
export * from './units/index.ts';
export * from './rules/index.ts';
