import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router'

interface CatalogLinkProps {
  to: string
  className?: string
  children: ReactNode
}

// A link from a list to a detail page: it takes the filter along, so "Torna a..." finds the list as it was
function CatalogLink({ to, className, children }: CatalogLinkProps) {
  const { search } = useLocation()
  return (
    <Link to={to} state={{ listSearch: search }} className={className}>
      {children}
    </Link>
  )
}

export default CatalogLink
