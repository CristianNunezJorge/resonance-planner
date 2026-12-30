import { useAppSelector } from '../../../app/hooks'
import ItemIcon from '../../../components/ItemIcon'
import ListFilter from '../../../components/ListFilter'
import CatalogLink from '../CatalogLink'
import CatalogListPage from '../CatalogListPage'
import { fetchSonatas } from '../catalogSlice'
import { matchesName } from '../filter'
import { sonataPath } from '../paths'
import SonataEffects from '../SonataEffects'
import { useUrlFilter } from '../useUrlFilter'

const FILTER_KEYS = ['nome'] as const

function SonatasCatalogPage() {
  const { sonatas, sonatasStatus, sonatasError } = useAppSelector((state) => state.catalog)
  const { values, change } = useUrlFilter(FILTER_KEYS)
  const shown = sonatas.filter((sonata) => matchesName(sonata.name, values.nome))

  return (
    <CatalogListPage
      title="Set"
      intro="I set di eco: cosa danno quando un personaggio ne porta abbastanza dello stesso set."
      load={fetchSonatas}
      status={sonatasStatus}
      error={sonatasError}
    >
      <ListFilter
        idPrefix="catalog"
        text={values.nome}
        onTextChange={(nome) => change({ nome })}
        result={shown.length === 1 ? '1 set trovato' : `${shown.length} set trovati`}
      />
      <div className="row row-cols-1 row-cols-lg-2 g-3">
        {shown.map((sonata) => (
          <div className="col" key={sonata.id}>
            <article className="card h-100">
              <div className="card-body">
                <div className="info-card-header">
                  <ItemIcon icon={sonata.icon} />
                  <h2 className="h5 mb-0" lang="en">
                    <CatalogLink to={sonataPath(sonata.id)}>{sonata.name}</CatalogLink>
                  </h2>
                </div>
                <SonataEffects effects={sonata.effects} />
              </div>
            </article>
          </div>
        ))}
      </div>
    </CatalogListPage>
  )
}

export default SonatasCatalogPage
