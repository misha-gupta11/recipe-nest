import { Outlet } from 'react-router'
import { MAIN_CONTENT_ID, RouteFocusManager } from '../../app/RouteFocusManager.tsx'
import { ScrollToTop } from '../../app/ScrollToTop.tsx'
import { Footer } from './Footer.tsx'
import { MobileNavigation } from './MobileNavigation.tsx'
import { Navbar } from './Navbar.tsx'
import { SkipLink } from './SkipLink.tsx'
import './AppLayout.css'

/** Shared shell for every page: skip link, header, main content, footer, mobile tabs. */
export function AppLayout() {
  return (
    <div className="app-shell">
      <ScrollToTop />
      <RouteFocusManager />
      <SkipLink targetId={MAIN_CONTENT_ID} />
      <Navbar />
      <main id={MAIN_CONTENT_ID} className="app-main" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
      <MobileNavigation />
    </div>
  )
}
