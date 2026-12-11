import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import type { FocusEvent, KeyboardEvent } from 'react'
import { useLocation } from 'react-router'
import { PATHS } from '../../app/paths.ts'
import { ChevronDownIcon } from '../icons/Icons.tsx'
import { NavItem } from './NavItem.tsx'
import { KITCHEN_ITEMS } from './navigationItems.tsx'

/**
 * "My Kitchen" disclosure menu (WAI-ARIA disclosure navigation pattern):
 * a button toggles a list of ordinary links.
 *
 * Keyboard: Enter/Space toggles; ArrowDown on the button opens and focuses
 * the first link; ArrowUp/ArrowDown/Home/End move between links; Escape
 * (from anywhere) closes it, returning focus to the button if focus was in
 * the menu; tabbing away or pressing outside closes it.
 */
export function KitchenMenu() {
  const { pathname } = useLocation()
  // The menu remembers the page it was opened on, so navigating anywhere
  // closes it without an extra effect.
  const [openedOn, setOpenedOn] = useState<string | null>(null)
  const open = openedOn === pathname
  const setOpen = (next: boolean | ((current: boolean) => boolean)) => {
    const value = typeof next === 'function' ? next(open) : next
    setOpenedOn(value ? pathname : null)
  }
  const menuId = useId()
  const containerRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  // Set when ArrowDown opens the menu: the first link is focused as soon as
  // the panel is rendered visible (not on a later animation frame, so fast
  // key presses can't arrive before focus moves).
  const focusFirstOnOpen = useRef(false)
  const inKitchen = pathname === PATHS.kitchen || pathname.startsWith(`${PATHS.kitchen}/`)

  // While open: close on a press outside, or on Escape from anywhere on the
  // page (some browsers, e.g. Safari, don't focus buttons on click, so focus
  // may not be inside the menu).
  useEffect(() => {
    if (!open) return
    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpenedOn(null)
    }
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape') return
      const focusWasInside = containerRef.current?.contains(document.activeElement) ?? false
      setOpenedOn(null)
      if (focusWasInside) buttonRef.current?.focus()
    }
    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  const getLinks = () =>
    Array.from(containerRef.current?.querySelectorAll<HTMLAnchorElement>('.nav-menu__link') ?? [])

  const focusLink = (index: number) => {
    const links = getLinks()
    if (links.length === 0) return
    links[(index + links.length) % links.length].focus()
  }

  useLayoutEffect(() => {
    if (open && focusFirstOnOpen.current) {
      focusFirstOnOpen.current = false
      containerRef.current?.querySelector<HTMLAnchorElement>('.nav-menu__link')?.focus()
    }
  }, [open])

  const handleButtonKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      if (open) {
        focusLink(0)
      } else {
        focusFirstOnOpen.current = true
        setOpen(true)
      }
    }
  }

  const handleMenuKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    const links = getLinks()
    const current = links.indexOf(document.activeElement as HTMLAnchorElement)
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        focusLink(current + 1)
        break
      case 'ArrowUp':
        event.preventDefault()
        focusLink(current - 1)
        break
      case 'Home':
        event.preventDefault()
        focusLink(0)
        break
      case 'End':
        event.preventDefault()
        focusLink(links.length - 1)
        break
      // Escape is handled by the document listener while the menu is open.
    }
  }

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!containerRef.current?.contains(event.relatedTarget as Node | null)) {
      setOpen(false)
    }
  }

  return (
    <div className="nav-menu" ref={containerRef} onBlur={handleBlur}>
      <button
        ref={buttonRef}
        type="button"
        className={`site-nav__link nav-menu__button${inKitchen ? ' is-active' : ''}`}
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((value) => !value)}
        onKeyDown={handleButtonKeyDown}
      >
        My Kitchen
        {inKitchen ? <span className="visually-hidden"> (current section)</span> : null}
        <ChevronDownIcon size={16} className="nav-menu__chevron" />
      </button>

      <ul
        id={menuId}
        className="nav-menu__panel surface-light"
        hidden={!open}
        onKeyDown={handleMenuKeyDown}
      >
        {KITCHEN_ITEMS.map((item) => (
          <li key={item.to}>
            <NavItem to={item.to} end className="nav-menu__link" onClick={() => setOpen(false)}>
              <span className="nav-menu__icon">{item.icon}</span>
              <span className="nav-menu__text">
                <span className="nav-menu__label">{item.label}</span>
                <span className="nav-menu__description">{item.description}</span>
              </span>
            </NavItem>
          </li>
        ))}
      </ul>
    </div>
  )
}
