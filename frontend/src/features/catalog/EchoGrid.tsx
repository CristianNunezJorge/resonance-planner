import CatalogLink from './CatalogLink'
import { formatGameTerm } from './format'
import { echoPath } from './paths'
import type { EchoSummary } from './types'

// The echoes with their cost, as in the game; they have no icon (D149)
function EchoGrid({ echoes }: { echoes: EchoSummary[] }) {
  return (
    <ul className="catalog-grid">
      {echoes.map((echo) => (
        <li key={echo.id}>
          <CatalogLink to={echoPath(echo.id)} className="catalog-item">
            <span className="echo-cost" aria-hidden="true">
              {echo.cost}
            </span>
            <span>
              <span lang="en" className="catalog-item-name">
                {echo.name}
              </span>
              <span className="d-block small text-body-secondary">
                <span className="visually-hidden">Costo {echo.cost} · </span>
                <span lang="en">
                  {formatGameTerm(echo.echoClass)} · {echo.sonatas.map((sonata) => sonata.name).join(', ')}
                </span>
              </span>
            </span>
          </CatalogLink>
        </li>
      ))}
    </ul>
  )
}

export default EchoGrid
