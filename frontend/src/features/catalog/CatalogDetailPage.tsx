import { useRef, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router'
import EmptyState from '../../components/EmptyState'
import ErrorState from '../../components/ErrorState'
import LoadingState from '../../components/LoadingState'
import { usePageTitle } from '../../components/usePageTitle'
import type { DetailState } from './useCatalogDetail'

interface CatalogDetailPageProps<T> {
  state: DetailState<T>
  onRetry: () => void
  back: { to: string; label: string }
  // What it is called while it loads and when it does not exist: "Arma", "Questa arma non è nel catalogo."
  placeholder: string
  missingMessage: string
  nameOf: (detail: T) => string
  // What stands around the name, in a coloured box; without it the name is alone. The box is there also while the
  // item loads, without its colour and its content, so the name does not move when the data arrive
  hero?: {
    className: (detail: T) => string
    portrait: (detail: T) => ReactNode
    summary: (detail: T) => ReactNode
  }
  children: (detail: T) => ReactNode
}

// The frame of a detail page of the public catalog (D149): link to the list, name, loading, error and "not found"
function CatalogDetailPage<T>(props: CatalogDetailPageProps<T>) {
  const { state, onRetry, back, placeholder, missingMessage, nameOf, hero, children } = props
  const location = useLocation()
  const headingRef = useRef<HTMLHeadingElement>(null)
  const listSearch = (location.state as { listSearch?: string } | null)?.listSearch ?? ''
  const name = state.status === 'ready' ? nameOf(state.detail) : null
  const title = name ?? (state.status === 'missing' ? 'Pagina non trovata' : placeholder)
  usePageTitle(`${title} · Catalogo`)
  const isHeroLoading = hero !== undefined && state.status === 'loading'
  const heroClass = isHeroLoading ? 'catalog-hero catalog-hero--loading' : undefined

  // The "Riprova" button disappears with the error: the focus moves to the title (WCAG 2.4.3)
  const retry = () => {
    headingRef.current?.focus()
    onRetry()
  }

  return (
    <article>
      <p className="mb-2">
        <Link to={back.to + listSearch}>
          <span aria-hidden="true">← </span>
          {back.label}
        </Link>
      </p>
      <header className={state.status === 'ready' ? hero?.className(state.detail) : heroClass}>
        {isHeroLoading && <span className="character-avatar" aria-hidden="true" />}
        {state.status === 'ready' && hero?.portrait(state.detail)}
        <div className={hero && 'catalog-hero-text'}>
          {/* The names of the game are in English */}
          <h1 ref={headingRef} tabIndex={-1} lang={name === null ? undefined : 'en'}>
            {title}
          </h1>
          {state.status === 'ready' && hero?.summary(state.detail)}
        </div>
      </header>
      {state.status === 'loading' && <LoadingState size="page" />}
      {state.status === 'failed' && <ErrorState message={state.message} onRetry={retry} />}
      {state.status === 'missing' && <EmptyState message={missingMessage} />}
      {state.status === 'ready' && children(state.detail)}
    </article>
  )
}

export default CatalogDetailPage
