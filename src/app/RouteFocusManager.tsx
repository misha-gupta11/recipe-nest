import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'

export const MAIN_CONTENT_ID = 'main-content'

/**
 * Moves keyboard and screen-reader focus to the new page's main heading
 * after client-side navigation, so the change of page is announced and
 * keyboard users start at the top of the new content.
 *
 * Skipped on the initial page load (the browser handles that), and
 * comparing pathnames keeps React StrictMode's double effects harmless.
 */
export function RouteFocusManager() {
  const { pathname } = useLocation()
  const previousPathname = useRef(pathname)

  useEffect(() => {
    if (previousPathname.current === pathname) return
    previousPathname.current = pathname

    const main = document.getElementById(MAIN_CONTENT_ID)
    const target = main?.querySelector<HTMLElement>('h1') ?? main
    if (!target) return

    if (!target.hasAttribute('tabindex')) {
      target.setAttribute('tabindex', '-1')
    }
    target.focus({ preventScroll: true })
  }, [pathname])

  return null
}
