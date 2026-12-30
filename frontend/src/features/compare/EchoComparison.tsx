import { useRef } from 'react'
import { useSearchParams } from 'react-router'
import ErrorState from '../../components/ErrorState'
import { calculateEchoStats } from '../catalog/catalogApi'
import type { CharacterSummary, EchoStats, EchoStatsRequest } from '../catalog/types'
import { useCatalogDetail } from '../catalog/useCatalogDetail'
import type { OwnedWeapon, RosterEntry } from '../roster/types'
import CompareEchoes from './CompareEchoes'
import {
  changeEcho,
  chooseEcho,
  echoSideGroups,
  readEcho,
  requestOf,
  type EchoSide,
  type EchoSources,
  type EchoValues,
} from './echoChoice'
import EchoPanel from './EchoPanel'
import EchoSkills from './EchoSkills'
import EchoWearer from './EchoWearer'
import type { SideKey } from './sideChoice'

interface EchoComparisonProps {
  sources: EchoSources
  weapons: OwnedWeapon[]
  characters: CharacterSummary[]
  entries: RosterEntry[]
}

const REPLACE = { replace: true, preventScrollReset: true }

// Two echoes side by side: the third tab of the comparisons (D156)
function EchoComparison({ sources, weapons, characters, entries }: EchoComparisonProps) {
  const [params, setParams] = useSearchParams()
  const names = new Map(characters.map(({ id, name }) => [id, name]))
  const groups = echoSideGroups(sources, names)
  const left = readEcho(params, 'eco-a', sources)
  const right = readEcho(params, 'eco-b', sources)

  const panelOf = (key: SideKey, title: string, side: EchoSide | null) => (
    <EchoPanel
      sideKey={key}
      title={title}
      echoes={groups}
      side={side}
      statRules={sources.catalog.rules}
      rules={sources.rules}
      onChoose={(sideId) => setParams((previous) => chooseEcho(previous, `eco-${key}`, sideId), REPLACE)}
      onChange={(values: EchoValues) => setParams((previous) => changeEcho(previous, `eco-${key}`, values), REPLACE)}
    />
  )

  return (
    <>
      <div className="info-grid mb-4">
        {panelOf('a', 'Primo eco', left)}
        {panelOf('b', 'Secondo eco', right)}
      </div>
      {left && right ? (
        <>
          <EchoResult left={left} right={right} sources={sources} characterNames={names} />
          <EchoWearer
            left={left}
            right={right}
            statRules={sources.catalog.rules}
            weapons={weapons}
            characters={characters}
            entries={entries}
            rules={sources.rules}
          />
          <EchoSkills left={left} right={right} />
        </>
      ) : (
        <p className="text-body-secondary">
          Scegli i due eco. Può essere anche lo stesso, con statistiche diverse. Per trovare i tuoi, scrivi quali sono
          nella pagina del personaggio, alla voce "Eco e catena".
        </p>
      )}
    </>
  )
}

interface EchoResultProps {
  left: EchoSide
  right: EchoSide
  sources: EchoSources
  characterNames: Map<string, string>
}

function EchoResult({ left, right, sources, characterNames }: EchoResultProps) {
  const resultRef = useRef<HTMLDivElement>(null)
  const requests = [requestOf(left, sources.catalog.rules), requestOf(right, sources.catalog.rules)]
  const answers = [
    useCatalogDetail(JSON.stringify(requests[0]), loadStats),
    useCatalogDetail(JSON.stringify(requests[1]), loadStats),
  ]
  const failed = answers.filter(({ state }) => state.status === 'failed' || state.status === 'missing')
  const [first, second] = answers.map(({ state }) => (state.status === 'ready' ? state.detail : null))

  // The "Riprova" button disappears with the error: the focus moves to the result (WCAG 2.4.3)
  const retry = () => {
    resultRef.current?.focus()
    failed.forEach((answer) => answer.retry())
  }

  return (
    <div ref={resultRef} tabIndex={-1}>
      {failed.length > 0 ? (
        <ErrorState message="Impossibile calcolare le statistiche." onRetry={retry} />
      ) : (
        <CompareEchoes
          left={left}
          right={right}
          substats={[requests[0].substats, requests[1].substats]}
          stats={[first, second]}
          characterNames={characterNames}
        />
      )}
    </div>
  )
}

function loadStats(key: string, signal: AbortSignal): Promise<EchoStats> {
  return calculateEchoStats(JSON.parse(key) as EchoStatsRequest, signal)
}

export default EchoComparison
