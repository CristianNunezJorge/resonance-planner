import { useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import ErrorState from '../../components/ErrorState'
import LoadingState from '../../components/LoadingState'
import Tabs from '../../components/Tabs'
import { fetchCharacters, fetchRules } from '../catalog/catalogSlice'
import type { OwnedWeapon, RosterEntry } from '../roster/types'
import { useOwnRoster } from '../roster/useOwnRoster'
import CharacterComparison from './CharacterComparison'
import EchoTab from './EchoTab'
import { ECHOES_TAB, TAB_PARAM, TEAMS_TAB, WEAPONS_TAB } from './paths'
import { withValues } from './sideChoice'
import TeamComparison from './team/TeamComparison'
import WeaponTab from './WeaponTab'

const CHARACTERS_TAB = 'personaggi'
const OTHER_TABS = [WEAPONS_TAB, ECHOES_TAB, TEAMS_TAB]
const NO_ENTRIES: RosterEntry[] = []
const NO_WEAPONS: OwnedWeapon[] = []

// The page of the comparisons, for everybody (D156). Everything that is chosen is in the address, so a comparison can
// be sent to a friend. For who has no such character in the roster, "mio-changli" is the one of the catalog
function ComparePage() {
  const dispatch = useAppDispatch()
  const [params, setParams] = useSearchParams()
  const { characters, charactersStatus, charactersError, rules, rulesStatus, rulesError } = useAppSelector(
    (state) => state.catalog,
  )
  // Until the session is back nobody knows whose "mio-changli" is
  const isSessionLoading = useAppSelector((state) => state.auth.sessionStatus === 'restoring')
  const roster = useOwnRoster()
  const contentRef = useRef<HTMLDivElement>(null)
  const wantedTab = params.get(TAB_PARAM) ?? ''
  const activeTab = OTHER_TABS.includes(wantedTab) ? wantedTab : CHARACTERS_TAB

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

  // The first tab is the usual one: it does not need to be in the address. Each tab keeps its choices there
  const openTab = (id: string) =>
    setParams((previous) => withValues(previous, { [TAB_PARAM]: id === CHARACTERS_TAB ? null : id }), {
      replace: true,
      preventScrollReset: true,
    })

  const isCatalogFailed = charactersStatus === 'failed' || rulesStatus === 'failed'
  const isRosterLoading = roster.canUse && (roster.status === 'idle' || roster.status === 'loading')
  const isReady = charactersStatus === 'succeeded' && rules !== null && !isSessionLoading && !isRosterLoading
  const entries = roster.canUse ? roster.entries : NO_ENTRIES
  const weapons = roster.canUse ? roster.weapons : NO_WEAPONS
  return (
    <div ref={contentRef} tabIndex={-1}>
      <h1>Confronti</h1>
      <p className="text-body-secondary">
        Due personaggi, due armi, due eco o due squadre fianco a fianco, dal catalogo o tuoi, ai livelli che vuoi tu. Le
        prove che fai qui non cambiano il roster.
      </p>
      {isCatalogFailed && (
        <ErrorState message={charactersError ?? rulesError ?? 'Impossibile caricare i dati.'} onRetry={retry} />
      )}
      {!isCatalogFailed && !isReady && <LoadingState size="page" />}
      {!isCatalogFailed && isReady && (
        <>
          {roster.canUse && roster.status === 'failed' && (
            <p>Il tuo roster non si può leggere in questo momento: qui c'è solo il catalogo.</p>
          )}
          {/* Only the open tab is drawn, so the other ones ask the server for nothing */}
          <Tabs
            label="Cosa confrontare"
            activeId={activeTab}
            onActivate={openTab}
            tabs={[
              {
                id: CHARACTERS_TAB,
                label: 'Personaggi',
                panel: activeTab === CHARACTERS_TAB && (
                  <CharacterComparison
                    characters={characters}
                    entries={entries}
                    ownWeapons={weapons}
                    rules={rules}
                  />
                ),
              },
              {
                id: WEAPONS_TAB,
                label: 'Armi',
                panel: activeTab === WEAPONS_TAB && (
                  <WeaponTab owned={weapons} characters={characters} entries={entries} rules={rules} />
                ),
              },
              {
                id: ECHOES_TAB,
                label: 'Eco',
                panel: activeTab === ECHOES_TAB && (
                  <EchoTab weapons={weapons} characters={characters} entries={entries} rules={rules} />
                ),
              },
              {
                id: TEAMS_TAB,
                label: 'Squadre',
                panel: activeTab === TEAMS_TAB && (
                  <TeamComparison
                    characters={characters}
                    entries={entries}
                    ownWeapons={weapons}
                    rules={rules}
                  />
                ),
              },
            ]}
          />
        </>
      )}
    </div>
  )
}

export default ComparePage
