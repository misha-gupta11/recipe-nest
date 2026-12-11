import { useId } from 'react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { PATHS } from '../../app/paths.ts'
import { useDocumentTitle } from '../../app/useDocumentTitle.ts'
import { ArrowLeftIcon, CheckIcon } from '../icons/Icons.tsx'
import type { NavigationItem } from '../layout/navigationItems.tsx'
import { PageHeader } from './PageHeader.tsx'
import './Page.css'

export type PageLink = {
  to: string
  label: string
}

type ComingSoonPageProps = {
  title: string
  icon: ReactNode
  description: string
  /** Planned capabilities, written in the future tense. */
  planned: string[]
  /** Optional caveat shown under the planned list (privacy, safety, sign-in). */
  note?: string
  /** Optional cards linking to related pages (e.g. the My Kitchen sections). */
  destinations?: NavigationItem[]
  destinationsHeading?: string
  /** Extra links shown next to "Back to Home". */
  related?: PageLink[]
}

/**
 * Placeholder for a feature that isn't built yet. It explains what's
 * planned and offers working links onward. It never imitates the feature.
 */
export function ComingSoonPage({
  title,
  icon,
  description,
  planned,
  note,
  destinations,
  destinationsHeading = 'Explore this section',
  related = [],
}: ComingSoonPageProps) {
  useDocumentTitle(title)
  const plannedHeadingId = useId()
  const destinationsHeadingId = useId()

  return (
    <div className="page container">
      <PageHeader
        title={title}
        icon={icon}
        lede={description}
        badge="Coming soon"
      />

      <p className="page__notice">
        This feature isn’t available yet. We’re building it now, and this page will change once it’s
        ready.
      </p>

      {destinations && destinations.length > 0 ? (
        <section className="page-section" aria-labelledby={destinationsHeadingId}>
          <h2 id={destinationsHeadingId} className="page-section__title">
            {destinationsHeading}
          </h2>
          <ul className="destination-grid">
            {destinations.map((destination) => (
              <li key={destination.to}>
                <Link to={destination.to} className="destination-card">
                  <span className="destination-card__icon">{destination.icon}</span>
                  <span className="destination-card__label">{destination.label}</span>
                  <span className="destination-card__description">{destination.description}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="content-card surface-light" aria-labelledby={plannedHeadingId}>
        <h2 id={plannedHeadingId} className="content-card__title">
          What’s planned
        </h2>
        <ul className="check-list">
          {planned.map((item) => (
            <li key={item}>
              <CheckIcon size={18} />
              <span>{item}</span>
            </li>
          ))}
        </ul>
        {note ? <p className="content-card__note">{note}</p> : null}
      </section>

      <nav className="page-links" aria-label="Continue browsing">
        <Link to={PATHS.home} className="button button--secondary">
          <ArrowLeftIcon size={18} />
          Back to Home
        </Link>
        {related.map((link) => (
          <Link key={link.to} to={link.to} className="button button--ghost">
            {link.label}
          </Link>
        ))}
      </nav>
    </div>
  )
}
