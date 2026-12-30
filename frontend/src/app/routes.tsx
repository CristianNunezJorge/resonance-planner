import type { RouteObject } from 'react-router'
import ErrorPage from '../components/ErrorPage'
import NotFoundPage from '../components/NotFoundPage'
import AdminEventsPage from '../features/adminEvents/AdminEventsPage'
import GuestOnly from '../features/auth/GuestOnly'
import LoginPage from '../features/auth/LoginPage'
import ProtectedRoute from '../features/auth/ProtectedRoute'
import RegisterPage from '../features/auth/RegisterPage'
import LazyCalendarPage from '../features/calendar/LazyCalendarPage'
import CharacterDetailPage from '../features/catalog/pages/CharacterDetailPage'
import CharactersCatalogPage from '../features/catalog/pages/CharactersCatalogPage'
import EchoDetailPage from '../features/catalog/pages/EchoDetailPage'
import EchoesCatalogPage from '../features/catalog/pages/EchoesCatalogPage'
import SonataDetailPage from '../features/catalog/pages/SonataDetailPage'
import SonatasCatalogPage from '../features/catalog/pages/SonatasCatalogPage'
import WeaponDetailPage from '../features/catalog/pages/WeaponDetailPage'
import WeaponsCatalogPage from '../features/catalog/pages/WeaponsCatalogPage'
import LazyComparePage from '../features/compare/LazyComparePage'
import LandingPage from '../features/landing/LandingPage'
import OnboardingPage from '../features/onboarding/OnboardingPage'
import ProfilePage from '../features/profile/ProfilePage'
import CharacterPage from '../features/roster/CharacterPage'
import RosterPage from '../features/roster/RosterPage'
import RootLayout from './RootLayout'

// Route list of the browser router (paths in Italian, D71).
// The access rules are in docs/07-schermate.md (D73).
export const routes: RouteObject[] = [
  {
    path: '/',
    element: <RootLayout />,
    errorElement: <ErrorPage />,
    children: [
      { index: true, element: <LandingPage /> },
      {
        // The public catalog, for everybody (D149)
        path: 'catalogo',
        children: [
          { index: true, element: <CharactersCatalogPage /> },
          { path: 'personaggi/:characterId', element: <CharacterDetailPage /> },
          { path: 'armi', element: <WeaponsCatalogPage /> },
          { path: 'armi/:weaponId', element: <WeaponDetailPage /> },
          { path: 'eco', element: <EchoesCatalogPage /> },
          { path: 'eco/:echoId', element: <EchoDetailPage /> },
          { path: 'set', element: <SonatasCatalogPage /> },
          { path: 'set/:sonataId', element: <SonataDetailPage /> },
        ],
      },
      { path: 'confronti', element: <LazyComparePage /> },
      {
        // Visitors only: someone already logged in goes to the calendar or to the setup
        element: <GuestOnly />,
        children: [
          { path: 'login', element: <LoginPage /> },
          { path: 'registrati', element: <RegisterPage /> },
        ],
      },
      {
        // Only for who still has the guided setup to do
        element: <ProtectedRoute onboarding="incomplete" />,
        children: [{ path: 'configurazione', element: <OnboardingPage /> }],
      },
      {
        // Only after the guided setup (T26 for the calendar)
        element: <ProtectedRoute onboarding="complete" />,
        children: [
          { path: 'calendario', element: <LazyCalendarPage /> },
          { path: 'roster', element: <RosterPage /> },
          { path: 'roster/:characterId', element: <CharacterPage /> },
        ],
      },
      {
        element: <ProtectedRoute />,
        children: [{ path: 'profilo', element: <ProfilePage /> }],
      },
      {
        // Admin only (T27)
        element: <ProtectedRoute role="ADMIN" />,
        children: [{ path: 'admin/eventi', element: <AdminEventsPage /> }],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]
