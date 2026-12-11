import { useEffect } from 'react'
import { DEFAULT_DOCUMENT_TITLE, SITE_NAME } from './paths.ts'

/**
 * Sets a route-specific document title, e.g. "Meal planner · RecipeNest".
 * Pass no title to use the default site title (Home).
 */
export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · ${SITE_NAME}` : DEFAULT_DOCUMENT_TITLE
  }, [title])
}
