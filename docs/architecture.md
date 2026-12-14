# RecipeNest architecture

**A shared cookbook. A personalized kitchen.**

This document records RecipeNest's approved architecture, product scope, constraints and roadmap. It is the reference for every implementation step.

**Status legend:** ✅ Implemented · ⏳ Implemented, awaiting approval · 🚧 In progress · 🗓️ Planned · 🔮 Future (after the planned roadmap)

**Last updated:** Phase 0, step 6, verification pass (dietary and allergen classification engine: rennet sourcing, Jain fungus exclusion, milk-allergy/lactose-intolerance decoupling, celiac/gluten documentation, empty-recipe-draft correction, fingerprint-collision fix, classification rules version bumped to 2 — implemented, awaiting approval).

---

## Contents

1. [Product vision](#1-product-vision)
2. [Implementation status](#2-implementation-status)
3. [Final architectural decisions](#3-final-architectural-decisions)
4. [Mealie-inspired features](#4-mealie-inspired-features)
5. [System architecture](#5-system-architecture)
6. [Folder structure](#6-folder-structure)
7. [Data model](#7-data-model)
   - [7a. Shared domain layer (Phase 0 Step 4)](#7a-shared-domain-layer-phase-0-step-4)
   - [7b. Ingredient and measurement management (Phase 0 Step 5)](#7b-ingredient-and-measurement-management-phase-0-step-5)
8. [Authentication](#8-authentication)
9. [AI architecture](#9-ai-architecture)
10. [Recipe import and publication](#10-recipe-import-and-publication)
11. [Dietary and allergen safety](#11-dietary-and-allergen-safety)
12. [Search, filtering and catalog freshness](#12-search-filtering-and-catalog-freshness)
13. [Meal planning and shopping lists](#13-meal-planning-and-shopping-lists)
14. [Images and attribution](#14-images-and-attribution)
15. [Security and privacy](#15-security-and-privacy)
16. [Cost constraints and free-tier limits](#16-cost-constraints-and-free-tier-limits)
17. [Backups and operations](#17-backups-and-operations)
18. [Design system](#18-design-system)
19. [Testing strategy](#19-testing-strategy)
20. [Roadmap](#20-roadmap)
21. [Open questions](#21-open-questions)

---

## 1. Product vision

RecipeNest is a **community-driven, AI-assisted recipe management and cooking platform**.

- **One shared public library.** Published recipes are readable by everyone, whoever contributed them.
- **No account needed to cook.** Guests can browse, search, filter, view recipes, scale servings, use cooking mode and timers, and keep local preferences (and, later, local shopping lists).
- **Contributors** sign in to create, review, publish, edit and delete their own recipes.
- **Private personal layer.** Preferences, allergies, favorites, pantry, meal plans, shopping lists and notes stay private.
- **Personalized safety.** Recipes are classified against dietary lifestyles, allergens, intolerances, celiac disease and religious requirements, always with evidence, limits and "unknown" states. Classifications are never presented as guarantees.

---

## 2. Implementation status

| Capability | Status |
|---|---|
| GitHub Pages deployment with Vite base path `/recipe-nest/` | ✅ |
| Starter template removed; RecipeNest title, description, theme colour and favicon | ✅ |
| Design tokens and base styles (`src/styles/`) | ✅ |
| Branded, responsive landing screen | ✅ |
| README and this architecture document | ✅ |
| Routing (HashRouter), app shell, responsive navigation, placeholder pages | ✅ |
| Shared domain layer: recipe/draft/preferences Zod schemas, dietary/allergen/cuisine/meal-category taxonomies, Vitest foundation | ✅ |
| Canonical ingredient library, ingredient normalization, measurement units, unit normalization/conversion, quantity parsing/formatting, serving-size scaling | ✅ |
| Rules engine (hazard, dietary, religious, free-from classification) | ⏳ Implemented, awaiting approval |
| Recipe browse, search, filter, detail, scaling, cooking mode, timers | 🗓️ |
| Cloudflare Worker API, D1 schema and migrations, KV catalog | 🗓️ |
| Google and GitHub OAuth | 🗓️ |
| Contribution, review, publication, moderation | 🗓️ |
| Claude-powered import and classification | 🗓️ |
| Shopping lists, meal planner | 🗓️ |
| Reviews, cookbooks, trending, duplicate detection, export | 🗓️ |
| Pantry, substitutions, assistant, nutrition, recommendations | 🗓️ |
| PWA, iCal, video import, households, i18n, passkeys | 🔮 |

The app shell and navigation work, but every destination other than the landing screen, About and the dietary/allergen information page is a **coming-soon placeholder** that describes the planned feature. No recipes, accounts, forms or AI features are available yet, and the pages say so.

---

## 3. Final architectural decisions

### 3.1 Stack and hosting

| Decision | Detail |
|---|---|
| Frontend | React, TypeScript, Vite, plain CSS with design tokens |
| Hosting | GitHub Pages, deployed by the existing GitHub Actions workflow (unchanged) |
| Base path | `/recipe-nest/` (unchanged in `vite.config.ts`) |
| Routing | **HashRouter**, for reliable deep links on GitHub Pages |
| API | Cloudflare Workers, **free plan** |
| Database | SQLite locally (Miniflare/Wrangler), **Cloudflare D1** in production, free plan |
| Cache | Cloudflare Workers KV, free plan |
| Worker deployment | **Manual** (`wrangler deploy`) initially; never coupled to the Pages workflow |
| Authentication | **Google and GitHub OAuth** |
| AI provider | **Anthropic Claude only**: Haiku by default, Sonnet when necessary |
| Validation | Zod, shared by browser and Worker |
| Photos | Licensed representative images from **Openverse**, with attribution |
| Excluded | Supabase, PostgreSQL, Gemini, OpenAI, Cloudflare R2, any paid Cloudflare service |

### 3.2 Product and policy decisions

| Decision | Detail |
|---|---|
| Functional reference | Mealie, used as inspiration only; no code, branding, interface or seed data copied (AGPL-3.0 respected) |
| Recipe storage | SQLite **JSON document** per recipe, with indexed metadata columns |
| AI in MVP | Yes, AI recipe importing is part of the MVP |
| Model fallbacks | **Disabled** initially (no automatic server-side model fallback) |
| Anthropic billing | Prepaid credits, **automatic reload disabled** |
| AI budget | **$0.50/day and $10/month** to start, configurable by an administrator |
| Lowering allergen hazards | Requires **moderator approval** |
| Unknown allergen information | **Hidden by default** for relevant exclusions when exclusions are enabled (with a visible count and an option to show) |
| Reports | Recipes are **never auto-hidden** based on unverified report counts; moderators decide |
| Self-reviews | Contributors **cannot review** their own recipes |
| Account deletion | Contributor **chooses** to retain (anonymized) or delete their published recipes |
| Backups | **Encrypted** database backups must exist **before public launch** |

### 3.3 Additional safeguards (mandatory)

1. **Atomic AI cost reservation.** The estimated *maximum* cost, including retries and model escalation, is reserved atomically before any Claude request ([§9.4](#94-budget-and-quotas)).
2. **No global cache for private content.** Drafts, uploads and personalized AI responses are never stored in a cache shared across users ([§9.5](#95-caching-rules)).
3. **No stale safety data presented as current.** Catalog snapshots carry freshness metadata, and changed recipes are treated conservatively ([§12.3](#123-catalog-freshness-and-safety)).
4. **Authoritative recheck on open.** Opening a recipe always fetches authoritative safety information from the database.
5. **Short-lived sessions.** Prefer short-lived, secure session designs over long-lived credentials in `localStorage` ([§8](#8-authentication)).
6. **Same-origin hosting evaluation.** Same-origin API options are evaluated only if they keep hosting free.
7. **OAuth hardening.** Callbacks are protected against CSRF, replay and account takeover.
8. **Gated URL fetching.** Arbitrary URL fetching is not released until SSRF and DNS-rebinding risks are adequately addressed ([§10.3](#103-url-import-release-gate)).
9. **No paid fixes.** Architectural limitations are never solved by adding paid services.
10. **Nothing dropped.** All approved dietary categories, allergens, intolerances, privacy requirements and product features are preserved.

---

## 4. Mealie-inspired features

Mealie is a self-hosted, household-private recipe manager. RecipeNest adopts its functional ideas for a public, multi-user, serverless context.

| Area | Feature | Phase |
|---|---|---|
| Recipe management | Manual editor | 1 |
| | URL import (schema.org JSON-LD first) | 1 (behind release gate) |
| | Structured HTML and JSON import | 1 |
| | AI-assisted text and photo import (incl. handwriting, screenshots, multi-image) | 2 |
| | Title, description, photograph, ingredients with quantities and units, ordered steps | 1 |
| | Prep and cook times, servings, difficulty, notes, cooking tools | 1 |
| | Source attribution | 1 |
| | Recipe export (RecipeNest JSON, schema.org JSON-LD) | 4 |
| Organization | Meal categories, tags, cuisines | 1 |
| | Ingredient-based and cooking-tool filtering | 0–1 / 4 |
| | Dynamic cookbooks (saved filters) and manual collections | 4 |
| | Favorites | 1 |
| | Duplicate recipe detection | 4 |
| Meal planning | Weekly calendar with breakfast, lunch, dinner and snack | 3 |
| | Drag-and-drop scheduling (keyboard and menu alternatives) | 3 |
| | Per-entry servings; leftover and restaurant notes | 3 |
| | Random suggestions and planner rules | 3 / 5 |
| | Grocery list generation from the plan | 3 |
| | Calendar (iCal) export | 🔮 |
| Shopping lists | Add items directly, from recipes, or from meal plans | 3 |
| | Combine matching ingredients with compatible units | 3 |
| | Group by supermarket category (labels) | 3 |
| | Check/uncheck, edit quantities, multiple lists | 3 |
| | Guest local shopping list | 3 |
| Ingredient management | Canonical foods, aliases, standardized units, labels, pantry staples | 0 (data) / 5 (admin UI) |
| | Metric and US customary units, serving scaling | 0 |
| Administration | Database export, encrypted backup, restoration runbook | 4 (before launch) |
| | User management, recipe moderation, content reporting | 1 |
| | AI usage and storage monitoring | 1–2 |
| | Bulk recipe management | 5 |

**Deliberately not adopted:** outbound notifiers, webhooks and "recipe actions" (SSRF and abuse surface), groups/households (🔮 possible later as shared lists or plans).

### RecipeNest-specific features

Public community library · personalized dietary preferences · advanced dietary classification · major and additional allergens with subtypes · custom allergen exclusions · intolerances and sensitivities · celiac-specific filtering · religious compatibility with unverified statuses · nutrition estimation · AI generation, cooking assistant, substitutions and recommendations · smart pantry and "cook with what I have" · cooking mode and step timers · ratings and reviews · trending and recently added · licensed representative photographs · mobile-friendly interface · PWA (🔮).

---

## 5. System architecture

```
Browser (GitHub Pages SPA at /recipe-nest/, HashRouter)
   │  HTTPS (CORS: exactly https://misha-gupta11.github.io and localhost in development)
   ▼
Cloudflare Worker (free plan, *.workers.dev)
   ├─ D1 (SQLite): users, recipes, kitchen data, moderation, AI ledger
   ├─ KV: public catalog snapshot, reference data, freshness markers
   ├─ Rate-limit binding (burst guard; availability on free plan to be verified)
   └─ Cron trigger (one dispatcher): catalog rebuilds, cleanup, reservation expiry
        │
        ├──▶ Anthropic API (Claude Haiku / Sonnet)
        ├──▶ Openverse API (licensed images)
        └──▶ Google / GitHub OAuth
Browser ──▶ licensed image hosts (hotlinked <img>; never proxied)
```

### 5.0 Frontend routing and application shell (✅)

React Router (declarative mode) with `HashRouter`, so every deep link works on GitHub Pages without server rewrites: for example `https://misha-gupta11.github.io/recipe-nest/#/kitchen/planner`. Route paths live in `src/app/paths.ts`.

| Route | Page | Status |
|---|---|---|
| `/` | Landing screen | ✅ |
| `/recipes`, `/cookbooks`, `/contribute` | Explore, Cookbooks, Add a recipe | Coming-soon placeholder |
| `/kitchen` and `/kitchen/{planner,lists,pantry,favorites,assistant}` | My Kitchen overview and tools (AI Chef = `assistant`) | Coming-soon placeholder |
| `/account`, `/account/preferences` | Profile, Dietary preferences | Coming-soon placeholder |
| `/signin` | Sign in | Coming-soon placeholder (no auth buttons) |
| `/about`, `/safety` | About RecipeNest; how dietary and allergen information will work | ✅ Content pages |
| `*` | Not found | ✅ |

**Shell.** `AppLayout` renders a skip link, the header (`Navbar`), `<main id="main-content">`, the footer and the mobile bottom bar. Placeholder pages share `ComingSoonPage`: title, icon, description, "Coming soon" badge, a list of planned capabilities and working links back. They contain no fake data and no inactive search fields, forms or sign-in buttons.

**Navigation.**
- **Desktop (≥ 60rem):** logo and wordmark; Home, Recipes, Cookbooks; a **My Kitchen** disclosure menu (Planner, Lists, Pantry, Favorites, AI Chef); a search shortcut to Recipes; a gold **Add recipe** button; Profile.
- **Mobile (< 60rem):** a fixed bottom bar with Home, Explore, Add recipe, Kitchen and Profile, with 44px touch targets and `env(safe-area-inset-bottom)` spacing. The shell is padded so the bar never covers content.
- **Active state:** `aria-current="page"` on the exact page and `aria-current="true"` on the section's entry (for example My Kitchen on `/kitchen/pantry`), plus a visible indicator that does not rely on colour alone.

**Accessibility behaviour.**
- The skip link focuses `#main-content` in script, because a plain `#main-content` href would change the hash route.
- After each navigation, focus moves to the new page's `<h1>` and the scroll position resets. Back and forward keep the browser's scroll restoration.
- Each route sets its own document title (`Page · RecipeNest`).
- The My Kitchen menu follows the WAI-ARIA disclosure pattern: Enter or Space toggles it, ArrowDown opens it and focuses the first link, the arrow keys and Home/End move between links, and Escape closes it. It also closes when focus leaves, after a press outside and on navigation.

### 5.1 Free-plan constraints and design responses

| Constraint | Design response |
|---|---|
| ~10 ms CPU per Worker request | No password hashing (OAuth only); streaming `HTMLRewriter` for imports; image resizing and HTML/JSON parsing in the browser; catalog built by concatenating precomputed card JSON |
| 100k Worker requests/day | One catalog request per visit, browser caching, batched writes |
| D1: 5M rows read / 100k rows written per day, 500 MB per database | Browsing served from KV; JSON documents; few indexes; no per-view writes |
| 50 D1 queries per invocation, 100 bound parameters per query | One document write per recipe; `db.batch()` |
| KV: 100k reads / 1k writes per day | Debounced catalog rebuilds |
| No custom domain | Cross-site frontend and API; session design in [§8](#8-authentication) |

Limits must be re-verified against Cloudflare's documentation before the first cloud deployment.

### 5.2 Graceful degradation

| Situation | Behaviour |
|---|---|
| D1 daily limit reached | Browsing continues from the KV catalog; writes show "back after 00:00 UTC" |
| Worker request limit reached | SPA shows the last cached catalog in read-only mode with a banner |
| AI budget exhausted or kill switch on | AI import disabled; manual entry and deterministic parsing remain |
| Openverse unavailable | Category placeholder artwork |

---

## 6. Folder structure

### Current (✅)

```
recipe-nest/
├─ .github/workflows/deploy.yml
├─ docs/architecture.md
├─ public/favicon.svg
├─ index.html
├─ vitest.config.ts             Vitest config (runs shared/**/*.test.ts)
├─ tsconfig.shared.json         Type-checks shared/ independently of src/ (no DOM/Node ambient types)
├─ shared/                      Framework-independent domain layer (no React/browser/Node/Cloudflare/Anthropic deps)
│  ├─ constants/                schemaVersion.ts — explicit RECIPE_SCHEMA_VERSION / USER_PREFERENCES_SCHEMA_VERSION
│  ├─ types/                    Plain TS types not derived from Zod (e.g. TaxonomyEntry)
│  ├─ taxonomy/                 mealCategory, cuisine, dietaryLifestyle, recipeDietCompatibility,
│  │                            nutritionalPreference, ingredientRestriction, religiousDiet, allergen,
│  │                            intolerance, cookingMethod, equipment (+ __tests__/)
│  ├─ schemas/                  Zod: quantity, ingredient, instruction, nutrition, allergenClassification,
│  │                            dietaryClassification, image, source, contributor, recipe (draft + published),
│  │                            userPreferences (+ __tests__/)
│  ├─ reference/                Canonical ingredient library (ingredientLibraryData.ts), normalization
│  │                            (ingredientNormalization.ts), future-shopping-list compatibility helpers
│  │                            (ingredientCompatibility.ts) (+ __tests__/)
│  ├─ units/                    Measurement unit registry, unit normalization, mass/volume conversion,
│  │                            quantity parsing/formatting, serving-size scaling (+ __tests__/)
│  ├─ rules/                    Classification engine: ingredient classification data, identity resolution,
│  │                            dietary/allergen/religious/free-from/nutritional classification, versioning,
│  │                            the classifyRecipe orchestrator (+ __tests__/) — awaiting approval
│  └─ fixtures/                 Synthetic recipe/draft fixtures reused by tests
└─ src/
   ├─ main.tsx, App.tsx
   ├─ app/
   │  ├─ AppRouter.tsx           HashRouter and the route table
   │  ├─ paths.ts                Route paths and site constants
   │  ├─ ScrollToTop.tsx, RouteFocusManager.tsx, useDocumentTitle.ts
   │  └─ pages/                  About, Safety, NotFound and coming-soon placeholder pages
   ├─ styles/{tokens.css, base.css, ui.css}
   ├─ components/
   │  ├─ brand/BrandMark.tsx
   │  ├─ icons/Icons.tsx         Inline SVG icons (no icon library)
   │  ├─ layout/                 AppLayout, Navbar, KitchenMenu, MobileNavigation, Footer, NavItem, SkipLink
   │  └─ page/                   PageHeader, ComingSoonPage and shared page styles
   └─ features/landing/{LandingPage.tsx, LandingPage.css, KitchenIllustration.tsx}
```

`shared/types/` and `shared/constants/` were added alongside the taxonomy/schemas layout already documented below — not previously listed in this file, but required no change to it, since they slot in as siblings rather than replacing anything.

`shared/reference/` and `shared/units/` (Phase 0 Step 5, §7b) are now implemented, ahead of the "still planned" layout below, which previously listed them together with `shared/rules/`. `shared/rules/` (Phase 0 Step 6, §11.5) is also now implemented — the deterministic half of the hazard/dietary/religious/free-from **classification engine** (§11.3) — but is awaiting approval, so it is listed above rather than in "still planned."

### Still planned (🗓️)

```
recipe-nest/
├─ docs/  classification-criteria.md, content-policy.md, runbooks/, adr/
├─ shared/
│  ├─ catalog/                  filter engine, text index, similarity
│  ├─ shopping/                 list aggregation and merging
│  └─ export/                   RecipeNest JSON and schema.org mapping
├─ src/
│  ├─ app/ (router, providers)  styles/  lib/ (api client, auth, local preferences)
│  ├─ components/{ui,layout,brand}/
│  └─ features/ landing, recipes, search, safety, cooking, editor, import, auth, account,
│               favorites, cookbooks, reviews, planner, lists, pantry, assistant, moderation, admin
├─ worker/
│  ├─ wrangler.jsonc, tsconfig.json
│  ├─ migrations/               version-controlled SQL migrations
│  └─ src/ middleware/, routes/, db/ (only place with SQL), ai/, import/, images/, jobs/
└─ e2e/
```

The ten empty starter placeholders (`Navbar`, `Footer`, `Hero`, `MealCategories`, `RecipeCard`, `RecipeFilters`, `SearchBar`, `pages/Home`, `types/recipe`, `data/mockRecipes`) were removed in Phase 0 step 1. Their real counterparts will be created in the planned locations when implemented: layout components in `src/components/layout/`, recipe and search components in `src/features/`, types in `shared/schemas/`, and mock data in test fixtures.

---

## 7. Data model

🗓️ Planned for Phase 1. SQLite-compatible for both local development and D1.

**Conventions:** `TEXT` UUID ids; `INTEGER` Unix-millisecond timestamps; JSON stored as `TEXT` with `CHECK (json_valid(...))`; `STRICT` tables; foreign keys enforced; every migration version-controlled in `worker/migrations/`.

**Why JSON documents:** D1's free tier limits rows written per day, and index updates also count as writes. Storing ingredients, steps and safety as JSON inside one recipe row keeps a 30-ingredient save to one written row. Filtering uses a precomputed `card_json` per recipe.

| Group | Tables |
|---|---|
| Identity (private) | `users` (provider, provider user id, role, status; **no email**), `profiles` (public fields only), `sessions`, `oauth_states`, `auth_codes`, `user_preferences` (JSON) |
| Recipes | `recipes`: status (`draft`/`published`/`hidden`/`removed`), metadata columns (title, times, difficulty, cuisine, servings, owner, timestamps) plus JSON (`categories`, `tags`, `tools`, `ingredients`, `steps`, `notes`, `source`, `images`, `field_provenance`, `safety`, `nutrition`), `card_json`, `safety_version`, `ingredients_hash`, `rules_version`, `version` |
| Safety governance | `safety_override_requests` (contributor requests to lower a hazard; pending until a moderator decides) |
| Reference | `foods`, `food_aliases`, `units`, `labels`, `reference_meta` |
| Personal | `favorites`, `cooking_notes`, `collections`, `collection_recipes`, `pantry_items`, `meal_plan_entries`, `meal_plan_rules`, `shopping_lists`, `shopping_list_items` |
| Community | `reviews` (one per user per recipe; not the owner), `recipe_events` (daily aggregates for trending), `reports`, `moderation_log` |
| Operations | `imports`, `ai_usage`, `ai_budget_periods`, `ai_reservations`, `ai_cache` (scoped, see [§9.5](#95-caching-rules)), `app_settings` |

**Indexes are kept minimal:** `recipes(status, published_at)`, `recipes(owner_id, updated_at)`, and `user_id` indexes on personal tables.

**Authorization lives in application code**, since SQLite has no row-level security. Every repository function requires an explicit user scope, private queries always filter by `user_id`, and an authorization test matrix covers every endpoint.

---

### 7a. Shared domain layer (Phase 0 Step 4)

✅ Implemented in `shared/` (`shared/schemas/`, `shared/taxonomy/`, `shared/constants/`, `shared/types/`; tests in each module's `__tests__/`). This is the Zod/TypeScript shape that the `recipes` JSON columns and the future `user_preferences` JSON column in §7 will eventually hold — it does not yet read or write D1, Workers, or any storage.

**Schema contracts and versioning.** `RECIPE_SCHEMA_VERSION` and `USER_PREFERENCES_SCHEMA_VERSION` (`shared/constants/schemaVersion.ts`) are embedded as a literal field on every document. A future breaking shape change bumps the constant and requires a migration note here, rather than silently reinterpreting old documents under a new shape.

**Draft vs. publication-ready, and what "ready" means.** Two schemas exist on purpose:
- `RecipeDraftSchema` — lenient; almost every content field is optional, for in-progress work.
- `RecipeSchema` — the shape for `published`/`hidden`/`removed` documents; requires a title, slug, at least one non-empty ingredient group, at least one non-empty instruction group, and a source with a rights attestation.

`evaluateStructuralPublicationReadiness(draft)` checks a draft's content against those same structural requirements and returns `{ ready, issues }`. **This is a structural check only.** Per §10.2, actually publishing also requires an active account in good standing, a fresh safety classification, and no pending safety override request — none of which this backend-independent layer can determine. `ready: true` is never authorization to publish; callers must still enforce the §10.2 checks server-side.

**Schema validity is not visibility.** `RecipeSchema` accepts `status` values `published`, `hidden` and `removed` equally — all three are structurally valid Recipe documents (e.g. a moderator or the owner still needs to load a `hidden`/`removed` recipe). A document parsing successfully with `status: 'published'` says nothing about which systems actually serve it. The planned catalog snapshot and recipe API (§5, §12) must explicitly filter to `status === 'published'` themselves; this schema layer provides no such filtering and must not be relied on to provide it.

**Taxonomies** (`shared/taxonomy/`), each with stable string ids, a display label, and (where relevant) a `parentId` for sub-types/regions:
- `mealCategory` — breakfast, brunch, lunch, dinner, snacks, appetizers, side dishes, desserts, drinks, soups, salads, sauces & dips, breads & baked goods (a recipe may hold several).
- `cuisine` — the required top-level cuisines plus example regional subcategories (e.g. Levantine/Persian/Turkish/Gulf under Middle Eastern); `regional`, `fusion`, `other` and `unknown` stay valid so a recipe is never forced into a guess.
- `dietaryLifestyle` (user preference only) vs. `recipeDietCompatibility` (the smaller set a recipe itself can be classified against — vegetarian, vegan, eggetarian, pescatarian, Jain). Omnivore and flexitarian are lifestyles only, never a recipe classification, per §11.1.
- `nutritionalPreference` (keto, low-carb, high-protein, low-calorie, low-sodium, low-added-sugar, paleo, Mediterranean), `ingredientRestriction` (free-from labels — derived from hazard data in a later step, not stored independently), `religiousDiet` (halal, kosher).
- `allergen` — the nine major US allergens, additional allergens, and subtypes (individual tree nuts, fish, crustacean shellfish, mollusks), plus a `custom:<label>` escape hatch for exclusions outside the fixed list.
- `intolerance` — lactose, non-celiac gluten sensitivity, fructose, histamine, sulfite, FODMAP, caffeine, salicylate. **Celiac disease is deliberately not in this list**: it is tracked as its own `celiacStatus` field on `RecipeAllergenClassificationSchema`, kept distinct from both the "wheat" allergen and "non_celiac_gluten_sensitivity," per §11.1.
- `cookingMethod` and `equipment` — not exhaustive; both keep an `other` id.

No classification logic is implemented against these taxonomies yet — that is `shared/rules/`, still planned (see folder structure above). Ingredient-name and measurement-unit normalization and conversion were added in Phase 0 Step 5 (`shared/reference/`, `shared/units/`, see [§7b](#7b-ingredient-and-measurement-management-phase-0-step-5)) and operate on free text, not on these taxonomies directly.

**Missing and uncertain data.** Nothing in `shared/schemas/` invents a value to satisfy validation:
- Quantities are a discriminated union: `exact`, `fraction` (with optional whole number, and a zero/negative denominator rejected), `range` (reversed bounds rejected), `to_taste`, `as_needed`, or `unspecified` — "unspecified" is a real, valid state, never coerced to a number.
- Nutrition fields are independently optional per nutrient and per basis (per serving / per recipe / per 100g); an absent field means "unknown" and must never be read as zero. Each field's unit is constrained to what's appropriate for that nutrient (`EnergyAmountSchema`: kcal/kJ for calories; `MassAmountSchema`: g/mg/mcg for the mass-based macros, sodium and cholesterol) — a unit from the wrong family (e.g. grams for calories) is rejected, not just any non-empty string.
- Allergen statuses are `detected` / `possible` / `not_detected` / `unknown`, each carrying evidence (source, ingredient references, matched terms); cross-contact risk is tracked as its own status, separate from the primary one. **A missing entry in `statuses` is not itself a status** — it means "not yet classified for this allergen" and must never be read as an implicit `not_detected` or as "safe." The merge order `detected > possible > unknown > not_detected` from §11.3 is recorded as a documentation constant (`ALLERGEN_STATUS_PRECEDENCE`) only — no merge function exists yet, since building the classification engine is a later step. A subtype entry (e.g. `allergenId: 'shrimp'`) does not duplicate its parent allergen on the entry; the parent is always recoverable via `ALLERGENS.get(id).parentId` in the taxonomy, so no information is lost.
- `RecipeSchema` (not `RecipeDraftSchema`) validates that every `ingredientRefs` entry in allergen evidence matches a real ingredient id on the same recipe, rejecting dangling references. This check is deliberately deferred on drafts, whose `ingredientGroups` may still be empty or in flux.
- Dietary/nutritional/free-from/religious tags default to empty arrays ("not yet classified"), never a fabricated compatible/not_compatible verdict.
- Generic identifiers (`IdSchema`) reject empty and whitespace-only strings, not just zero-length ones.

**Private preferences stay separate.** `UserPreferencesSchema` lives in its own module with its own field names (`userId`, `allergies`, `dietaryRestrictionIds`, `preferredCuisineIds`, `dislikedIngredients`, `measurementSystem`, `treatUnknownAllergensConservatively`, …) and is never composed into `RecipeSchema`. Both are Zod *strict* objects, so parsing a recipe-shaped value with a stray preference field (or vice versa) throws instead of silently passing the extra field through — enforced by `shared/schemas/__tests__/serialization.test.ts`.

**Testing.** 171 Vitest tests across 19 files cover valid/invalid/incomplete recipes, publication-readiness, quantity edge cases (negative/zero/inverted ranges, zero/negative fraction denominators), instruction ordering (duplicate and gapped step numbers), taxonomy id validity and uniqueness, allergen status and cross-contact handling (including the distinction between a missing entry and an explicit status), missing nutrition values, nutrient-appropriate units, image attribution, contributor privacy, allergen-evidence ingredient-reference integrity, whitespace-only identifier rejection, JSON round-tripping, and the public/private separation above. Run with `npm test` (`npm run test:watch` for watch mode); see §19.

---

### 7b. Ingredient and measurement management (Phase 0 Step 5)

✅ Implemented in `shared/reference/` and `shared/units/` (tests in each module's `__tests__/`). This layer resolves free-text ingredient names and measurement units to stable, structured identities, converts between compatible units, parses/formats quantity expressions, and scales a recipe's ingredients between serving counts — all framework-independent, deterministic, and usable by both the future frontend and Worker. It builds on, but does not replace, Step 4's `shared/schemas/quantity.ts` and `shared/schemas/ingredient.ts`.

**Canonical ingredient library** (`shared/reference/ingredientLibraryData.ts`). A starter dictionary of 77 entries, weighted toward South Asian cooking as requested, covering all 20 categories in `shared/taxonomy/ingredientCategory.ts` (vegetables, fruits, herbs, spices, grains, rice, flours, pulses & legumes, nuts & seeds, dairy, eggs, meat, poultry, fish & seafood, oils & fats, sweeteners, sauces & condiments, baking, beverages, packaged & composite) with at least one entry each. Each entry has a stable id, a canonical display name, a category, optional forms (`shared/taxonomy/ingredientForm.ts` — fresh, dried, whole, split, ground, powder, paste, minced, grated, sliced, canned, frozen, raw, cooked, roasted, other), a list of alternative-name aliases (optionally each tagging the specific form it implies), and an optional free-text `description` for regional/process nuance. **This is explicitly a seed set, not an exhaustive dictionary** — extensible by appending entries, with no schema change required.

**Design rule: distinct ingredients are always separate entries, never merged by aliasing.** Garlic vs. garlic powder, onion vs. onion powder, ginger vs. ginger powder, coriander leaves vs. coriander seeds, milk vs. coconut milk, butter vs. peanut butter vs. ghee, whole vs. split urad dal, chickpeas vs. chana dal, tomato purée vs. tomato paste, baking powder vs. baking soda, and lemon vs. lime each get their own id — the data asserts this structurally (`shared/reference/__tests__/ingredientLibrary.test.ts` checks every pair has no shared alias text), not just in a comment. Mere *form* differences (fresh vs. dried basil, whole vs. ground cumin, raw vs. cooked chicken) stay on one entry, with the implying alias tagged with a `formId` instead of splitting the canonical identity.

**Required regional aliases** are all present and tested: cilantro/coriander leaves, eggplant/aubergine/brinjal, chickpea flour/besan/gram flour, cumin/jeera, turmeric/haldi, fenugreek leaves/methi leaves, fenugreek seeds/methi seeds, clarified butter/ghee, green onion/scallion/spring onion, okra/bhindi/lady's finger, red lentils/masoor dal, black gram/urad dal, and flattened rice/poha. **"Spring onion" is deliberately not aliased to one candidate** — regional usage splits between a true scallion and a young onion with a small developing bulb, so it is registered in `AMBIGUOUS_INGREDIENT_ALIASES` and the normalizer returns an explicit `ambiguous` result (candidates `scallion`/`onion`, with an explanatory note) rather than guessing.

**Ingredient normalization** (`shared/reference/ingredientNormalization.ts`). `normalizeIngredientName(raw)` resolves free text against the library after Unicode (NFKC) normalization, whitespace collapsing, case-folding, and a deterministic singular/plural retry (no stemmer, no fuzzy or substring matching). It returns one of four structured results — `exact` (matched a canonical name), `alias` (matched an alternative name, carrying the form the alias implies, if any), `ambiguous` (matched a registered ambiguous alias, with all candidates and an explanatory note), or `unknown` — never a silent guess, and always preserving the original, unnormalized text. `shared/schemas/ingredient.ts` gained an optional `canonicalIngredientId` field (see "Schema change" below) that this function can populate, but populating it is left to a future recipe-editing/import step; this layer is the resolver, not the writer.

**Future-shopping-list compatibility helpers** (`shared/reference/ingredientCompatibility.ts`). Advisory-only predicates for the shopping-list aggregation planned in [§13](#13-meal-planning-and-shopping-lists) — `haveSameCanonicalIngredient` (true only when both ingredients carry a matching `canonicalIngredientId`, never on food-text similarity alone), `haveCompatibleMeasurementDimensions` (same mass-or-volume dimension; count-dimension units and missing units are never compatible with anything), `detectIngredientForm` (best-effort, from the ingredient's own `food`/`preparationNote` text via the same alias data — returns `undefined`, not a guess, when no form is implied), `haveDistinctForms`, and `canCombineIngredients`, which composes all three. **No aggregation, summing, persistence or UI exists yet** — this is purely the identity/compatibility logic §13 will consume later.

**Measurement unit registry** (`shared/units/measurementUnit.ts`). A richer, separate vocabulary from Step 4's flat `MeasurementUnitId` (`shared/schemas/quantity.ts`), which is kept completely unchanged for backward compatibility (see "Schema change" below). Covers:
- **Mass:** milligram, gram, kilogram, ounce, pound.
- **Volume:** milliliter, liter, teaspoon, tablespoon, **cup_us** (US customary) and **cup_metric** (metric) as separate ids, fluid_ounce_us, pint_us, quart_us, gallon_us.
- **Count/descriptive** (no conversion factor — never convertible): piece, whole, clove, slice, bunch, sprig, pinch, dash, handful, package, can, bottle, stick, other.

Every mass/volume unit carries an exact `toBaseUnitFactor` (base = gram for mass, milliliter for volume): the avoirdupois ounce/pound are exact by the 1959 international pound/yard agreement (1 lb = 453.59237 g exactly), and the US customary volume units are exact-by-convention, derived from 1 US gallon = 3.785411784 L exactly. **A US customary cup (236.5882365 mL) and a metric cup (250 mL) are two separate registry ids, about 6% apart — never conflated.** Count/descriptive units carry no factor at all.

**Unit normalization** (`shared/units/unitNormalization.ts`). `normalizeUnitLabel(raw)` resolves a free-text label (e.g. "g", "tsp.", "fl oz", "Tbsp") to a registry id after Unicode/whitespace/punctuation normalization and case-folding, returning `exact`/`alias`/`ambiguous`/`unknown` — mirroring the ingredient normalizer's shape. Three conventions are documented and enforced by tests, not just comments:
- Bare **"cup"/"cups" is ambiguous** between `cup_us` and `cup_metric` — only "US cup(s)" / "metric cup(s)" resolve unambiguously.
- Bare **"oz"/"ounce(s)" means the mass ounce**, not a fluid ounce, by the near-universal convention that a fluid ounce is always written with an explicit "fl" qualifier. This is a stated convention, unlike the cup case, where no such universal convention exists — which is why cup stays ambiguous and oz does not.
- The single uppercase **"T" means tablespoon** and lowercase **"t" means teaspoon** — a well-known, case-*sensitive* kitchen shorthand, checked before the rest of the input is case-folded.

**Known limitation:** pint/quart/gallon/fluid-ounce/teaspoon/tablespoon model US customary only — Imperial (UK) variants are not modeled, a documented gap rather than an assumed equivalence.

**Measurement conversion** (`shared/units/conversion.ts`). `convertQuantity(amount, fromUnitId, toUnitId)` converts via each unit's base-unit factor, at full floating-point precision (no rounding — rounding is a display-only concern, see `formatAmount` below). Supports mass-to-mass and volume-to-volume in either direction (metric↔US, since both directions just divide by the target's factor). Returns a structured `unsupported` result, never a silently wrong number, for: a non-finite or negative amount; an unknown unit id; cross-dimension conversion (mass↔volume — this module never introduces a guessed ingredient density); and any count/descriptive unit (a "pinch," "can" or "package" has no universal size).

**Quantity parsing and formatting** (`shared/units/quantityParsing.ts`), building on Step 4's `QuantitySchema`. `parseQuantityExpression(text)` parses a standalone amount — not a full ingredient line, no natural-language extraction — into that same discriminated union, supporting whole numbers, decimals, ASCII fractions ("1/2"), mixed ASCII fractions ("1 1/2"), Unicode vulgar fractions with or without an attached whole number ("½", "1½", plus ¼ ¾ ⅓ ⅔ ⅛ ⅜ ⅝ ⅞), ranges separated by a hyphen or en/em dash ("1-2", "1/2–3/4"), and the literal "to taste" / "as needed" / "unspecified." Every candidate amount is validated against `QuantitySchema` itself (rather than re-deriving its positivity rules), so a zero or negative amount, a zero-denominator or zero-numerator fraction, and a reversed range are all rejected as a structured `unparsed` result with a reason — never a thrown exception, never a guess, and the original text is always preserved. A hyphenated expression that could be read either as a range or as a mixed fraction written without a space (e.g. "1-1/2") is treated as a range and, since 1 > 1/2, rejected as a reversed range — a deliberate "reject the ambiguous reading" choice over guessing which one was meant. `formatAmount`/`formatQuantity` are the *only* place rounding happens (2 decimals by default, configurable) — every calculation elsewhere keeps full precision.

**Important fix during implementation:** the parser originally normalized input text with Unicode **NFKC**, which turns out to *decompose* vulgar fraction characters (NFKC maps "½" to the three-character sequence "1" + U+2044 FRACTION SLASH + "2"), silently destroying the character the Unicode-fraction table was supposed to match before it was ever checked. Switching to **NFC** (which still composes accent marks into single codepoints but does not decompose compatibility characters) fixed this; a regression test (`shared/units/__tests__/quantityParsing.test.ts`) covers every supported Unicode fraction character explicitly so this cannot regress silently.

**Serving-size scaling** (`shared/units/servingScale.ts`). `scaleIngredientGroups(ingredientGroups, fromServings, toServings)` returns a brand-new array of groups — the input is never mutated — with only ingredient **quantities** scaled by `toServings / fromServings`. `exact` and `fraction` quantities always scale to a new `exact` decimal (never re-fractionalized, since the original data gave no basis for picking a new denominator); `range` scales both bounds; `to_taste`/`as_needed`/`unspecified` pass through unchanged, never inventing a number for a qualitative amount. Ingredient ids, `canonicalIngredientId`, `preparationNote`, `originalText`, `unit` and the `optional` flag are all preserved exactly. The function only receives `ingredientGroups` — it has no access to instructions, times, temperatures or equipment, so none of those can be scaled by construction, not just by convention. When a count-style ingredient (no `unit`, e.g. "2 eggs") scales to a non-integer amount, an advisory is emitted (`{ ingredientId, scaledAmount, reason: 'non_integer_count' }`) **without rounding the returned value** — rounding stays a display-layer decision for a human to make. Returns an explicit `unsupported` result (`unknown_original_servings`, `invalid_original_servings`, or `invalid_target_servings`) rather than guessing when the original servings are absent or either serving count is non-finite, zero or negative.

**Schema change (backward-compatible, no version bump).** `shared/schemas/ingredient.ts`'s `IngredientSchema` gained one new field: `canonicalIngredientId`, an **optional** string, validated (when present) to reference a real `shared/reference/ingredientLibraryData.ts` entry. Because the field is optional and nothing existing was renamed, removed, or made required, every Step 4 `Ingredient` document remains valid as-is — `RECIPE_SCHEMA_VERSION` was deliberately **not** bumped, since a purely additive optional field never invalidates a previously valid document. Step 4's `shared/schemas/quantity.ts` (`MeasurementUnitId`, `QuantitySchema`) was left entirely unchanged; the richer `shared/units/measurementUnit.ts` registry is intentionally a separate vocabulary, bridged only where a Step 5 helper needs to reason about a Step 4 `Ingredient.unit` value (`LEGACY_UNIT_DIMENSION` in `ingredientCompatibility.ts`).

**Testing.** 200 new Vitest tests (374 total across 29 files, after a subsequent narrow verification pass) cover: ingredient-category and -form taxonomy integrity; ingredient-library data integrity (no duplicate ids, every category covered, no unintended alias collisions, every required regional alias, every preserved distinction, the "spring onion" ambiguity); ingredient-name normalization (exact/alias/ambiguous/unknown, case/whitespace/Unicode handling, singular/plural, form preservation, no substring/fuzzy matching); ingredient-compatibility helpers; the measurement unit registry (US-vs-metric cup, mass-vs-fluid ounce, exact conversion constants); unit-label normalization (all documented conventions, including the T/t case-sensitive shorthand); mass/volume conversion (round-tripping, cross-dimension and non-convertible rejections, full-precision output); quantity parsing and formatting (every supported input shape, every rejection path, the Unicode-fraction NFKC/NFC regression); and serving-size scaling (exact/fraction/range/qualitative quantities, multiple ingredient groups, non-mutation, the non-integer-count advisory, invalid-input rejection). Run with `npm test`; see §19.

**Known limitations / open items**, documented here rather than silently resolved: the ingredient library is a seed set, not exhaustive; ingredient variety-level distinctions (red/yellow/white onion; table/sea/kosher salt) are not yet separately modeled; Imperial (UK) volume units are not modeled; `canonicalIngredientId` resolution (actually running the normalizer against contributor-entered text) is deferred to a future recipe-editing/import step; the schema validates that a supplied `canonicalIngredientId` references a real library entry but **not** that it is semantically consistent with that same ingredient's own `food` text or detected form (so `food: "sugar"` with `canonicalIngredientId: "salt"` parses without error) — that consistency check is deferred to the same future step, not a Step 5 concern; and shopping-list aggregation itself (beyond the compatibility predicates) remains Phase 3 ([§13](#13-meal-planning-and-shopping-lists)).

---

## 8. Authentication

🗓️ Planned for Phase 1. The detailed design is finalized and approved at that step.

**Providers:** Google and GitHub OAuth, implemented in the Worker (authorization code flow with PKCE). Minimal scopes. **Email addresses are not requested or stored.**

**Requirements:**

- **CSRF protection.** A high-entropy, single-use `state`, bound to the browser that started the flow and expiring within minutes.
- **Replay protection.** PKCE verifiers; single-use, short-lived (≤60 s) exchange codes bound to a verifier the SPA generated.
- **Account-takeover protection.**
  - Accounts are keyed by provider plus provider user id, **never by email**.
  - Google and GitHub accounts are never merged automatically. Linking requires an already-authenticated session.
  - Return paths are checked against an allowlist (no open redirects).
- **Short-lived sessions.** Short-lived access credentials held in memory, with revocable server-side sessions (token hashes stored in D1, expiry, "sign out everywhere"). Long-lived bearer tokens in `localStorage` are avoided.

**Options to evaluate (all free):**

1. GitHub Pages frontend plus `workers.dev` API, with in-memory access tokens and an `HttpOnly; Secure; SameSite=None; Partitioned` refresh cookie. Browser support for partitioned cookies must be verified, with sign-in again as the fallback.
2. A same-origin alternative that stays free, such as serving the SPA from the Worker's free static assets. This would change the hosting model, so it requires explicit approval because GitHub Pages remains the mandated host.

**Hardening that applies either way:** strict Content Security Policy via `<meta>`, no `dangerouslySetInnerHTML`, and all imported or AI text rendered as plain text.

---

## 9. AI architecture

🗓️ Planned for Phase 2.

### 9.1 Provider and models

- **Anthropic Claude only**, called from the Worker. The API key is a Worker secret and never reaches the browser.
- **Haiku by default**: extraction, classification, substitutions, assistant.
- **Sonnet when necessary**: low-legibility handwriting or photos, repeated validation failure, generation, meal planning.
- Model IDs live in configuration (`MODEL_FAST`, `MODEL_QUALITY`). **Exact model IDs, capabilities and prices are verified during AI integration.**
- **Automatic model fallbacks are disabled.** A refusal is reported, and the user can continue manually.

### 9.2 Request pipeline

```
authenticate → validate input (Zod) → check kill switch and quotas → RESERVE max cost
→ scoped cache lookup → build prompt (fixed instructions + untrusted content as delimited data)
→ Claude structured output → stop-reason checks → Zod + taxonomy validation → grounding check
→ deterministic rules merge → SETTLE actual cost → record usage → respond
```

### 9.3 Structured outputs

All AI responses use structured outputs derived from Zod schemas and are re-validated at runtime. Outputs are rejected if they fail the schema, reference unknown taxonomy codes, or contain ingredients or steps that cannot be found in the source.

### 9.4 Budget and quotas

- **Global budget:** $0.50/day and $10/month to start, editable by administrators in `app_settings`.
- **Atomic reservation.** Before calling Claude, the Worker computes the **maximum possible cost** of the whole operation:
  - every allowed attempt, including retries and Sonnet escalation;
  - each attempt costed at its input-token bound × input price plus `max_tokens` × output price.

  It reserves that amount with a single conditional statement, such as `UPDATE … SET reserved = reserved + ? WHERE spent + reserved + ? <= limit`. The request proceeds only if the reservation succeeded.
- **Settlement.** After completion, actual cost (from reported usage) replaces the reservation and the unused remainder is released. Expired reservations are released by the cron job.
- **Per-user daily quotas** use the same reservation pattern.
- **Other controls:** a kill switch (`AI_ENABLED`), burst rate limits, signed-in users only, and Turnstile on AI endpoints.
- **Anthropic account:** prepaid credits with **auto-reload disabled** act as the hard ceiling.

### 9.5 Caching rules

| Content | Cache scope |
|---|---|
| Drafts, uploads, pasted text, photos, URL imports, assistant and substitution answers, anything personalized | **Per-user only** (user id in the cache key), short expiry, deleted with the account |
| Classification of a **published** recipe's ingredient list | May be global, keyed by ingredient hash and rules version |
| Uploaded images | **Never stored or cached**. Sent to Claude and discarded |

### 9.6 Prompt-injection posture

Imported content is treated as data, never as instructions. The model has no tools during import, output must match a schema, results are grounded against the source, and suspicious embedded instructions are surfaced to the contributor as warnings.

---

## 10. Recipe import and publication

### 10.1 Input methods

| Method | Processing | Uses AI | Phase |
|---|---|---|---|
| Manual typing | Editor with in-browser ingredient parsing | Classification only | 1 |
| Structured HTML/JSON paste | Parsed in the browser (schema.org `Recipe`, RecipeNest JSON) | Only if no structure is found | 1 |
| Website URL | Safe fetch, JSON-LD extraction with `HTMLRewriter`, AI fallback | Fallback only | 1–2 (gated) |
| Pasted text | Claude extraction | Yes | 2 |
| Photos, camera, handwriting, screenshots | Resized and EXIF-stripped in the browser; transcription then grounded extraction | Yes | 2 |
| AI generation | Claude, then re-checked by the rules engine; labelled "AI-generated" | Yes | 5 |
| Video | Free sources only (video description, user-pasted transcript, optional on-device speech-to-text); no scraping of platforms that forbid it | Yes | 🔮 |

### 10.2 Review and publication

```
input → extraction → validation and grounding → normalization (foods, units, timers)
→ rules + AI classification → duplicate check → REVIEW → save draft → PUBLISH
```

- **Provenance.** Every field is labelled: Extracted · AI estimate · Missing · Edited by contributor.
- **No invented content.** Missing values are highlighted, never invented. Items not found in the source must be confirmed or removed.
- **Rights attestation** is required to publish: own work, permission, or rewritten in own words. The alternative is keeping the recipe private.
- **Publishing requires** an active account, a title, at least one ingredient and one step, fresh safety classification, and no pending safety override.
- **Editing after publication** marks safety as stale. The recipe is treated conservatively until it is re-classified.

### 10.3 URL import release gate

Arbitrary URL fetching **stays disabled** (feature flag off) until all of the following are implemented and tested:

- **Request restrictions:** `http`/`https` on ports 80/443 only; IP-literal and encoded-IP hosts rejected.
- **Address checks:** DNS-over-HTTPS resolution with rejection of private, loopback, link-local, CGNAT and reserved ranges (IPv4 and IPv6, including mapped forms).
- **Redirects** followed manually (at most 3), re-validating every hop.
- **Response limits:** timeout, streamed size cap, content-type allowlist, no cookies or credentials, robots.txt respected, no login or paywall bypass.
- **Response shaping:** only extracted recipe fields are returned, never raw responses.
- **A documented and accepted analysis of DNS rebinding.** The runtime's `fetch` resolves hostnames itself, so the IP cannot be pinned.

Until the gate is passed, contributors can use the structured HTML/JSON paste import.

---

## 11. Dietary and allergen safety

### 11.1 Taxonomies (all approved, all preserved)

- **Meal categories:** breakfast, lunch, dinner, snacks, desserts, drinks, appetizers (multiple per recipe).
- **Dietary lifestyles (user level):** omnivore/non-vegetarian, vegetarian, vegan, eggetarian, pescatarian, Jain, flexitarian.
- **Recipe-level compatibility:** vegetarian, vegan, eggetarian, pescatarian, Jain. Omnivore and flexitarian are user preferences that shape filtering and ranking, not recipe classifications.
- **Nutritional preferences:** keto, low-carb, high-protein, low-calorie, low-sodium, low-added-sugar, paleo, Mediterranean. Quantitative tags require reliable nutrition data and documented criteria; otherwise they are "unknown".
- **Religious requirements:** halal, kosher. Statuses are `conflict_detected`, `no_conflict_detected` or `unknown`. **Never "certified".**
- **Major allergens:** milk, eggs, peanuts, tree nuts, wheat, soy, fish, crustacean shellfish, sesame.
- **Additional allergens:** mollusks, mustard, celery, lupin, coconut, corn, legumes, fruits, alliums, spices, plus **custom user-defined allergens** and **subtypes** (for example individual tree nuts, fruits and legumes).
- **Intolerances and sensitivities:** lactose, gluten sensitivity, fructose, histamine, sulfites, FODMAPs, caffeine, salicylates.
- **Other requirements:** celiac disease (separate from allergies and intolerances), gluten-free, dairy-free, lactose-free, egg-free, nut-free, soy-free. Free-from labels are **derived** from hazard statuses, never stored independently.

### 11.2 Statuses and evidence

- **Hazard statuses:** `detected`, `possible`, `not_detected`, `unknown`.
- **Evidence:** every status stores evidence (ingredient references, matched terms, source: rule, AI, contributor or moderator).
- **"Not detected"** is never presented as allergy-safe. Wording is "no milk ingredients detected", never "safe".
- **Warnings** cover hidden ingredients, packaged products and cross-contact.

### 11.3 Classification

- **Deterministic rules come first.** An ingredient lexicon (foods, aliases, packaged-product flags, qualifiers) produces authoritative `detected` results.
- **AI assists.** Claude classifies unmatched or ambiguous ingredients. AI may **raise** a status but never lower a rule result.
- **Merge order:** `detected > possible > unknown > not_detected`.
- **Lowering a hazard status** (by contributor correction) creates a `safety_override_request`. The stricter status remains until a **moderator approves** it.
- **Subtype logic:** excluding a parent excludes all subtypes; excluding a subtype also matches unspecified parent-level flags as "possible".
- **Celiac mode** also excludes `unknown` gluten status and always warns about cross-contact.
- **Re-validation:** classifications record `rules_version`. Lexicon changes trigger re-classification.

### 11.4 Filtering defaults

- When allergen exclusions are enabled, `detected` and `possible` matches are excluded.
- **Unknown** classifications for the excluded hazards are **hidden by default**, with a visible count and an option to show them flagged.

### 11.5 Classification engine (Phase 0 Step 6)

⏳ **Implemented in `shared/rules/` (tests in `shared/rules/__tests__/`), awaiting approval.** This is the deterministic rules layer §11.3 describes — framework-independent, pure functions over an `IngredientGroup[]` (and optionally a `RecipeNutrition`), JSON-serializable, no React/browser/Node/Cloudflare dependency, no external API/LLM/DB call, no mutation of inputs, fully deterministic. The **AI-assisted** half of §11.3 (Claude classifying unmatched/ambiguous ingredients) and the **moderator safety-override workflow** are not implemented here — both require the Worker/D1 layer and Anthropic integration, both still planned. This layer is the rules half the AI step will consume and merge with.

**Ingredient classification metadata** (`shared/rules/ingredientClassificationData.ts`, `ingredientClassificationEntry.ts`). One evidence-based entry per canonical ingredient (78 of 78, checked 1:1 against `shared/reference/ingredientLibraryData.ts` by a coverage test) recording: `originCategory` (plant, meat, poultry, fish, shellfish, eggs, dairy, honey, gelatin, other_animal_derived, or mixed_or_uncertain), `compositionCertainty` (single_ingredient, variable, or composite), optional `knownComponentIds`/`possibleComponentIds` for a composite or variable ingredient (never an invented ingredient list — only what is actually known or plausible), `isRootVegetable`, `isFungus` (added in the verification pass below), `rennetSource` (tri-state; replaced the verification pass's `containsAnimalRennetRisk` boolean), `containsAlcoholRisk`, `hasFinsAndScales`, and `allergenEvidence` (each tagged `direct` or `possible`). A missing entry is read as **unknown**, never safe, everywhere downstream. Notable documented decisions: paneer is acid-set, not rennet-set (`rennetSource` absent — "not applicable," never `confirmed_non_animal`, since there is no rennet process to characterize at all); a new generic "cheese" entry (verification-pass addition, library now 78 entries) records `rennetSource: 'uncertain'`, since a bare, unqualified cheese name is never resolved to a confirmed rennet source either way; onion/garlic/ginger/turmeric are root vegetables but scallion is not (harvested before the bulb forms); soy sauce is `composite` with soy direct, wheat possible (tamari is wheat-free) and an alcohol-risk flag; vegetable oil and peanut butter are `variable` (brand-dependent); baking powder is `variable` with cornstarch as a possible, not universal, filler; coconut milk is plant-derived, never conflated with dairy milk.

**Ingredient identity validation** (`shared/rules/ingredientIdentityResolution.ts`) closes the gap §7b left open: a `canonicalIngredientId` that disagrees with its own `food` text (e.g. `food: "sugar"`, `canonicalIngredientId: "salt"`) must never silently drive a favorable result. `resolveIngredientIdentity(ingredient)` normalizes `food` with Step 5's `normalizeIngredientName` (exact matching and the documented singular/plural retry only — **never fuzzy or substring matching**) and compares it against any declared id, returning one of five statuses: `consistent` (no declared id and an unambiguous food match, or a declared id that agrees with it), `conflict` (declared id disagrees with the normalized food — both become untrusted candidates), `ambiguous` (the food itself resolves to more than one candidate, with or without a declared id, and a declared id is never silently preferred over the others), `unverifiable` (a declared id but unrecognized food text) or `unresolved` (no declared id and unrecognized food text). `isIdentityTrustedForFavorableConclusions()` is `true` only for `consistent` — every downstream engine (dietary, allergen, religious) gates a `compatible`/`not_detected`/`no_conflict_detected` conclusion on this, so a conflicting or ambiguous identity can only ever raise caution, never certify safety. `detectFormInconsistency()` additionally compares the form implied by `food` against the form implied by `preparationNote`, flagging a mismatch only when both sides independently resolve to a form (never guessing when either is undetected). The original `food` text and any declared `canonicalIngredientId` are always preserved — contributor data is never silently rewritten.

**Dietary classification** (`shared/rules/dietaryClassification.ts`). Classifies each of the five recipe-level diets from §11.1 (vegetarian, vegan, eggetarian, pescatarian, Jain) independently, merging per-ingredient outcomes with `not_compatible > unknown > compatible` so a single known-incompatible ingredient (e.g. chicken) stays `not_compatible` no matter how many other ingredients are unresolved, and a recipe with only unresolved ingredients reports `unknown` rather than a false `compatible`. The vegetarian rule follows the South Asian convention (documented, not assumed universal) that vegetarian excludes eggs — eggetarian is the separate taxonomy id for "vegetarian plus eggs." Jain rules exclude root vegetables, honey **and fungi/mushrooms** (the last added in the verification pass below) in addition to the vegetarian/vegan exclusions; this is a **documented, supported profile**, not a universal-compliance claim, since Jain practice varies by community and individual. `isRecipeNonVegetarian(tags)` derives a non-vegetarian signal from the vegetarian tag and returns `undefined` (never `true`) when that tag itself is `unknown` — an unresolved recipe is never interpreted as non-vegetarian. **Rennet sourcing** (verification-pass addition): a curd-set dairy entry's tri-state `rennetSource` is now consulted for every diet that allows dairy at all (vegetarian, eggetarian, pescatarian, Jain) — `confirmed_animal` excludes it, `uncertain` (the default for an unqualified name, never inferred) reports `unknown`, and `confirmed_non_animal` resolves the uncertainty favorably. Vegan is unaffected, since it already excludes all dairy regardless of rennet.

**Allergen classification** (`shared/rules/allergenClassification.ts`). All 9 major US allergens and all additional allergens from §11.1 always receive an evaluated `AllergenClassificationEntry`; a subtype (e.g. `almond` under `tree_nuts`) only receives an entry when it has its own accumulated evidence — never synthesized merely because its parent is present, and an untrusted identity can still only produce `possible`, never `detected`. A fully unresolved ingredient anywhere in the recipe forces every always-classified allergen to at least `unknown` (never leaves an unrelated allergen at a stale `not_detected`); an **empty/incomplete recipe draft** (verification-pass correction) gets the same treatment, for the opposite reason — there is nothing to evaluate yet, which must never be read as "evaluated, nothing found." Direct vs. cross-contact evidence are represented independently: oats carry a documented `crossContactRisk` on the `wheat` entry without the `wheat` status itself moving off `not_detected`, matching the real-world distinction (oats contain no wheat, but are commonly processed on shared equipment). `celiacStatus`/`celiacEvidence` mirror the wheat allergen status (the bare ALLERGEN signal, read independently via `getWheatAllergyStatus`) and are bumped to at least `possible` by the same oats cross-contact signal, per §11.3's celiac-mode requirement. **Documented limitation, strengthened in the verification pass:** barley, rye and malt also trigger celiac disease but are not modeled in the seed ingredient library at all — this is never a silent gap, because free text naming any of them has no matching canonical ingredient and is therefore `unresolved`, which forces `celiacStatus` to at least `unknown` via the same unresolved-ingredient mechanism, never a false `not_detected` merely because wheat itself is absent. An optional ingredient is evaluated exactly like a required one — never treated as absent — and a suggested substitution (there is no schema field recording one as *applied*) is never treated as having replaced the original ingredient.

**Free-from restrictions** (`shared/rules/intoleranceClassification.ts`) implement §11.1's "derived, never independently stored" rule literally: all six `shared/taxonomy/ingredientRestriction.ts` ids are computed FROM the already-computed allergen classification. `gluten_free` reads `celiacStatus` (broader than bare wheat, since it folds in oats cross-contact). **Verification-pass correction:** `dairy_free` and `lactose_free` previously read the identical `milk` allergen signal one-to-one, over-approximating lactose intolerance from milk-allergy evidence — milk-allergen presence does not, by itself, establish lactose presence or quantity (a genuinely lactose-free product still contains milk protein, and this engine has no per-ingredient lactose-*content* data to distinguish, say, aged cheese from fresh milk). `lactose_free` is now computed independently: `compatible` only when no milk-allergen evidence exists at all; `unknown` — never `not_compatible`, which would invent an unsupported lactose judgment — whenever a milk-origin ingredient is present (`detected`, `possible`, or itself `unknown`). `dairy_free` and `lactose_free` are consequently never interchangeable results, and the underlying milk-allergen status itself (`getMilkAllergyStatus`) is completely unaffected by this correction. `nut_free` combines peanuts (botanically a legume) and tree nuts, matching common colloquial usage. `getWheatAllergyStatus`/`getMilkAllergyStatus` expose the bare allergen signal separately, for any caller that needs the allergy/intolerance distinction rather than the combined free-from label. The six taxonomy intolerances with no ingredient-level model at all (fructose, histamine, sulfite, FODMAP, caffeine, salicylate) always return an explicit "not evaluated" result via `getUnmodeledIntoleranceResult()`, never a guess. No individual tolerance threshold (trace vs. full serving) is ever inferred. **No free-from label is ever a medical safety guarantee** — `compatible` means only "no disqualifying ingredient-level evidence was found," never "verified safe for a diagnosed allergy, celiac disease or intolerance" (also now stated directly on `RecipeFreeFromTagSchema`, shared/schemas/dietaryClassification.ts).

**Religious compatibility** (`shared/rules/religiousClassification.ts`). Halal/kosher indicators map onto the *existing* 3-value `ReligiousStatusSchema` (`conflict_detected`/`unknown`/`no_conflict_detected`) with **no schema change** — `no_conflict_detected` means only "no conflict found from ingredient identity alone," never a certification, exactly as §11.1 requires. Rules, derived from ingredient classification metadata rather than hardcoded per ingredient id: meat/poultry/gelatin origin → `unknown` for both (slaughter/sourcing cannot be confirmed from identity); shellfish/mollusk evidence → kosher `conflict_detected` (unconditional), halal `unknown` (school-dependent); fish origin → halal `no_conflict_detected`, kosher `no_conflict_detected` only with a confirmed `hasFinsAndScales` flag, else `unknown`; honey → `no_conflict_detected` for both (a documented exception despite its animal/insect origin); `containsAlcoholRisk` → halal `unknown` (opinion varies), kosher `no_conflict_detected` (kosher's alcohol concern is specific to wine/grape products, not ethanol content alone). As with the other engines, an untrusted identity can only raise a status toward `unknown`, never lower it to `no_conflict_detected`.

**Nutritional preferences** (`shared/rules/nutritionalClassification.ts`) are **deliberately deferred**, not implemented as "unknown by omission" but as an explicit, documented decision: every one of the 8 §11.1 preference tags always returns `unknown` with a note explaining why, even when rich `RecipeNutrition` data is supplied — because no numeric threshold for any tag (e.g. a net-carb cutoff for "low-carb") has been approved yet (§21 open question #2), and no nutrition data source (ingredient-based calculation, USDA FoodData Central, or any other API) is wired up. This step introduces none of those; a future, separately approved step can implement real per-tag logic against the existing `RecipeNutritionSchema` without any schema change.

**Classification versioning and staleness** (`shared/rules/classificationVersion.ts`) implements the "classifications record `rules_version`; lexicon changes trigger re-classification" requirement from §11.3. `CLASSIFICATION_RULES_VERSION` is bumped whenever a rules change could alter an existing result — bumped **1 → 2 in the verification pass**, since the rennet, Jain-fungus, lactose_free and empty-recipe corrections below can all change a result for previously classified content. `computeIngredientFingerprint`/`buildClassificationInputFingerprint` build a deterministic, order-sensitive fingerprint from exactly the ingredient fields a classification can depend on — id, food text, canonical id, unit, preparation note, optionality — deliberately excluding quantity amounts, instructions and times, which cannot change any hazard/dietary conclusion. `isClassificationStale(stored, current)` is `true` when either the rules version or the fingerprint has changed since a result was stored.

**Fingerprint limitations, documented explicitly after a verification-pass finding.** The fingerprint is still not a cryptographic hash — adversarial collision-resistance is not a design goal — but it is now built with `JSON.stringify` rather than a manually delimiter-joined string. The delimiter-joined version had a genuine, concrete collision risk: a contributor's free-text `food`/`preparationNote` is unconstrained and can contain any character, including whatever delimiter the implementation used internally, so two actually-different ingredient structures (e.g. one ingredient with `food: "a:b"` vs. two different fields that happened to join into the identical string) could produce the identical fingerprint — a stale classification could then be silently (and wrongly) treated as still current. `JSON.stringify` escapes embedded characters per field, closing this gap; see the regression tests in `shared/rules/__tests__/classificationVersion.test.ts`. Separately, and by design rather than oversight: this fingerprint covers **only the recipe's ingredient data**, never the classification **result** itself. Contributor- or moderator-sourced evidence (`celiacEvidence`, a tag's `evidence` array) lives on the stored output, not on the input this fingerprint describes, so a change to that evidence is never something `isClassificationStale` detects — intentionally, since adding or editing human evidence makes a stored classification *more* authoritative, not stale. A future persistence layer that needs to know whether stored evidence itself has been reviewed recently needs its own separate marker (e.g. an `evidenceUpdatedAt` timestamp); that is not implemented here.

**Provenance and human-evidence preservation** (`shared/rules/classifyRecipe.ts`). The top-level `classifyRecipe()` orchestrator runs every classifier above and assembles the two existing recipe-level shapes (`RecipeDietaryClassification`, `RecipeAllergenClassification`) plus a fingerprint. When given a recipe's previously stored allergen classification, `mergeWithExistingAllergenClassification()` implements §11.3's "lowering a hazard status creates a safety-override request; the stricter status remains until a moderator approves it" requirement **at this layer's boundary**: a stored status is "protected" only when its existing evidence includes a `contributor` or `moderator` source, in which case the merged result is the **stricter** of the existing and freshly recomputed status, with both evidence arrays kept, never one discarded. This merge is symmetric and was explicitly verified in both directions: a freshly recomputed stricter status is never silently lost against stale favorable human evidence, AND contradictory human evidence that would try to LOWER a status cannot silently erase a hazard the recipe's own ingredients still support (verification-pass regression test in `shared/rules/__tests__/classifyRecipe.test.ts`). A purely `rule`- or `ai`-sourced existing status has nothing to protect and is simply replaced by the fresh recompute. This function does **not** implement the full safety-override-request workflow itself (that needs persistence and a moderator approval UI, both out of scope here) — it only guarantees this shared layer never performs that downgrade silently on its own.

**Schema changes (both backward-compatible, additive, no version bump).** `shared/schemas/dietaryClassification.ts`: a new `DietaryEvidenceSchema`, and optional `evidence` (defaulting to `[]`), `classifiedAt` and `classificationVersion` fields added to `RecipeDietTagSchema`, `RecipeFreeFromTagSchema` and `RecipeReligiousTagSchema` (deliberately not `RecipeNutritionalTagSchema`, since nutritional evaluation is fully deferred). `shared/schemas/allergenClassification.ts`: a new `celiacEvidence` array (defaulting to `[]`) on `RecipeAllergenClassificationSchema`, alongside the existing `celiacStatus`. Every Step 4/5-shaped document with these fields absent remains valid, with the new fields defaulting to `[]`.

**Testing.** 108 new Vitest tests landed with the initial implementation (482 total across 39 files), followed by a narrowly scoped verification pass that added 41 more regression tests (**523 total across 39 files**) for the corrections below. The initial batch covers: all five recipe-level diets across plant-only, root-vegetable/Jain, egg/eggetarian, shrimp/pescatarian, chicken, dairy and honey examples; a known-incompatible ingredient persisting alongside an unresolved one; every major and additional allergen category; the tree-nut/almond parent-child relationship (and that it is never inferred in reverse); direct vs. cross-contact evidence (oats/wheat); unknown/ambiguous ingredients; the exact `food: "sugar"`/`canonicalIngredientId: "salt"` conflicting-identity example from this step's own design brief; ingredient form inconsistencies; composite/uncertain ingredients (soy sauce, baking powder, vegetable oil, peanut butter, puff pastry); optional ingredients; empty/incomplete recipe drafts; a recipe with both a known hazard and an unknown ingredient together; milk allergy vs. lactose intolerance and wheat allergy vs. gluten-related restriction as explicit, separately asserted distinctions; halal/kosher uncertainty scenarios (meat, shrimp, pomfret, honey, vanilla extract, soy sauce); missing and present-but-unusable nutritional data; determinism and non-mutation on every engine; evidence preservation across a merge with existing contributor/moderator-sourced evidence; classification-versioning/staleness detection; and backward schema compatibility for every new optional field. The verification-pass batch adds: confirmed-animal/uncertain/confirmed-non-animal rennet sourcing (both end-to-end via a new generic "cheese" entry, and at the entry level via synthetic fixtures for states the seed library does not yet contain); Jain fungus exclusion (entry-level, since the seed library has no mushroom entry); the `food: "peanuts"`/`canonicalIngredientId: "salt"`, `food: "milk"`/`canonicalIngredientId: "sugar"` and `food: "chicken"`/`canonicalIngredientId: "chickpeas"` identity-conflict examples at both the dietary and allergen layers; barley/rye/malt as unresolved free text forcing celiac to `unknown`; a composite ingredient's `possible`-only gluten evidence (soy sauce) producing `celiacStatus: 'possible'`; milk-allergy-vs-lactose-intolerance as dairy_free-vs-lactose_free divergence; contradictory human evidence failing to erase a freshly-recomputed hazard; a contributor-protected celiac status propagating end-to-end into the derived `gluten_free` free-from tag; empty-recipe-draft correctness for the allergen, dietary and religious engines; the fingerprint-collision regression; and the rules-version bump itself being detected as staleness. Run with `npm test`; see §19.

**Known limitations / decisions deferred, documented here rather than silently resolved:** barley, rye and malt are not modeled in the seed ingredient library, so celiac evaluation relies on the unresolved-ingredient mechanism (forcing `unknown`) rather than direct per-ingredient evidence for those three grains; the Jain profile supported here (now including fungi) is one documented interpretation, not a universal-compliance claim (§21 open question #1 remains partially open — animal rennet is now addressed, but whether Jain practice should vary further by community is not); rennet sourcing is only modeled for the one generic "cheese" entry added in the verification pass — a future, more specific named-cheese entry would need its own confirmed `rennetSource`; halal/kosher statuses are ingredient-identity-only and never a certification, with no evaluation of slaughter method, shared equipment, or certification marks; nutritional-preference evaluation is fully deferred pending approved thresholds and a nutrition data source; "substitution" has no schema representation, so a suggested substitution can only ever be documented as not applied, not tested as a distinct code path; the classification-input fingerprint deliberately does not and cannot detect a change to stored human evidence itself (see "Fingerprint limitations" above) — a future persistence layer needs its own separate marker for that; and no persistence, moderation workflow or authorization is implemented — `classifyRecipe()` is a pure function a future recipe-editing/import/moderation step will call, not a replacement for that step.

---

## 12. Search, filtering and catalog freshness

### 12.1 Catalog snapshot

The Worker serves a compact JSON snapshot of all published recipe cards from KV. It includes metadata, canonical food ids and safety arrays. Filtering runs **in the browser**, using the same `shared/catalog` code that tests verify: name, include/exclude ingredients, category, cuisine, tags, tools, diets, nutrition, allergens, intolerances, custom exclusions, celiac mode, time, difficulty, rating and pantry match.

Browsing, searching and filtering make **no LLM requests** and almost no D1 reads.

### 12.2 Privacy

Allergen, intolerance, condition and religious filters are **never** placed in URLs, public cookbooks, profiles or logs. Only neutral filters (text, category, cuisine, time) may appear in the URL.

### 12.3 Catalog freshness and safety

Stale snapshots must never present outdated allergen information as current:

1. Every card carries `safetyVersion` and `classifiedAt`. The snapshot carries `generatedAt`.
2. A small KV **change marker** lists recipes whose safety changed after the snapshot was built. The client treats those recipes' safety as `unknown`, so they are hidden by exclusion filters, until a fresh snapshot arrives.
3. Any safety-relevant change triggers a debounced snapshot rebuild.
4. **Opening a recipe always fetches authoritative safety data from D1.** If it differs from the card, the detail page shows the authoritative data and refreshes the catalog entry.
5. Recipes with stale classification (edited but not yet re-classified) are shown as "being re-checked" and treated as `unknown`.

### 12.4 Scale path

Client-side filtering suits a few thousand recipes. Beyond that, the snapshot is split into shards, and later search moves to D1 FTS5 server queries.

---

## 13. Meal planning and shopping lists

🗓️ Planned for Phase 3.

- **Planner:**
  - Entries have a date, slot (breakfast/lunch/dinner/snack), a fractional position for drag-and-drop, per-entry servings, and kinds `recipe`, `note`, `leftover` and `restaurant`.
  - Drag-and-drop has keyboard and "Move to…" alternatives.
- **Random suggestions and planner rules** run in the browser against the catalog. They always respect the user's exclusions and avoid recent repeats. AI meal planning chooses only from server-supplied candidate recipes.
- **Shopping lists:**
  - **Scaling:** ingredients are scaled by entry servings, grouped by canonical food and unit dimension, converted to base units, summed, then shown in the user's unit system.
  - **No guessed conversions:** incompatible units stay as separate lines, and densities are never guessed.
  - **Grouping:** items are grouped by supermarket label. Pantry staples can be skipped.
  - **Traceability:** each item records its sources, so removing a recipe subtracts exactly its share.
  - **Lists:** multiple lists per user; guests get a local-only list.
- **Sync** uses optimistic updates with version checks, and batched check/uncheck requests.

---

## 14. Images and attribution

- **Recipe photos** are licensed representative images from **Openverse**, limited to licences permitting the intended use. Images are hotlinked; RecipeNest stores only the URL and attribution: creator, licence, licence URL and source page.
- **Attribution** is shown on cards, recipe pages and a credits page.
- **Broken image links** fall back to category placeholder artwork.
- **Uploaded photos for AI import** are resized and EXIF-stripped in the browser, sent to Claude, and **never stored**.
- **No R2 and no image storage.** Contributor-owned photo uploads are 🔮 and would require a new, approved free solution.

---

## 15. Security and privacy

| Requirement | Approach |
|---|---|
| Authorization and ownership | Enforced in every Worker endpoint; user-scoped repository layer; owner checks inside `UPDATE`/`DELETE` statements; endpoint authorization test matrix |
| Private drafts and personal records | Never returned to other users; never included in the public catalog or global caches |
| SQL injection | Prepared statements with bound parameters only; SQL confined to `worker/src/db/` |
| Migrations | Version-controlled SQLite migrations, applied with Wrangler |
| SSRF and DNS rebinding | URL import release gate ([§10.3](#103-url-import-release-gate)) |
| Malicious uploads | Client-side re-encoding, size limits, magic-byte checks; uploads never stored or served back |
| Prompt injection | Content treated as data; no tools during import; schema-constrained output; grounding checks |
| Copyright and attribution | Rights attestation, source attribution, licensed images, no copying of source images, AI-generated content labelled |
| Sensitive preferences | Never in public URLs, profiles, logs or public cookbooks |
| Credentials | Anthropic and OAuth secrets stored only as Worker secrets; nothing secret in the repository or frontend |
| Email privacy | Emails are not collected or stored |
| Moderation and abuse | Report queue (no automatic hiding by report count), suspension, moderator audit log, Turnstile, per-user limits, new-account limits |
| XSS | No raw HTML rendering; strict CSP; imported and AI text shown as plain text |
| Account deletion | Personal data deleted; contributor chooses to retain (anonymized as "Former contributor") or delete published recipes |

---

## 16. Cost constraints and free-tier limits

**Anthropic is the only paid service.** No paid hosting, database, domain, authentication, image storage or search. No paid Cloudflare services, no R2 and no automatic upgrades.

| Service | Plan | Notes |
|---|---|---|
| GitHub Pages and Actions | Free | Frontend hosting and deployment |
| Cloudflare Workers, D1, KV | Free | Limits in [§5.1](#51-free-plan-constraints-and-design-responses); degradation in [§5.2](#52-graceful-degradation) |
| Cloudflare Turnstile | Free | Abuse protection |
| Google and GitHub OAuth | Free | Authentication |
| Openverse | Free | Licensed images |
| USDA FoodData Central | Free | Nutrition reference data (Phase 5) |
| **Anthropic Claude** | **Paid (prepaid credits, auto-reload off)** | $0.50/day and $10/month application budget to start |

---

## 17. Backups and operations

- **Before public launch:** encrypted database backups (for example `wrangler d1 export` followed by public-key encryption). Backup files must never be stored unencrypted, especially anywhere public such as workflow artifacts of a public repository.
- **D1 Time Travel** provides short-term point-in-time recovery on the free plan.
- **Restoration** follows a documented, tested runbook (`docs/runbooks/backup-restore.md`).
- **Worker deployment** is manual (`wrangler deploy`) initially, with separate staging and production environments.
- **Monitoring:** AI spend from the usage ledger, database size, and the Cloudflare dashboard for request and row usage.

---

## 18. Design system

✅ Implemented in `src/styles/tokens.css`, `src/styles/base.css` and `src/styles/ui.css` (buttons, icon buttons, status badges).

- **Aesthetic:** Cozy Kitchen (warm cream recipe cards, rustic accents) combined with Midnight Kitchen (deep forest-green surfaces, antique gold details).
- **Palette:** Midnight Forest `#19251F`, Deep Olive `#344536`, Soft Sage `#A8B99C`, Warm Cream `#F8F4E9`, Antique Gold `#C5A46D`, Terracotta `#B97859`.
- **Accessible variants:** `gold-dark` `#7E6029` (≈5.3:1 on cream), `terracotta-dark` `#8E4F33` (≈5.8:1 on cream), `terracotta-light` `#CC8B6C` (≈5.6:1 on forest), `sage-dark` `#4F6146` (≈6.1:1 on cream). Base gold and terracotta are not used for text on cream.
- **Semantic tokens** for dark surfaces (page) and light surfaces (`.surface-light` cream cards).
- **Typography:** system serif headings and system sans-serif body; fluid type scale; web fonts are not installed yet.
- **Tokens** for spacing (4px base), radii, shadows, motion durations and easing, containers and gutters. Breakpoints are documented as 40/48/64/80rem, plus a 60rem navigation breakpoint (desktop header vs mobile bottom bar). Layout tokens include header and mobile-nav heights, a 2.75rem touch target and the bottom safe-area inset.
- **Accessibility:** visible `:focus-visible` rings on every surface (gold on dark, forest on cream, `Highlight` in forced-colours mode); `prefers-reduced-motion` support; information never conveyed by colour alone.

---

## 19. Testing strategy

✅ Introduced in Phase 0 step 4 for shared schemas and taxonomies, extended in step 5 for ingredient/measurement management and in step 6 for the classification engine, including its verification pass (523 Vitest tests across 39 files, see [§7a](#7a-shared-domain-layer-phase-0-step-4)/[§7b](#7b-ingredient-and-measurement-management-phase-0-step-5)/[§11.5](#115-classification-engine-phase-0-step-6)). Remaining rows below are still 🗓️ planned.

| Layer | Tooling | Focus |
|---|---|---|
| Shared logic | Vitest | ✅ Schemas, taxonomies, publication readiness, serialization (§7a); ingredient library/normalization/compatibility, measurement units/normalization/conversion, quantity parsing/formatting, serving-size scaling (§7b); ingredient classification data, identity resolution, dietary/allergen/religious/free-from/nutritional classification, versioning/staleness, evidence-preserving merge (§11.5). 🗓️ List merging, filter engine, export mapping, SSRF validators |
| Worker | Vitest with Cloudflare's Workers test pool (local D1 and KV) | Migrations, authorization matrix, IDOR attempts, quotas and atomic budget reservations, publication rules, catalog freshness |
| AI | Injected fake client (no paid calls in CI) | Validation failures, refusals, grounding, prompt-injection fixtures |
| AI evaluation | Manual, budget-approved runs | Extraction recall, zero invented content, allergen recall |
| UI | Vitest, React Testing Library, MSW | Safety wording, provenance badges, filters, timers, keyboard interactions |
| End-to-end | Playwright with axe | Guest flows, deep links under `/recipe-nest/#/…`, contribution flow, accessibility |

---

## 20. Roadmap

Each step is a small, independently testable change, approved before the next begins.

### Phase 0: Frontend foundation

| Step | Description | Status |
|---|---|---|
| 1 | Remove starter template; RecipeNest metadata and favicon; reorganize placeholders; README and architecture docs | ✅ |
| 2 | Design tokens, base styles, branded landing screen | ✅ |
| 3 | HashRouter, layout shell, responsive navigation | ✅ |
| 4 | `shared/` taxonomy and Zod schemas; Vitest | ✅ |
| 5 | Canonical ingredient library and normalization; measurement units, conversion, quantity parsing, serving-size scaling | ✅ |
| 6 | Rules engine (hazards, diets, religious, free-from) | ⏳ Implemented, awaiting approval |
| 7 | Mock catalog, filter engine, browse page, local preferences | 🗓️ |
| 8 | Recipe detail with scaling, unit toggle, safety panel, attribution | 🗓️ |
| 9 | Cooking mode and step timers | 🗓️ |

### Phase 1: Backend MVP (local first)

| Steps | Description |
|---|---|
| 10–12 | Worker skeleton, D1 migrations and repositories, public catalog and recipe API |
| 13–14 | OAuth (Google, GitHub) and sessions; preferences and favorites sync |
| 15–16 | Editor, drafts, publication, server-side classification; HTML/JSON import |
| 17 | URL import (JSON-LD), released only after the gate in [§10.3](#103-url-import-release-gate) |
| 18–19 | Openverse image search and attribution; reports, moderation, minimal admin, Turnstile |
| 20 | First cloud deployment (requires explicit approval) |

### Phase 2: AI import

Claude wrapper with atomic budget reservations and quotas → pasted-text extraction and review screen → photo, camera, handwriting and screenshot extraction → AI classification merge → URL AI fallback.

### Phase 3: Kitchen

Shopping lists (CRUD, add from recipes with merging, labels, sync, guest local list) → meal planner (week view, drag-and-drop, notes, servings, random suggestions) → list generation from plans.

### Phase 4: Community and organization

Reviews and ratings → recently added, trending, recipe of the day → cookbooks and collections → tags and tools pages → duplicate detection → export → **encrypted backups (required before public launch)**.

### Phase 5: Intelligence and administration

Pantry and "cook with what I have" → substitutions → cooking assistant → AI generation → USDA nutrition and quantitative tags → recommendations → planner rules and AI meal planning → reference-data admin and bulk management.

### Future (🔮)

PWA and offline use · iCal export · video import · contributor photo uploads (free solution required) · households and shared lists · internationalization · passkeys · importers from other recipe apps.

---

## 21. Open questions

These were raised during planning and still need explicit decisions before the related steps:

1. **Diet definitions:** the Phase 0 Step 6 classification engine ([§11.5](#115-classification-engine-phase-0-step-6)), including its verification pass, decided these conservatively, pending approval alongside the rest of that step: Jain excludes root vegetables, honey and fungi/mushrooms; vegan excludes honey; confirmed animal-derived rennet makes a curd-set cheese incompatible with vegetarian, eggetarian, pescatarian and Jain (uncertain sourcing is `unknown`, never a favorable default; vegan is unaffected, since it already excludes all dairy). Still genuinely open: should the Jain profile vary further by community (as real practice does), and should rennet sourcing be modeled for more specific named cheeses than the one generic "cheese" entry added in the verification pass?
2. **Nutrition criteria:** exact thresholds and sources for quantitative tags (documented in `docs/classification-criteria.md`).
3. **Session design:** which option in [§8](#8-authentication) is adopted.
4. **Contributor content licence:** the licence contributors grant for published recipes.
5. **Project licence:** the repository licence.
