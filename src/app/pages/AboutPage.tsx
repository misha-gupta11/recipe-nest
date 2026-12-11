import { Link } from 'react-router'
import { InfoIcon } from '../../components/icons/Icons.tsx'
import { PageHeader } from '../../components/page/PageHeader.tsx'
import '../../components/page/Page.css'
import { PATHS, REPOSITORY_URL } from '../paths.ts'
import { useDocumentTitle } from '../useDocumentTitle.ts'

export function AboutPage() {
  useDocumentTitle('About RecipeNest')

  return (
    <div className="page container">
      <PageHeader
        title="About RecipeNest"
        icon={<InfoIcon />}
        lede="A shared cookbook. A personalized kitchen. RecipeNest is a community cookbook in the making."
      />

      <section className="content-card surface-light" aria-labelledby="about-idea">
        <h2 id="about-idea" className="content-card__title">
          The idea
        </h2>
        <p>
          Home cooks contribute recipes to one public library that anyone can browse, search and
          cook from, without an account. On top of that shared cookbook, everyone gets a private
          kitchen: dietary preferences, allergen exclusions, favorites, a pantry, meal plans and
          shopping lists.
        </p>
      </section>

      <section className="content-card surface-light" aria-labelledby="about-status">
        <h2 id="about-status" className="content-card__title">
          Where things stand
        </h2>
        <p>
          RecipeNest is in early development. Right now you can explore the site’s structure and
          read about what’s planned. Recipes, accounts, contributions, AI help and kitchen tools are
          being built, and each section will open when it’s ready.
        </p>
      </section>

      <section className="content-card surface-light" aria-labelledby="about-inspiration">
        <h2 id="about-inspiration" className="content-card__title">
          Inspired by Mealie
        </h2>
        <p>
          Many of RecipeNest’s kitchen features take inspiration from{' '}
          <a href="https://mealie.io/" rel="noreferrer">
            Mealie
          </a>
          , the open-source, self-hosted recipe manager. RecipeNest is an independent project. It
          doesn’t use Mealie’s code, branding or design.
        </p>
      </section>

      <section className="content-card surface-light" aria-labelledby="about-privacy">
        <h2 id="about-privacy" className="content-card__title">
          Privacy and safety first
        </h2>
        <p>
          Published recipes are public. Your preferences, allergies, pantry, plans and lists will
          stay private. Allergen and dietary labels will always show their evidence and limits, and
          will never be presented as a guarantee of safety.
        </p>
        <p>
          <Link to={PATHS.safety}>Read how dietary and allergen information will work</Link>
        </p>
      </section>

      <nav className="page-links" aria-label="Continue browsing">
        <Link to={PATHS.home} className="button button--secondary">
          Back to Home
        </Link>
        <a href={REPOSITORY_URL} className="button button--ghost" rel="noreferrer">
          RecipeNest on GitHub
        </a>
      </nav>
    </div>
  )
}
