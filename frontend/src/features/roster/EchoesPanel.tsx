import { useRef, useState } from 'react'
import type { RequestFailure } from '../../api/client'
import type { GameRules, ResonanceChainNode } from '../catalog/types'
import { useEchoCatalog, type EchoCatalog } from '../catalog/useEchoCatalog'
import { ECHO_SLOTS, echoOf, echoToSave } from './build'
import BuildForm from './BuildForm'
import ChainSection from './ChainSection'
import EchoSlot from './EchoSlot'
import type { EchoProgress } from './types'

interface EchoesPanelProps {
  characterId: string
  chain: ResonanceChainNode[]
  rules: GameRules
  savedChainNodes: number
  savedEchoes: EchoProgress[]
  isSaving: boolean
  onSave: (chainNodes: number, echoes: EchoProgress[]) => Promise<RequestFailure | null>
}

const bySlot = (echoes: EchoProgress[]) => [...echoes].sort((first, second) => first.slot - second.slot)

// The tab "Eco e catena": up to five echoes with rarity, level now and goal, and if the user wants which echo they are
// and their stats (D156); then how many nodes of the resonance chain are unlocked. The chain needs copies of the
// character, not materials.
function EchoesPanel({ characterId, chain, rules, savedChainNodes, savedEchoes, isSaving, onSave }: EchoesPanelProps) {
  const [echoes, setEchoes] = useState(savedEchoes)
  const [chainNodes, setChainNodes] = useState(savedChainNodes)
  const [error, setError] = useState<string | null>(null)
  const { state: catalogState, retry: retryCatalog } = useEchoCatalog()
  const catalog = catalogState.status === 'ready' ? catalogState.detail : null

  const toSave = (list: EchoProgress[]) => bySlot(list).map((echo) => echoToSave(echo, catalog))
  const isDirty =
    chainNodes !== savedChainNodes || JSON.stringify(toSave(echoes)) !== JSON.stringify(toSave(savedEchoes))

  const replace = (slot: number, echo: EchoProgress | null) =>
    setEchoes((previous) => bySlot([...previous.filter((item) => item.slot !== slot), ...(echo ? [echo] : [])]))

  const save = async () => {
    setError(null)
    const sent = toSave(echoes)
    const failure = await onSave(chainNodes, sent)
    if (failure) {
      setError(describeFailure(failure, sent))
    }
  }

  return (
    <BuildForm label="Eco e catena" isDirty={isDirty} isSaving={isSaving} error={error} onSubmit={() => void save()}>
      <EchoesSection
        characterId={characterId}
        echoes={echoes}
        saved={savedEchoes}
        maxLevels={rules.echoMaxLevels ?? {}}
        catalog={catalog}
        isCatalogFailed={catalogState.status === 'failed' || catalogState.status === 'missing'}
        onRetry={retryCatalog}
        onChange={replace}
      />
      <ChainSection chain={chain} nodes={chainNodes} onNodes={setChainNodes} />
    </BuildForm>
  )
}

interface EchoesSectionProps {
  characterId: string
  echoes: EchoProgress[]
  saved: EchoProgress[]
  // The highest level of each rarity
  maxLevels: Record<string, number>
  // Null while it loads and when it cannot be read
  catalog: EchoCatalog | null
  isCatalogFailed: boolean
  onRetry: () => void
  onChange: (slot: number, echo: EchoProgress | null) => void
}

function EchoesSection({
  characterId,
  echoes,
  saved,
  maxLevels,
  catalog,
  isCatalogFailed,
  onRetry,
  onChange,
}: EchoesSectionProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const hasRarities = Object.keys(maxLevels).length > 0

  // The "Riprova" button disappears with the error: the focus moves to the section (WCAG 2.4.3)
  const retry = () => {
    sectionRef.current?.focus()
    onRetry()
  }

  return (
    <section ref={sectionRef} tabIndex={-1} className="mb-4">
      <h2 className="h5">Eco</h2>
      <p className="text-body-secondary">
        Bastano rarità e livello: servono a calcolare l'EXP e gli Shell Credit. I tuner non sono nel conto. Se scrivi
        anche quale eco è e le sue statistiche, lo puoi mettere a confronto con altri.
      </p>
      {/* The previous backend, still running during a deploy, does not send the maximum levels */}
      {!hasRarities && <p role="alert">Gli eco non sono disponibili ora: ricarica la pagina tra poco.</p>}
      {isCatalogFailed && (
        <p>
          L'elenco degli eco non è disponibile: nomi e statistiche non si possono vedere né cambiare.{' '}
          <button type="button" className="btn btn-link p-0 align-baseline" onClick={retry}>
            Riprova
          </button>
        </p>
      )}
      {hasRarities &&
        ECHO_SLOTS.map((slot) => (
          <EchoSlot
            key={slot}
            characterId={characterId}
            slot={slot}
            echo={echoes.find((item) => item.slot === slot)}
            saved={saved.find((item) => item.slot === slot)}
            maxLevels={maxLevels}
            catalog={catalog}
            onChange={(echo) => onChange(slot, echo)}
          />
        ))}
      {catalog && <TotalCost echoes={echoes} catalog={catalog} />}
    </section>
  )
}

/** "Eco 3: Questo valore non esiste nel gioco.": the server names the echoes by their place in the list, from 0. */
function describeFailure(failure: RequestFailure, sent: EchoProgress[]): string {
  const [field, message] = Object.entries(failure.fields ?? {})[0] ?? []
  if (!field || !message) {
    return failure.message
  }
  const echo = sent[Number(/^echoes\[(\d+)\]/.exec(field)?.[1] ?? NaN)]
  return echo ? `Eco ${echo.slot}: ${message}` : message
}

// The echoes of which the cost is known: the game allows 12 in all
function TotalCost({ echoes, catalog }: { echoes: EchoProgress[]; catalog: EchoCatalog }) {
  const total = echoes.reduce((sum, echo) => sum + (echoOf(echo, catalog)?.cost ?? 0), 0)
  if (total === 0) {
    return null
  }
  const isTooHigh = total > catalog.rules.maxTotalCost
  return (
    <p role="status" className={isTooHigh ? 'text-danger-emphasis' : 'text-body-secondary'}>
      Costo totale degli eco: {total} di {catalog.rules.maxTotalCost}
      {isTooHigh && '. È troppo: nel gioco non si possono usare insieme'}.
    </p>
  )
}

export default EchoesPanel
