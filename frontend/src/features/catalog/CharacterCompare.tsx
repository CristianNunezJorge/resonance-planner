import { useCallback, useEffect, useRef } from 'react'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import ErrorState from '../../components/ErrorState'
import LoadingState from '../../components/LoadingState'
import SelectField from '../../components/SelectField'
import { getBuild } from '../roster/rosterApi'
import { loadRoster } from '../roster/rosterSlice'
import { useOwnRoster } from '../roster/useOwnRoster'
import { getCharacter } from './catalogApi'
import { fetchCharacters } from './catalogSlice'
import { isSameCharacter, parseSideId, sideIdOf, type CompareSide } from './compare'
import CompareChain from './CompareChain'
import CompareMaterials from './CompareMaterials'
import CompareSkills from './CompareSkills'
import CompareStats from './CompareStats'
import type { CharacterDetail } from './types'
import { useCatalogDetail } from './useCatalogDetail'

// The two choices, as they are in the address: they can be missing, or written by hand
export interface CompareChoice {
  // The left side: the character of the user when it is in the roster, unless this asks for the one of the catalog
  isCatalogWanted: boolean
  // The right side: "changli" or "mio-changli"
  otherId: string
}

interface CharacterCompareProps {
  character: CharacterDetail
  choice: CompareChoice
  onChange: (choice: CompareChoice) => void
}

// The tab "Confronta" (D154): this character next to another one, or next to itself. Each side is the character of the
// user, with its levels, or the one of the catalog, with everything at the maximum
function CharacterCompare({ character, choice, onChange }: CharacterCompareProps) {
  const dispatch = useAppDispatch()
  const { characters, charactersStatus, charactersError } = useAppSelector((state) => state.catalog)
  const roster = useOwnRoster()
  const contentRef = useRef<HTMLDivElement>(null)
  const isRosterLoading = roster.canUse && (roster.status === 'idle' || roster.status === 'loading')
  const levels = new Map(
    roster.canUse ? roster.entries.map(({ characterId, currentLevel }) => [characterId, currentLevel]) : [],
  )
  const isOwned = levels.has(character.id)
  const leftId = sideIdOf(character.id, isOwned && !choice.isCatalogWanted)
  // Never the same side twice
  const mine = characters.filter(({ id }) => levels.has(id) && sideIdOf(id, true) !== leftId)
  const others = characters.filter(({ id }) => id !== leftId)
  const { characterId: otherCharacterId, isOwn } = parseSideId(choice.otherId)
  // A link to "mio-changli" opened by somebody without Changli shows the one of the catalog
  const rightId =
    isOwn && mine.some(({ id }) => id === otherCharacterId)
      ? choice.otherId
      : (others.find(({ id }) => id === otherCharacterId)?.id ?? '')

  useEffect(() => {
    void dispatch(fetchCharacters())
  }, [dispatch])

  // The "Riprova" button disappears with the error: the focus moves to the tab's content (WCAG 2.4.3)
  const retryFromContent = () => {
    contentRef.current?.focus()
    void dispatch(fetchCharacters())
  }

  // Next to itself the two sides swap, or the same one would be on both
  const changeVersion = (isCatalogWanted: boolean) => {
    const isNextToItself = parseSideId(rightId).characterId === character.id
    onChange({ isCatalogWanted, otherId: isNextToItself ? sideIdOf(character.id, isCatalogWanted) : rightId })
  }

  const isLoading = charactersStatus === 'idle' || charactersStatus === 'loading' || isRosterLoading
  const mineOptions = mine.map(({ id, name }) => ({
    value: sideIdOf(id, true),
    label: `${name} (dal tuo roster, livello ${levels.get(id)})`,
  }))
  return (
    <div ref={contentRef} tabIndex={-1}>
      {charactersStatus === 'failed' && (
        <ErrorState message={charactersError ?? 'Impossibile caricare i personaggi.'} onRetry={retryFromContent} />
      )}
      {charactersStatus !== 'failed' && isLoading && <LoadingState size="section" />}
      {charactersStatus === 'succeeded' && !isLoading && (
        <>
          <div className="compare-choice">
            {isOwned && (
              <SelectField
                id="compare-version"
                label={`Quale ${character.name}`}
                value={choice.isCatalogWanted ? 'catalogo' : 'roster'}
                onChange={(value) => changeVersion(value === 'catalogo')}
                options={[
                  { value: 'roster', label: `Dal tuo roster, livello ${levels.get(character.id)}` },
                  { value: 'catalogo', label: 'Dal catalogo, tutto al massimo' },
                ]}
              />
            )}
            <SelectField
              id="compare-with"
              label={isOwned ? 'Confronta con' : `Confronta ${character.name} con`}
              value={rightId}
              onChange={(otherId) => onChange({ ...choice, otherId })}
              options={[
                { value: '', label: 'Scegli un personaggio' },
                ...(mineOptions.length > 0 ? [{ label: 'I miei personaggi', options: mineOptions }] : []),
                {
                  label: 'Dal catalogo, tutto al massimo',
                  options: others.map(({ id, name }) => ({ value: id, label: name })),
                },
              ]}
            />
          </div>
          {roster.canUse && roster.status === 'failed' && (
            <p className="text-body-secondary">
              Il tuo roster non si può leggere in questo momento: qui ci sono solo i personaggi del catalogo.
            </p>
          )}
          {rightId !== '' && (
            <Comparison key={`${leftId} ${rightId}`} character={character} leftId={leftId} rightId={rightId} />
          )}
        </>
      )}
    </div>
  )
}

