import { Link, useLocation } from 'react-router'
import { ArrowLeftIcon, PlateIcon } from '../../components/icons/Icons.tsx'
import { PageHeader } from '../../components/page/PageHeader.tsx'
import '../../components/page/Page.css'
import { PATHS } from '../paths.ts'
import { useDocumentTitle } from '../useDocumentTitle.ts'

export function NotFoundPage() {
  useDocumentTitle('Page not found')
  const { pathname } = useLocation()

  return (
    <div className="page container">
      <PageHeader
        title="This plate is empty"
        icon={<PlateIcon />}
        badge="Page not found"
        lede="We couldn’t find the page you were looking for. It may have moved, or the link may be mistyped."
      />

      <p className="page__notice">
        Requested page: <code>{pathname}</code>
      </p>

      <nav className="page-links" aria-label="Find your way">
        <Link to={PATHS.home} className="button button--primary">
          <ArrowLeftIcon size={18} />
          Back to Home
        </Link>
        <Link to={PATHS.recipes} className="button button--secondary">
          Explore recipes
        </Link>
        <Link to={PATHS.about} className="button button--ghost">
          About RecipeNest
        </Link>
      </nav>
    </div>
  )
}
