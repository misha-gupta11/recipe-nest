import { BrandMark } from '../../components/brand/BrandMark.tsx'
import { KitchenIllustration } from './KitchenIllustration.tsx'
import './LandingPage.css'

const REPOSITORY_URL = 'https://github.com/misha-gupta11/recipe-nest'

type Pillar = {
  title: string
  body: string
  note?: string
}

/** What we're building. Every item here is planned, not available yet. */
const PILLARS: Pillar[] = [
  {
    title: 'One shared cookbook',
    body: 'Home cooks will contribute recipes to one public library. Anyone will be able to browse, search and cook from it without an account, and every recipe will credit the cook who shared it.',
  },
  {
    title: 'Your kitchen, your rules',
    body: 'Dietary lifestyles, allergen exclusions, intolerances and pantry staples will shape what you see. Your preferences will stay private to you.',
    note: 'Allergen labels will always show their evidence and limits. They will never be a guarantee of safety.',
  },
  {
    title: 'Plan, shop and cook',
    body: 'A weekly meal planner, shopping lists that combine ingredients across recipes, serving-size scaling and a cooking mode with step timers.',
  },
  {
    title: 'Thoughtful AI help',
    body: 'Turn handwritten cards, photos and pasted text into structured recipes. Contributors will review every detail before publishing, and missing steps will never be quietly invented.',
  },
]

export function LandingPage() {
  return (
    <div className="landing">
      <header className="landing-header container">
        <p className="brand">
          <BrandMark size={44} />
          <span className="brand__name">
            Recipe<span className="brand__accent">Nest</span>
          </span>
        </p>
        <p className="status-pill">
          <span className="status-pill__dot" aria-hidden="true" />
          In development
        </p>
      </header>

      <main className="landing-main">
        <section className="hero container" aria-labelledby="hero-heading">
          <div className="hero__copy">
            <p className="eyebrow">A shared cookbook. A personalized kitchen.</p>
            <h1 id="hero-heading" className="hero__heading">
              Good food. <em className="hero__heading-accent">Warm memories.</em>
            </h1>
            <p className="hero__lede">
              RecipeNest is a community cookbook in the making: one shared library of recipes
              that anyone can cook from, and a kitchen that adapts to the way you eat.
            </p>
            <p className="hero__note">
              We’re still setting the table. Recipe browsing, contributions and kitchen tools
              are being built now and will appear here once they’re ready.
            </p>
          </div>
          <div className="hero__art">
            <KitchenIllustration />
          </div>
        </section>

        <section className="pillars container" aria-labelledby="pillars-heading">
          <div className="section-intro">
            <p className="eyebrow">What’s simmering</p>
            <h2 id="pillars-heading">A cookbook we’re building together</h2>
            <p className="section-intro__body">
              These are the first dishes on the stove. None of them are open yet.
            </p>
          </div>

          <ul className="pillar-list">
            {PILLARS.map((pillar) => (
              <li key={pillar.title} className="pillar surface-light">
                <p className="pillar__tag">Planned</p>
                <h3 className="pillar__title">{pillar.title}</h3>
                <p className="pillar__body">{pillar.body}</p>
                {pillar.note ? <p className="pillar__note">{pillar.note}</p> : null}
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-footer__inner container">
          <p className="landing-footer__brand">
            <BrandMark size={24} />
            <span>RecipeNest</span>
          </p>
          <p>This preview doesn’t ask for or store any personal information.</p>
          <p>
            <a href={REPOSITORY_URL} rel="noreferrer">
              Follow the project on GitHub
            </a>
          </p>
        </div>
      </footer>
    </div>
  )
}
