import { useEffect } from 'react'
import { useLocation, useNavigationType } from 'react-router'

/**
 * Scrolls to the top when the user navigates to a new page (link clicks
 * and programmatic navigation). Back/forward navigation (POP) is left
 * alone so the browser can restore the previous scroll position.
 */
export function ScrollToTop() {
  const { pathname } = useLocation()
  const navigationType = useNavigationType()

  useEffect(() => {
    if (navigationType !== 'POP') {
      // "instant" overrides the smooth scrolling set in base.css.
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    }
  }, [pathname, navigationType])

  return null
}
