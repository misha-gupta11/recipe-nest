# RecipeNest

**A shared cookbook. A personalized kitchen.**

RecipeNest is a community-driven, AI-assisted recipe platform. Home cooks contribute recipes to one **public** library that anyone can browse, search, filter and cook from without an account. Signed-in cooks get a **private** personal layer on top: dietary preferences, allergen exclusions, favorites, a pantry, meal plans and shopping lists.

Live site: <https://misha-gupta11.github.io/recipe-nest/>

> **Status: early development.** The live site has the branded landing screen, the application shell and responsive navigation. Every section is reachable, but recipe browsing, accounts, contributions, AI features and kitchen tools are **planned, not available yet**: their pages say "Coming soon" and describe what is planned. See [Implemented vs planned](#implemented-vs-planned).

---

## Implemented vs planned

| Area | Status |
|---|---|
| GitHub Pages deployment (GitHub Actions, Vite base path `/recipe-nest/`) | ✅ Implemented |
| Design system: tokens, base styles, accessible contrast variants, focus styles, reduced motion | ✅ Implemented |
| Branded landing screen (responsive) | ✅ Implemented |
| Architecture and roadmap documentation | ✅ Implemented |
| Routing (HashRouter), app shell, responsive navigation, coming-soon pages | ✅ Implemented |
| Shared domain layer: recipe/preference Zod schemas, dietary/allergen/cuisine taxonomies, Vitest foundation (`shared/`) | ✅ Implemented |
| Recipe library: browse, search, filter, recipe detail, scaling, cooking mode and timers | 🗓️ Planned (Phase 0–1) |
| Dietary, allergen, intolerance, celiac and religious classification *engine* (taxonomy and schemas are implemented; the rules/AI engine that assigns statuses is not) | 🗓️ Planned (Phase 0–2) |
| Backend API (Cloudflare Workers + D1 + KV) | 🗓️ Planned (Phase 1) |
| Google and GitHub sign-in | 🗓️ Planned (Phase 1) |
| Recipe contribution, review and publication | 🗓️ Planned (Phase 1) |
| AI recipe import (text, photos, handwriting, screenshots, URLs) with Claude | 🗓️ Planned (Phase 2) |
| Shopping lists and weekly meal planner | 🗓️ Planned (Phase 3) |
| Ratings, reviews, cookbooks, trending, duplicate detection | 🗓️ Planned (Phase 4) |
| Pantry, substitutions, cooking assistant, nutrition, recommendations | 🗓️ Planned (Phase 5) |

The full plan is in **[docs/architecture.md](docs/architecture.md)**.

---

## Product inspiration

RecipeNest uses [Mealie](https://mealie.io/) as its **functional reference**: recipe management, organizers, cookbooks, meal planning, shopping lists, ingredient (food/unit/label) management and administration. RecipeNest is an independent project. It does **not** copy Mealie's source code, branding, interface or seed data, and it respects Mealie's AGPL-3.0 license.

What makes RecipeNest different:

- **Public community library** instead of a private household cookbook.
- **Personalized safety layer**: dietary lifestyles, allergens (major, additional and custom), intolerances, celiac filtering and religious compatibility, with "unknown" and "unverified" statuses.
- **AI-assisted contribution**: every AI extraction is reviewed by the contributor before publication, and missing ingredients or steps are never invented.

---

## Technology stack

| Layer | Technology | Status |
|---|---|---|
| Frontend | React 19, TypeScript, Vite, plain CSS with design tokens | ✅ In use |
| Routing | React Router (`HashRouter`) | ✅ In use |
| Hosting | GitHub Pages via GitHub Actions | ✅ In use |
| Linting | oxlint | ✅ In use |
| Shared domain layer | Zod (schemas), Vitest (tests) — `shared/` | ✅ In use |
| API | Cloudflare Workers (free plan) | 🗓️ Planned |
| Database | SQLite locally, Cloudflare D1 in production (free plan) | 🗓️ Planned |
| Cache | Cloudflare Workers KV (free plan) | 🗓️ Planned |
| Authentication | Google and GitHub OAuth, implemented in the Worker | 🗓️ Planned |
| AI | Anthropic Claude (Haiku by default, Sonnet when necessary) | 🗓️ Planned |
| Photos | Licensed representative images from Openverse, with attribution | 🗓️ Planned |

### Cost constraints (mandatory)

- **Anthropic is the only paid service.** Everything else uses free tiers or open-source software.
- No paid hosting, database, domain, authentication, image storage or search.
- No Supabase, PostgreSQL, Gemini or OpenAI APIs. No Cloudflare R2 or other paid Cloudflare services.
- No automatic upgrades or automatic credit reloads.
- Initial AI budget: **$0.50/day and $10/month**, configurable by an administrator.
- Browsing, searching and filtering never require an AI request.

---

## Getting started

### Requirements

- Node.js 24 (the version used by the deployment workflow; newer versions also work)
- npm

### Install and run

```bash
npm install
npm run dev
```

Then open <http://localhost:5173/recipe-nest/>. The trailing `/recipe-nest/` matters because the app is configured with that base path for GitHub Pages.

The app uses hash-based URLs so that deep links work on GitHub Pages, for example <http://localhost:5173/recipe-nest/#/recipes> or <http://localhost:5173/recipe-nest/#/kitchen/planner>.

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the Vite dev server with hot reload |
| `npm run build` | Type-check (`tsc -b`) and build the production site into `dist/` |
| `npm run preview` | Serve the production build locally at <http://localhost:4173/recipe-nest/> |
| `npm run lint` | Run oxlint |
| `npm test` | Run the Vitest suite once (`shared/**/*.test.ts`) |
| `npm run test:watch` | Run Vitest in watch mode |

### Deployment

Every push to `main` builds and deploys the site to GitHub Pages through [.github/workflows/deploy.yml](.github/workflows/deploy.yml). The planned Cloudflare Worker will be deployed manually at first and will never affect the Pages deployment or stored data.

---

## Project structure

```
recipe-nest/
├─ .github/workflows/deploy.yml   GitHub Pages deployment
├─ docs/architecture.md           Architecture, decisions and roadmap
├─ public/favicon.svg             RecipeNest mark
├─ index.html                     HTML entry (title, description, theme colour)
├─ vitest.config.ts               Vitest config (runs shared/**/*.test.ts)
├─ shared/                        Framework-independent domain layer (no React/browser/Node/Cloudflare/Anthropic deps)
│  ├─ constants/                  Schema version constants
│  ├─ types/                      Plain TS types (e.g. TaxonomyEntry) not derived from Zod
│  ├─ taxonomy/                   Meal categories, cuisines, dietary/allergen/intolerance taxonomies, cooking methods, equipment
│  ├─ schemas/                    Zod schemas: recipe (draft + published), ingredients, instructions, nutrition,
│  │                              allergen/dietary classification, images, source, private user preferences
│  ├─ fixtures/                   Synthetic test fixtures shared across test files
│  └─ */__tests__/                Vitest tests, colocated per module
└─ src/
   ├─ main.tsx                    React entry; loads global styles
   ├─ App.tsx                     Root component (renders the router)
   ├─ app/                        Router, route paths, focus/scroll/title helpers, pages
   ├─ styles/
   │  ├─ tokens.css               Design tokens (colours, type, spacing, radii, shadows, motion, layout)
   │  ├─ base.css                 Reset, element defaults, focus styles, reduced motion, utilities
   │  └─ ui.css                   Buttons, icon buttons, status badges
   ├─ components/
   │  ├─ brand/BrandMark.tsx
   │  ├─ icons/                   Inline SVG icons
   │  ├─ layout/                  App shell: header, My Kitchen menu, mobile bottom bar, footer
   │  └─ page/                    Page header and the reusable coming-soon page
   └─ features/landing/           Landing screen and its illustration
```

`shared/` is not yet imported by `src/` — the React frontend starts consuming it from Phase 0 Step 7 (mock catalog, filter engine, browse page) onward. The planned remainder of the full structure (`shared/reference/`, `shared/units/`, `shared/rules/`, `shared/catalog/`, `shared/shopping/`, `shared/export/`, `worker/`, feature folders, `e2e/`) is described in [docs/architecture.md](docs/architecture.md#6-folder-structure).

---

## Shared domain layer

`shared/` holds the framework-independent recipe and taxonomy model, detailed in [docs/architecture.md §7a](docs/architecture.md#7a-shared-domain-layer-phase-0-step-4). Highlights:

- **Two recipe schemas**, not one: `RecipeDraftSchema` (lenient — most content fields optional, for in-progress work) and `RecipeSchema` (requires a title, slug, at least one non-empty ingredient group, at least one non-empty instruction group, and a source with a rights attestation). `evaluateStructuralPublicationReadiness()` checks a draft's structural completeness only — it is **not** authorization to publish (see docs/architecture.md §10.2 for the account/moderation/safety checks a real publish decision also needs).
- **Explicit schema versioning**: every recipe and user-preferences document carries a `schemaVersion` literal (`shared/constants/schemaVersion.ts`), so a future shape change can be migrated instead of misread.
- **Nothing is invented**: missing quantities, ingredients, instructions, nutrition and classifications stay absent (`undefined`) rather than defaulted to `0`, `""` or a guessed value. Quantities support exact, fractional, ranged, "to taste," "as needed" and fully unspecified amounts.
- **Private preferences are a separate schema** (`UserPreferencesSchema`) with its own field names; `RecipeSchema` is a strict Zod object, so parsing a recipe-shaped value with preference fields merged in throws instead of silently leaking them.
- **Taxonomies** cover meal categories, an extensible international cuisine list (with regional subcategories), dietary lifestyles vs. recipe-level diet compatibility, nutritional preference tags, ingredient restrictions, halal/kosher compatibility, the nine major US allergens plus additional allergens and subtypes (with a `custom:` escape hatch), intolerances (celiac disease kept separate, per architecture §11.1), cooking methods and equipment.
- **No classification engine, normalization or unit conversion yet** — this step defines the data shapes only.

Run `npm test` (or `npm run test:watch`) to execute the Vitest suite.

---

## Design system

The look blends **Cozy Kitchen** (warm cream recipe cards, rustic accents) with **Midnight Kitchen** (deep forest surfaces, antique gold details).

| Token | Colour | Use |
|---|---|---|
| Midnight Forest | `#19251F` | Page background, text on cream |
| Deep Olive | `#344536` | Raised dark surfaces, secondary text on cream |
| Soft Sage | `#A8B99C` | Secondary text on dark surfaces, accents |
| Warm Cream | `#F8F4E9` | Recipe cards, text on dark surfaces |
| Antique Gold | `#C5A46D` | Accents and focus rings on dark surfaces |
| Terracotta | `#B97859` | Warm accents (large text or decoration only) |

Accessible variants such as `--palette-gold-dark` and `--palette-terracotta-dark` exist for text on cream, where the base gold and terracotta don't meet WCAG contrast. Ratios are documented in [src/styles/tokens.css](src/styles/tokens.css). Headings use a system serif stack and body text a system sans-serif stack. Web fonts are not installed yet.

---

## Security and privacy principles

- Published recipes are public. Drafts and all personal data (preferences, allergies, favorites, pantry, plans, lists) are private.
- Backend credentials, including the Anthropic API key, never reach the browser.
- Email addresses are not stored or exposed.
- Sensitive dietary and allergy filters are never placed in public URLs or profiles.
- Allergen labels are never presented as a guarantee of safety.
- Imported content is treated as untrusted data, never as instructions.

Details: [docs/architecture.md §15](docs/architecture.md#15-security-and-privacy).

---

## License

A license has not been chosen yet. Until one is added, all rights are reserved by the author.
