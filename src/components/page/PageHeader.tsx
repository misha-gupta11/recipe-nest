import type { ReactNode } from 'react'

type PageHeaderProps = {
  title: string
  icon: ReactNode
  lede: string
  /** Short status label shown above the title, e.g. "Coming soon". */
  badge?: string
}

/** Standard page header: icon medallion, status badge, h1 and lede. */
export function PageHeader({ title, icon, lede, badge }: PageHeaderProps) {
  return (
    <header className="page-header">
      <span className="page-header__icon" aria-hidden="true">
        {icon}
      </span>
      {badge ? <p className="status-badge page-header__badge">{badge}</p> : null}
      <h1 className="page-header__title">{title}</h1>
      <p className="page-header__lede">{lede}</p>
    </header>
  )
}
