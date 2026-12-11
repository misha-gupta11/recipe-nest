import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router'

type NavItemProps = {
  to: string
  children: ReactNode
  className?: string
  /** Only highlight on an exact match (use for Home). */
  end?: boolean
  /** Other path prefixes that should also highlight this item. */
  activeFor?: string[]
  onClick?: () => void
}

function matchesSection(pathname: string, base: string) {
  return pathname === base || pathname.startsWith(`${base}/`)
}

/**
 * Navigation link with accessible active states:
 * - exact match: aria-current="page"
 * - inside the item's section (e.g. /kitchen/planner for /kitchen):
 *   aria-current="true", so the link isn't announced as the current page
 */
export function NavItem({ to, children, className, end = false, activeFor = [], onClick }: NavItemProps) {
  const { pathname } = useLocation()
  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname

  const isExact = normalized === to
  const isInSection =
    !isExact &&
    !end &&
    [to, ...activeFor].some((base) => base !== '/' && matchesSection(normalized, base))

  const classes = [className, isExact || isInSection ? 'is-active' : undefined]
    .filter(Boolean)
    .join(' ')

  return (
    <Link
      to={to}
      className={classes || undefined}
      aria-current={isExact ? 'page' : isInSection ? 'true' : undefined}
      onClick={onClick}
    >
      {children}
    </Link>
  )
}
