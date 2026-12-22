import { Link, useParams } from 'react-router'
import { useAppSelector } from '../../app/hooks'
import EmptyState from '../../components/EmptyState'
import ErrorState from '../../components/ErrorState'
import LoadingState from '../../components/LoadingState'
import { usePageTitle } from '../../components/usePageTitle'
import CharacterEditor from './CharacterEditor'
import { ROSTER_PATH } from './paths'
import RefreshStatus from './RefreshStatus'
import { useRosterData } from './useRosterData'

// The page of a character of the roster (D149): levels, skills, echoes and chain, and what is still missing for them
function CharacterPage() {
  const { characterId = '' } = useParams()
  const { characters, rules, failure, retry } = useRosterData()
  const entry = useAppSelector((state) => state.roster.entries.find((item) => item.characterId === characterId))
  const character = characters.find((item) => item.id === characterId)
  const isMissing = rules !== null && (!entry || !character)
  const title = isMissing ? 'Personaggio non trovato' : (character?.name ?? 'Personaggio')
  usePageTitle(title)

  return (
    <section>
      <p className="mb-2">
        <Link to={ROSTER_PATH}>← Torna al roster</Link>
      </p>
      <h1>{title}</h1>
      {failure !== null && <ErrorState message={failure} onRetry={retry} />}
      {failure === null && rules === null && <LoadingState size="page" />}
      {failure === null && isMissing && <EmptyState message="Questo personaggio non è nel tuo roster." />}
      {failure === null && rules !== null && entry && character && (
        <>
          <RefreshStatus />
          <CharacterEditor key={characterId} character={character} entry={entry} rules={rules} />
        </>
      )}
    </section>
  )
}

export default CharacterPage
