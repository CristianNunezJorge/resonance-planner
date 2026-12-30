import { useEffect, useRef } from 'react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router'
import Footer from '../components/Footer'
import NavBar from '../components/NavBar'
import ToastContainer from '../components/ToastContainer'
import { useNotifications } from '../features/notifications/useNotifications'

// Frame of every page: skip link, navigation bar, content, footer and notifications.
// The footer stays at the bottom of the window even on short pages.
function RootLayout() {
  const { pathname } = useLocation()
  // The real-time notifications of the server arrive on every page (D135); the footer shows their state (D139)
  const notificationStatus = useNotifications()
  const mainRef = useRef<HTMLElement>(null)
  const previousPathname = useRef(pathname)

  // In a single-page app the browser does not move the focus when the page changes. After a login, a redirect or a
  // logout the element that had the focus is gone: the focus goes to the content, so a keyboard or screen reader
  // user starts from the new page and not from the top of the document (WCAG 2.4.3). The scroll is the work of
  // ScrollRestoration: a new page opens at its top, and going back returns where the user was.
  useEffect(() => {
    if (previousPathname.current !== pathname) {
      previousPathname.current = pathname
      // A form of the new page that opened with the focus on its first field keeps it
      if (!mainRef.current?.contains(document.activeElement)) {
        mainRef.current?.focus({ preventScroll: true })
      }
    }
  }, [pathname])

  return (
    <div className="d-flex flex-column min-vh-100">
      <a className="visually-hidden-focusable" href="#contenuto">
        Vai al contenuto
      </a>
      <NavBar />
      <main id="contenuto" ref={mainRef} className="container py-4 flex-grow-1" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer notificationStatus={notificationStatus} />
      <ToastContainer />
      <ScrollRestoration />
    </div>
  )
}

export default RootLayout
