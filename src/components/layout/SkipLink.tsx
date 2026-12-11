import type { MouseEvent } from 'react'

type SkipLinkProps = {
  targetId: string
}

/**
 * "Skip to main content" link. With HashRouter, a plain "#id" link would
 * change the route, so the default is prevented and focus moves directly.
 */
export function SkipLink({ targetId }: SkipLinkProps) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    const target = document.getElementById(targetId)
    if (!target) return
    target.focus()
    target.scrollIntoView({ block: 'start' })
  }

  return (
    <a className="skip-link" href={`#${targetId}`} onClick={handleClick}>
      Skip to main content
    </a>
  )
}
