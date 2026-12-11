import { PATHS } from '../../app/paths.ts'
import { CompassIcon, HomeIcon, PlusIcon, PotIcon, UserIcon } from '../icons/Icons.tsx'
import { NavItem } from './NavItem.tsx'
import './MobileNavigation.css'

/**
 * Bottom tab bar for small screens. Hidden on large screens, where the
 * header navigation takes over, so only one "Main" navigation landmark is
 * ever shown at a time.
 */
export function MobileNavigation() {
  return (
    <nav className="mobile-nav" aria-label="Main">
      <ul className="mobile-nav__list">
        <li>
          <NavItem to={PATHS.home} end className="mobile-nav__item">
            <HomeIcon size={22} />
            <span className="mobile-nav__label">Home</span>
          </NavItem>
        </li>
        <li>
          <NavItem to={PATHS.recipes} activeFor={[PATHS.cookbooks]} className="mobile-nav__item">
            <CompassIcon size={22} />
            <span className="mobile-nav__label">Explore</span>
          </NavItem>
        </li>
        <li>
          <NavItem to={PATHS.contribute} className="mobile-nav__item mobile-nav__item--add">
            <span className="mobile-nav__add-icon">
              <PlusIcon size={22} />
            </span>
            <span className="mobile-nav__label">Add recipe</span>
          </NavItem>
        </li>
        <li>
          <NavItem to={PATHS.kitchen} className="mobile-nav__item">
            <PotIcon size={22} />
            <span className="mobile-nav__label">Kitchen</span>
          </NavItem>
        </li>
        <li>
          <NavItem to={PATHS.account} activeFor={[PATHS.signIn]} className="mobile-nav__item">
            <UserIcon size={22} />
            <span className="mobile-nav__label">Profile</span>
          </NavItem>
        </li>
      </ul>
    </nav>
  )
}
