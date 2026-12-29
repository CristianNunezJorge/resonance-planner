import { useAppSelector } from '../../../app/hooks'
import ListFilter from '../../../components/ListFilter'
import CatalogListPage from '../CatalogListPage'
import { fetchEchoes } from '../catalogSlice'
import EchoGrid from '../EchoGrid'
import { matchesName } from '../filter'
import { knownOr } from '../options'
import type { EchoSummary, SonataRef } from '../types'
import { useUrlFilter } from '../useUrlFilter'

const FILTER_KEYS = ['nome', 'costo', 'set'] as const
const COSTS = ['4', '3', '1']
const COST_OPTIONS = [{ value: '', label: 'Tutti' }, ...COSTS.map((value) => ({ value, label: value }))]

// Every set named by an echo, once, by name
function sonatasOf(echoes: EchoSummary[]): SonataRef[] {
  const byId = new Map(echoes.flatMap((echo) => echo.sonatas).map((sonata) => [sonata.id, sonata]))
  return [...byId.values()].sort((a, b) => a.name.localeCompare(b.name))
}

function filterEchoes(echoes: EchoSummary[], text: string, cost: string, sonataId: string): EchoSummary[] {
  return echoes.filter(
    (echo) =>
      matchesName(echo.name, text) &&
      (cost === '' || String(echo.cost) === cost) &&
      (sonataId === '' || echo.sonatas.some((sonata) => sonata.id === sonataId)),
  )
}

function EchoesCatalogPage() {
  const { echoes, echoesStatus, echoesError } = useAppSelector((state) => state.catalog)
  const { values, change } = useUrlFilter(FILTER_KEYS)
  const sonatas = sonatasOf(echoes)
  const cost = knownOr(values.costo, COSTS)
  const sonataId = knownOr(
    values.set,
    sonatas.map((sonata) => sonata.id),
  )
  const shown = filterEchoes(echoes, values.nome, cost, sonataId)

  return (
    <CatalogListPage
      title="Eco"
      intro="Tutti gli eco con il costo, i set a cui possono appartenere e la loro abilità."
      load={fetchEchoes}
      status={echoesStatus}
      error={echoesError}
    >
      <ListFilter
        idPrefix="catalog"
        text={values.nome}
        onTextChange={(nome) => change({ nome })}
        selects={[
          {
            id: 'cost',
            label: 'Costo',
            value: cost,
            onChange: (costo) => change({ costo }),
            options: COST_OPTIONS,
          },
          {
            id: 'sonata',
            label: 'Set',
            value: sonataId,
            onChange: (set) => change({ set }),
            options: [{ value: '', label: 'Tutti' }, ...sonatas.map(({ id, name }) => ({ value: id, label: name }))],
          },
        ]}
        result={`${shown.length} eco ${shown.length === 1 ? 'trovato' : 'trovati'}`}
      />
      <EchoGrid echoes={shown} />
    </CatalogListPage>
  )
}

export default EchoesCatalogPage
