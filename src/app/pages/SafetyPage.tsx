import { Link } from 'react-router'
import { ShieldLeafIcon } from '../../components/icons/Icons.tsx'
import { PageHeader } from '../../components/page/PageHeader.tsx'
import '../../components/page/Page.css'
import { PATHS } from '../paths.ts'
import { useDocumentTitle } from '../useDocumentTitle.ts'

export function SafetyPage() {
  useDocumentTitle('Dietary and allergen information')

  return (
    <div className="page container">
      <PageHeader
        title="Dietary and allergen information"
        icon={<ShieldLeafIcon />}
        badge="Planned feature"
        lede="Allergen and dietary labels aren’t available yet. This page explains how they will work, and what they will never promise."
      />

      <section className="content-card surface-light" aria-labelledby="safety-statuses">
        <h2 id="safety-statuses" className="content-card__title">
          How recipes will be labelled
        </h2>
        <p>
          Each recipe will be checked against allergens, intolerances and dietary requirements. Each
          check will show one of four statuses, with the ingredients that led to it:
        </p>
        <dl className="definition-list">
          <div>
            <dt>Detected</dt>
            <dd>An ingredient clearly contains it, for example butter for milk.</dd>
          </div>
          <div>
            <dt>Possible</dt>
            <dd>
              An ingredient may contain it, for example a stock cube, a spice blend or another
              packaged product.
            </dd>
          </div>
          <div>
            <dt>Not detected</dt>
            <dd>
              No ingredient we recognize contains it. This is not a guarantee that the dish is free
              of it.
            </dd>
          </div>
          <div>
            <dt>Unknown</dt>
            <dd>There isn’t enough information to tell.</dd>
          </div>
        </dl>
      </section>

      <section className="content-card surface-light" aria-labelledby="safety-limits">
        <h2 id="safety-limits" className="content-card__title">
          What labels can’t tell you
        </h2>
        <p>
          Recipes are written by community members, and labels come from automated checks of the
          ingredient list. They can be incomplete or wrong. Packaged products change, brands differ,
          and cross-contact can happen in any kitchen.
        </p>
        <p>
          Always read product labels. If you have a serious allergy or a medical condition, follow
          the advice of your healthcare professional.
        </p>
      </section>

      <section className="content-card surface-light" aria-labelledby="safety-filters">
        <h2 id="safety-filters" className="content-card__title">
          Filtering for your needs
        </h2>
        <p>
          When you exclude an allergen, recipes where it’s detected or possible will be hidden. So
          will recipes where its status is unknown, unless you choose to show them. Those will be
          clearly marked.
        </p>
        <p>
          Celiac mode will be stricter than a gluten sensitivity filter. It will exclude recipes with
          unknown gluten status, and it will always remind you about cross-contact.
        </p>
        <p>
          Halal and kosher compatibility will only ever be shown as unverified. RecipeNest can point
          out ingredients that conflict with these requirements, but it can’t certify a recipe.
        </p>
      </section>

      <section className="content-card surface-light" aria-labelledby="safety-privacy">
        <h2 id="safety-privacy" className="content-card__title">
          Your information stays private
        </h2>
        <p>
          Your allergies and dietary preferences will never appear in shareable links, on your
          public profile or in shared cookbooks.
        </p>
        <p>
          Contributors will be able to correct labels. Any change that lowers an allergen warning
          will need approval from a moderator first.
        </p>
      </section>

      <nav className="page-links" aria-label="Continue browsing">
        <Link to={PATHS.home} className="button button--secondary">
          Back to Home
        </Link>
        <Link to={PATHS.preferences} className="button button--ghost">
          Dietary preferences
        </Link>
      </nav>
    </div>
  )
}
