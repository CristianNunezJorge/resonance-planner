import { useEffect } from 'react'
import { useParams } from 'react-router'
import { useAppDispatch, useAppSelector } from '../../../app/hooks'
import ItemIcon from '../../../components/ItemIcon'
import CatalogDetailPage from '../CatalogDetailPage'
import { fetchEchoes, fetchSonatas } from '../catalogSlice'
import EchoGrid from '../EchoGrid'
import { SONATAS_PATH } from '../paths'
import SonataEffects from '../SonataEffects'
import type { EchoSummary, Sonata } from '../types'
import type { DetailState } from '../useCatalogDetail'

type SonataWithEchoes = { sonata: Sonata; echoes: EchoSummary[] }

// A set and its echoes: both lists are already in the store after the first visit, so there is no request of its own
function useSonata(sonataId: string): { state: DetailState<SonataWithEchoes>; retry: () => void } {
  const dispatch = useAppDispatch()
  const { sonatas, sonatasStatus, sonatasError, echoes, echoesStatus, echoesError } = useAppSelector(
    (state) => state.catalog,
  )

  useEffect(() => {
    void dispatch(fetchSonatas())
    void dispatch(fetchEchoes())
  }, [dispatch])

  // Each one starts again only if it has failed
  const retry = () => {
    void dispatch(fetchSonatas())
    void dispatch(fetchEchoes())
  }

  if (sonatasStatus === 'failed' || echoesStatus === 'failed') {
    return { state: { status: 'failed', message: sonatasError ?? echoesError ?? 'Errore nel caricamento.' }, retry }
  }
  if (sonatasStatus !== 'succeeded' || echoesStatus !== 'succeeded') {
    return { state: { status: 'loading' }, retry }
  }
  const sonata = sonatas.find((item) => item.id === sonataId)
  if (!sonata) {
    return { state: { status: 'missing' }, retry }
  }
  const ofThisSet = echoes.filter((echo) => echo.sonatas.some((item) => item.id === sonataId))
  return { state: { status: 'ready', detail: { sonata, echoes: ofThisSet } }, retry }
}

function SonataDetailPage() {
  const { sonataId = '' } = useParams()
  const { state, retry } = useSonata(sonataId)

  return (
    <CatalogDetailPage
      state={state}
      onRetry={retry}
      back={{ to: SONATAS_PATH, label: 'Torna ai set' }}
      placeholder="Set"
      missingMessage="Questo set non è nel catalogo."
      nameOf={({ sonata }) => sonata.name}
    >
      {({ sonata, echoes }) => (
        <>
          <div className="d-flex align-items-start gap-3">
            <ItemIcon icon={sonata.icon} />
            <SonataEffects effects={sonata.effects} />
          </div>
          <section className="mt-4" aria-labelledby="echoes-title">
            <h2 id="echoes-title" className="h4 terminal-section-title">
              Eco del set
            </h2>
            <EchoGrid echoes={echoes} />
          </section>
        </>
      )}
    </CatalogDetailPage>
  )
}

export default SonataDetailPage
