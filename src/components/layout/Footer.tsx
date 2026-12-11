import { Link } from 'react-router'
import { PATHS, REPOSITORY_URL } from '../../app/paths.ts'
import { BrandMark } from '../brand/BrandMark.tsx'
import './Footer.css'

const FOOTER_LINKS = [
  { to: PATHS.recipes, label: 'Explore recipes' },
  { to: PATHS.cookbooks, label: 'Cookbooks' },
  { to: PATHS.contribute, label: 'Add a recipe' },
  { to: PATHS.kitchen, label: 'My Kitchen' },
  { to: PATHS.about, label: 'About RecipeNest' },
  { to: PATHS.safety, label: 'Dietary & allergen information' },
]

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner container">
        <div className="site-footer__brand">
          <p className="site-footer__name">
            <BrandMark size={28} />
            <span>RecipeNest</span>
          </p>
          <p className="site-footer__tagline">A shared cookbook. A personalized kitchen.</p>
        </div>

        <nav className="site-footer__nav" aria-label="Footer">
          <ul>
            {FOOTER_LINKS.map((link) => (
              <li key={link.to}>
                <Link to={link.to}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="site-footer__meta">
          <p>RecipeNest is in early development. This site doesn’t ask for or store any personal information yet.</p>
          <p>
            <a href={REPOSITORY_URL} rel="noreferrer">
              Follow the project on GitHub
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
