import { useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import ErrorState from '../../components/ErrorState'
import LoadingState from '../../components/LoadingState'
import type { SelectGroup } from '../../components/SelectField'
import { fetchCharacters, fetchRules } from '../catalog/catalogSlice'
import type { CharacterSummary, GameRules } from '../catalog/types'
import type { RosterEntry } from '../roster/types'
import { useOwnRoster } from '../roster/useOwnRoster'
import { isSameCharacter, parseSideId, sideIdOf, type ComparePair } from './compare'
import CompareChain from './CompareChain'
import CompareMaterials from './CompareMaterials'
import CompareSkills from './CompareSkills'
import CompareStats from './CompareStats'
import { readSide, writeSide, type SideChoice, type SideKey } from './sideChoice'
import SidePanel from './SidePanel'
import { useCompareSide, type SideState } from './useCompareSide'

const NO_ENTRIES: RosterEntry[] = []

// The page of the comparisons, for everybody (D156). Everything that is chosen is in the address, so a comparison can
// be sent to a friend. For who has no such character in the roster, "mio-changli" is the one of the catalog
function ComparePage() {
  const dispatch = useAppDispatch()
  const { characters, charactersStatus, charactersError, rules, rulesStatus, rulesError } = useAppSelector(
    (state) => state.catalog,
  )
  // Until the session is back nobody knows whose "mio-changli" is
  const isSessionLoading = useAppSelector((state) => state.auth.sessionStatus === 'restoring')
  const roster = useOwnRoster()
  const contentRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    void dispatch(fetchCharacters())
    void dispatch(fetchRules())
  }, [dispatch])

  // The "Riprova" button disappears with the error: the focus moves to the page (WCAG 2.4.3)
  const retry = () => {
    contentRef.current?.focus()
    void dispatch(fetchCharacters())
    void dispatch(fetchRules())
  }

  const isCatalogFailed = charactersStatus === 'failed' || rulesStatus === 'failed'
  const isRosterLoading = roster.canUse && (roster.status === 'idle' || roster.status === 'loading')
  const isReady = charactersStatus === 'succeeded' && rules !== null && !isSessionLoading && !isRosterLoading
  return (
    <div ref={contentRef} tabIndex={-1}>
      <h1>Confronti</h1>
      <p className="text-body-secondary">
        Due personaggi fianco a fianco, dal catalogo o dal tuo roster, ai livelli che vuoi tu. Le prove che fai qui non
        cambiano il roster.
      </p>
      {isCatalogFailed && (
        <ErrorState message={charactersError ?? rulesError ?? 'Impossibile caricare i dati.'} onRetry={retry} />
      )}
      {!isCatalogFailed && !isReady && <LoadingState size="page" />}
      {!isCatalogFailed && isReady && (
        <>
          {roster.canUse && roster.status === 'failed' && (
            <p>Il tuo roster non si può leggere in questo momento: qui ci sono solo i personaggi del catalogo.</p>
          )}
          <CharacterComparison
            characters={characters}
            entries={roster.canUse ? roster.entries : NO_ENTRIES}
            rules={rules}
          />
        </>
      )}
    </div>
  )
}

interface CharacterComparisonProps {
  characters: CharacterSummary[]
  // The roster of the user, empty for a visitor
  entries: RosterEntry[]
  rules: GameRules
}

function CharacterComparison({ characters, entries, rules }: CharacterComparisonProps) {
  const [params, setParams] = useSearchParams()
  const resultRef = useRef<HTMLDivElement>(null)
  const choiceOf = (key: SideKey): SideChoice => {
    const choice = readSide(params, key, rules)
    return { ...choice, sideId: availableSideId(choice.sideId, characters, entries) }
  }
  const choices = { a: choiceOf('a'), b: choiceOf('b') }
  const left = useCompareSide(choices.a, entries, rules)
  const right = useCompareSide(choices.b, entries, rules)
  const states = [left.state, right.state]
  const groups = groupsOf(characters, entries)

  const change = (key: SideKey, choice: SideChoice) =>
    setParams((previous) => writeSide(previous, key, choice), { replace: true, preventScrollReset: true })

  // The "Riprova" button disappears with the error: the focus moves to the result (WCAG 2.4.3)
  const retryFailed = () => {
    resultRef.current?.focus()
    ;[left, right].filter(({ state }) => hasFailed(state)).forEach(({ retry }) => retry())
  }

  return (
    <>
      <div className="info-grid mb-4">
        <SidePanel
          sideKey="a"
          title="Primo personaggio"
          characters={groups}
          choice={choices.a}
          state={left.state}
          rules={rules}
          onChange={(choice) => change('a', choice)}
        />
        <SidePanel
          sideKey="b"
          title="Secondo personaggio"
          characters={groups}
          choice={choices.b}
          state={right.state}
          rules={rules}
          onChange={(choice) => change('b', choice)}
        />
      </div>
      <div ref={resultRef} tabIndex={-1}>
        {states.some(hasFailed) && (
          <ErrorState message="Impossibile caricare il confronto." onRetry={retryFailed} />
        )}
        {states.every(({ status }) => status !== 'failed') && states.some(({ status }) => status === 'loading') && (
          <LoadingState size="section" />
        )}
        {states.some(({ status }) => status === 'empty') && (
          <p className="text-body-secondary">Scegli i due personaggi. Può essere anche lo stesso, a livelli diversi.</p>
        )}
        {left.state.status === 'ready' && right.state.status === 'ready' && (
          <Result
            left={left.state.side}
            right={right.state.side}
            areStatsLoading={left.state.statsStatus === 'loading' || right.state.statsStatus === 'loading'}
          />
        )}
      </div>
    </>
  )
}

function Result({ left, right, areStatsLoading }: ComparePair & { areStatsLoading: boolean }) {
  return (
    <>
      <CompareStats left={left} right={right} areStatsLoading={areStatsLoading} />
      <CompareChain left={left} right={right} />
      <CompareSkills left={left} right={right} />
      {/* The same character needs the same materials */}
      {!isSameCharacter({ left, right }) && <CompareMaterials left={left.detail} right={right.detail} />}
    </>
  )
}

// The character did not arrive, or only its stats at the chosen level
function hasFailed(state: SideState): boolean {
  return state.status === 'failed' || (state.status === 'ready' && state.statsStatus === 'failed')
}

// The side to show for the one in the address: the character of the catalog when it is not in the roster, nobody when
// it does not exist
function availableSideId(sideId: string, characters: CharacterSummary[], entries: RosterEntry[]): string {
  const { characterId, isOwn } = parseSideId(sideId)
  if (!characters.some(({ id }) => id === characterId)) {
    return ''
  }
  return sideIdOf(characterId, isOwn && entries.some((entry) => entry.characterId === characterId))
}

function groupsOf(characters: CharacterSummary[], entries: RosterEntry[]): SelectGroup[] {
  const levels = new Map(entries.map(({ characterId, currentLevel }) => [characterId, currentLevel]))
  const mine = characters.filter(({ id }) => levels.has(id))
  const catalog = {
    label: 'Dal catalogo',
    options: characters.map(({ id, name }) => ({ value: sideIdOf(id, false), label: name })),
  }
  if (mine.length === 0) {
    return [catalog]
  }
  const own = {
    label: 'I miei personaggi',
    options: mine.map(({ id, name }) => ({
      value: sideIdOf(id, true),
      label: `${name} (dal tuo roster, livello ${levels.get(id)})`,
    })),
  }
  return [own, catalog]
}

export default ComparePage