interface ComparisonProps {
  // The character of the page, already loaded
  character: CharacterDetail
  leftId: string
  rightId: string
}

function Comparison({ character, leftId, rightId }: ComparisonProps) {
  const dispatch = useAppDispatch()
  const token = useAppSelector((state) => state.auth.token)
  const resultRef = useRef<HTMLDivElement>(null)
  const loadSide = useCallback(
    async (sideId: string, signal: AbortSignal): Promise<CompareSide> => {
      const { characterId, isOwn } = parseSideId(sideId)
      const [detail, own] = await Promise.all([
        characterId === character.id ? character : getCharacter(characterId, signal),
        isOwn && token ? getBuild(token, characterId, signal) : null,
      ])
      return { detail, own }
    },
    [character, token],
  )
  const left = useCatalogDetail(leftId, loadSide)
  const right = useCatalogDetail(rightId, loadSide)
  const sides = [left, right]
  const failed = sides.filter(({ state }) => state.status === 'failed' || state.status === 'missing')

  // The "Riprova" button disappears with the error: the focus moves to the result (WCAG 2.4.3)
  const retryFailed = () => {
    resultRef.current?.focus()
    failed.forEach(({ retry }) => retry())
    // A character removed from the roster on another device: the fresh roster takes it away from the choices
    if ([leftId, rightId].some((id) => parseSideId(id).isOwn)) {
      void dispatch(loadRoster())
    }
  }

  return (
    <div ref={resultRef} tabIndex={-1}>
      {failed.length > 0 && <ErrorState message="Impossibile caricare il confronto." onRetry={retryFailed} />}
      {failed.length === 0 && sides.some(({ state }) => state.status === 'loading') && <LoadingState size="section" />}
      {left.state.status === 'ready' && right.state.status === 'ready' && (
        <Result left={left.state.detail} right={right.state.detail} />
      )}
    </div>
  )
}

function Result({ left, right }: { left: CompareSide; right: CompareSide }) {
  return (
    <>
      <CompareStats left={left} right={right} />
      <CompareChain left={left} right={right} />
      <CompareSkills left={left} right={right} />
      {/* The same character needs the same materials */}
      {!isSameCharacter({ left, right }) && <CompareMaterials left={left.detail} right={right.detail} />}
    </>
  )
}

export default CharacterCompare
