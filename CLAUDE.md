# CLAUDE.md

Project instructions for RecipeNest. Read alongside [README.md](README.md) and [docs/architecture.md](docs/architecture.md), which remain the authoritative detailed references — this file summarizes and does not duplicate them.

## Product vision

- RecipeNest is a community-driven, AI-powered recipe management and cooking platform.
- Tagline: *A shared cookbook. A personalized kitchen.*
- [Mealie](https://mealie.io/) is the functional reference only — never copy its source code, branding, interface or seed data (AGPL-3.0 respected).
- All published recipes are publicly accessible, no account required.
- Personal preferences, allergies, favorites, drafts, pantry contents, meal plans and shopping lists must stay private.

## Technology stack

**Installed and in use:**
- React 19, TypeScript, Vite (base path `/recipe-nest/`)
- React Router (`HashRouter`)
- GitHub Pages + GitHub Actions deployment
- Plain CSS with the existing design system (`src/styles/`)
- oxlint
- Zod (runtime validation) — used in `shared/schemas/`; not yet imported by `src/`
- Vitest (automated unit testing) — runs `shared/**/*.test.ts` via `npm test` / `npm run test:watch`

**Planned, not yet installed:**
- Cloudflare Workers + KV (free plan) — Worker API
- SQLite locally / Cloudflare D1 in production (free plan)
- Google and GitHub OAuth
- Anthropic Claude API — the only configured/approved LLM provider (Haiku by default, Sonnet when necessary)

Always check `package.json` before assuming a planned technology is available.

## Mandatory cost constraints

- Anthropic API is the **only** paid application service.
- Every other service must use a free tier or open-source software.
- Never introduce a paid service or auto-upgrade a plan/tier.
- Never use Supabase, PostgreSQL, Gemini or OpenAI APIs.
- Never require a personal server or a paid domain.
- Preserve the existing GitHub Pages deployment.

## Design requirements

Preserve the **Cozy Kitchen + Midnight Kitchen** aesthetic.

| Token | Hex | Use |
|---|---|---|
| Midnight Forest | `#19251F` | Page background, text on cream |
| Deep Olive | `#344536` | Raised dark surfaces |
| Soft Sage | `#A8B99C` | Secondary text/accents on dark |
| Warm Cream | `#F8F4E9` | Recipe cards, text on dark |
| Antique Gold | `#C5A46D` | Accents, focus rings on dark |
| Terracotta | `#B97859` | Warm accents (large text/decoration only) |

- Maintain responsive layouts, accessible interactions (focus-visible, reduced motion, no color-only signaling), elegant serif headings, warm cream recipe cards.
- The eventual homepage includes licensed food photography (Openverse, attributed), visual meal categories, recipe search and photographic recipe cards.
- Accessible contrast variants (e.g. `--palette-gold-dark`, `--palette-terracotta-dark`) exist in `src/styles/tokens.css` — use them for text on cream instead of the base gold/terracotta.

## Security and privacy

- Never expose API keys or credentials in the repo or the browser bundle.
- Anthropic API credentials live only in secure backend (Worker) secrets.
- Enforce backend authentication and authorization on every endpoint; private data always scoped to `user_id`.
- Protect private user information — never return it to other users or put it in public URLs, caches or logs.
- Preserve all documented allergen safety requirements ([architecture.md §11](docs/architecture.md#11-dietary-and-allergen-safety)).
- Never present a recipe or classification as a guarantee of allergy safety ("not detected" ≠ "safe").
- Preserve source attribution and image licensing (Openverse).
- Implement AI usage limits and atomic budget reservation before any AI integration goes live.
- Follow the additional safeguards in [architecture.md §3.3](docs/architecture.md#33-additional-safeguards-mandatory).

## Development workflow

- Read the relevant section of `docs/architecture.md` before each implementation step.
- Implement only the explicitly requested step — do not proceed to subsequent steps without approval.
- Do not modify unrelated files, install unauthorized dependencies, or create cloud resources without approval.
- Never commit or push without explicit approval.
- Run build, lint and relevant tests after changes; use reasonable timeouts to avoid stalled processes.
- Report all files created, modified and removed, plus test results, limitations and unresolved issues.
- Update project documentation (`README.md`, `docs/architecture.md`) when completing implementation milestones.
- Clearly distinguish implemented functionality from planned functionality.
- Stop and wait for approval after each task.
- If any instruction here conflicts with `README.md` or `docs/architecture.md`, report the conflict — do not silently resolve it.

## Project progress

- **Latest approved and deployed commit:** `552a958`.
- **Completed:** Phase 0 Steps 1–4 — project cleanup/documentation, branding/design system, routing + responsive navigation + application shell, and the shared domain layer (`shared/`): recipe/draft/preferences Zod schemas, taxonomies (meal category, cuisine, dietary, allergen, intolerance, cooking method, equipment) and the Vitest testing foundation (171 tests).
- **Awaiting approval:** Phase 0 Step 5 — ingredient and measurement management: canonical ingredient library and normalization (`shared/reference/`), measurement unit registry, unit normalization, conversion, quantity parsing/formatting, and serving-size scaling (`shared/units/`); one backward-compatible, additive schema change (`Ingredient.canonicalIngredientId`, optional, no version bump). Test suite grew from 171 to 371 tests across 29 files. Implemented but not yet marked approved/deployed — see [architecture.md §7b](docs/architecture.md#7b-ingredient-and-measurement-management-phase-0-step-5) and [§20](docs/architecture.md#20-roadmap).
- **Next step after approval:** Phase 0 Step 6 — rules engine (hazard, dietary, religious, free-from classification).
