import { HashRouter, Route, Routes } from 'react-router'
import { AppLayout } from '../components/layout/AppLayout.tsx'
import { LandingPage } from '../features/landing/LandingPage.tsx'
import { AboutPage } from './pages/AboutPage.tsx'
import { NotFoundPage } from './pages/NotFoundPage.tsx'
import { SafetyPage } from './pages/SafetyPage.tsx'
import {
  AccountPage,
  AssistantPage,
  ContributePage,
  CookbooksPage,
  FavoritesPage,
  KitchenPage,
  PantryPage,
  PlannerPage,
  PreferencesPage,
  RecipesPage,
  ShoppingListsPage,
  SignInPage,
} from './pages/PlaceholderPages.tsx'

/**
 * HashRouter keeps every route under the single GitHub Pages document
 * (/recipe-nest/index.html), so deep links and refreshes always work:
 *   https://misha-gupta11.github.io/recipe-nest/#/kitchen/planner
 * The Vite base path (/recipe-nest/) is unaffected.
 */
export function AppRouter() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<LandingPage />} />
          <Route path="recipes" element={<RecipesPage />} />
          <Route path="cookbooks" element={<CookbooksPage />} />
          <Route path="contribute" element={<ContributePage />} />
          <Route path="kitchen">
            <Route index element={<KitchenPage />} />
            <Route path="planner" element={<PlannerPage />} />
            <Route path="lists" element={<ShoppingListsPage />} />
            <Route path="pantry" element={<PantryPage />} />
            <Route path="favorites" element={<FavoritesPage />} />
            <Route path="assistant" element={<AssistantPage />} />
          </Route>
          <Route path="account">
            <Route index element={<AccountPage />} />
            <Route path="preferences" element={<PreferencesPage />} />
          </Route>
          <Route path="signin" element={<SignInPage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="safety" element={<SafetyPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}
