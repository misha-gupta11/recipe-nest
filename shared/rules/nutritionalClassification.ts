import type { RecipeNutrition } from '../schemas/nutrition.ts';
import type { RecipeNutritionalTag } from '../schemas/dietaryClassification.ts';
import { NUTRITIONAL_PREFERENCE_IDS } from '../taxonomy/nutritionalPreference.ts';

/**
 * Nutritional-preference evaluation (keto, low-carb, high-protein,
 * low-calorie, low-sodium, low-added-sugar, paleo, Mediterranean — see
 * shared/taxonomy/nutritionalPreference.ts) is DELIBERATELY DEFERRED for
 * Phase 0 Step 6. Per the Step 6 brief §9 and
 * docs/architecture.md §11.1 ("Quantitative tags require reliable
 * nutrition data and documented criteria; otherwise they are 'unknown'"):
 *
 *  - This engine never guesses calories, protein, carbohydrate, fat or any
 *    other nutrient amount from an ingredient list — `shared/schemas/
 *    nutrition.ts`'s `NutritionFactsSchema` makes every nutrient field
 *    optional for exactly this reason (an absent field means "unknown,"
 *    never zero), and nothing in shared/rules/ is allowed to fill one in.
 *  - A real evaluation of e.g. "keto" or "low-carb" needs: (a) reliable
 *    numeric nutrition data — at minimum total carbohydrate, and ideally
 *    fiber/net-carb, protein and fat, at a known basis (per serving or per
 *    100g, see `RecipeNutritionSchema`) — and (b) documented, APPROVED
 *    numeric thresholds per tag (e.g. a specific net-carb-per-serving cutoff
 *    for "low-carb"). Neither exists yet: no nutrition data source is wired
 *    up (ingredient-based nutrition calculation, a nutrition API, or
 *    contributor-entered facts are all still planned, not implemented —
 *    see docs/architecture.md §9/§20), and no threshold has been approved
 *    (docs/architecture.md §21.2 lists this as an open question). This
 *    step does NOT introduce either, per the Step 6 brief's explicit
 *    restriction against arbitrary thresholds and against integrating
 *    USDA FoodData Central or any nutrition API.
 *  - Even where `nutrition` data IS present on a recipe, this module still
 *    returns `unknown` for every tag, because no threshold exists to
 *    compare it against yet. A future step that defines and gets approval
 *    for concrns can implement real per-tag logic using
 *    `RecipeNutritionSchema`'s existing `perServing`/`perRecipe`/`per100g`
 *    facts without any schema change.
 */
export function classifyNutritionalPreferences(_nutrition: RecipeNutrition | undefined): RecipeNutritionalTag[] {
  return NUTRITIONAL_PREFERENCE_IDS.map((tagId) => ({
    tagId,
    status: 'unknown',
    note: 'Not evaluated: nutritional-preference classification is deliberately deferred (no reliable nutrition data source and no approved numeric thresholds yet) — see docs/architecture.md §11.5.',
  }));
}
