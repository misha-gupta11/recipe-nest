import { Link } from 'react-router'
import { PATHS } from '../../app/paths.ts'
import { BrandMark } from '../brand/BrandMark.tsx'
import { PlusIcon, SearchIcon, UserIcon } from '../icons/Icons.tsx'
import { KitchenMenu } from './KitchenMenu.tsx'
import { NavItem } from './NavItem.tsx'
import './Navbar.css'

/**
 * Site header. On large screens it holds the full navigation; on small
 * screens it shows the brand and search shortcut, and MobileNavigation
 * provides the main links.
 */
export function Navbar() {
  return (
    <header className="site-header">
      <div className="site-header__inner container">
        <Link to={PATHS.home} className="site-brand">
          <BrandMark size={38} />
          <span className="site-brand__name">
            Recipe<span className="site-brand__accent">Nest</span>
          </span>
          <span className="visually-hidden">, home</span>
        </Link>

        <nav className="site-nav" aria-label="Main">
          <ul className="site-nav__list">
            <li>
              <NavItem to={PATHS.home} end className="site-nav__link">
                Home
              </NavItem>
            </li>
            <li>
              <NavItem to={PATHS.recipes} className="site-nav__link">
                Recipes
              </NavItem>
            </li>
            <li>
              <NavItem to={PATHS.cookbooks} className="site-nav__link">
                Cookbooks
              </NavItem>
            </li>
            <li>
              <KitchenMenu />
            </li>
          </ul>
        </nav>

        <div className="site-actions">
          <Link to={PATHS.recipes} className="icon-button" aria-label="Search recipes" title="Search recipes">
            <SearchIcon size={22} />
          </Link>
          <NavItem to={PATHS.contribute} className="button button--primary site-actions__add">
            <PlusIcon size={18} />
            Add recipe
          </NavItem>
          <NavItem
            to={PATHS.account}
            activeFor={[PATHS.signIn]}
            className="site-nav__link site-actions__profile"
          >
            <UserIcon size={20} />
            Profile
          </NavItem>
        </div>
      </div>
    </header>
  )
}
