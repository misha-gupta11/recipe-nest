/**
 * Application route paths. HashRouter serves them under the Vite base path,
 * e.g. https://misha-gupta11.github.io/recipe-nest/#/kitchen/planner
 */
export const PATHS = {
  home: '/',
  recipes: '/recipes',
  cookbooks: '/cookbooks',
  contribute: '/contribute',
  kitchen: '/kitchen',
  planner: '/kitchen/planner',
  lists: '/kitchen/lists',
  pantry: '/kitchen/pantry',
  favorites: '/kitchen/favorites',
  assistant: '/kitchen/assistant',
  account: '/account',
  preferences: '/account/preferences',
  signIn: '/signin',
  about: '/about',
  safety: '/safety',
} as const

export type AppPath = (typeof PATHS)[keyof typeof PATHS]

export const SITE_NAME = 'RecipeNest'
export const DEFAULT_DOCUMENT_TITLE = 'RecipeNest · A shared cookbook. A personalized kitchen.'
export const REPOSITORY_URL = 'https://github.com/misha-gupta11/recipe-nest'
