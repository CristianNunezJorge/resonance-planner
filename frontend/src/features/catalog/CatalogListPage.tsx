import type { ThunkAction, UnknownAction } from '@reduxjs/toolkit'
import { useEffect, useRef, type ReactNode } from 'react'
import { NavLink } from 'react-router'
import { useAppDispatch } from '../../app/hooks'
import type { RootState } from '../../app/store'
import ErrorState from '../../components/ErrorState'
import LoadingState from '../../components/LoadingState'
import { usePageTitle } from '../../components/usePageTitle'
import type { LoadStatus } from './catalogSlice'
import { CATALOG_PATH, ECHOES_PATH, SONATAS_PATH, WEAPONS_PATH } from './paths'

const SECTIONS = [
  { to: CATALOG_PATH, label: 'Personaggi' },
  { to: WEAPONS_PATH, label: 'Armi' },
  { to: ECHOES_PATH, label: 'Eco' },
  { to: SONATAS_PATH, label: 'Set' },
]

interface CatalogListPageProps {
  title: string
  intro: string
  // The thunk of the list: it asks the server only the first time
  load: () => ThunkAction<unknown, RootState, unknown, UnknownAction>
  status: LoadStatus
  error: string | null
  children: ReactNode
}

// The frame of the four lists of the public catalog (D149): title, links between the lists, loading and error. Each list
// has its own address, so these are links and not tabs.
function CatalogListPage({ title, intro, load, status, error, children }: CatalogListPageProps) {
  usePageTitle(`${title} · Catalogo`)
  const dispatch = useAppDispatch()
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    void dispatch(load())
  }, [dispatch, load])

  // The "Riprova" button disappears with the error: the focus moves to the title (WCAG 2.4.3)
  const retry = () => {
    headingRef.current?.focus()
    void dispatch(load())
  }

  return (
    <section>
      <p className="terminal-label mb-2">Catalogo</p>
      <h1 ref={headingRef} tabIndex={-1}>
        {title}
      </h1>
      <nav aria-label="Sezioni del catalogo">
        <ul className="nav nav-tabs mb-3">
          {SECTIONS.map((section) => (
            <li key={section.to} className="nav-item">
              <NavLink to={section.to} end className="nav-link">
                {section.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <p className="text-body-secondary">{intro}</p>
      {(status === 'idle' || status === 'loading') && <LoadingState size="page" />}
      {status === 'failed' && <ErrorState message={error ?? 'Errore nel caricamento.'} onRetry={retry} />}
      {status === 'succeeded' && children}
    </section>
  )
}

export default CatalogListPage
