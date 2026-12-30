import { Link } from 'react-router'
import { useAppSelector } from '../../app/hooks'
import { addCharacterPath, characterPath } from './paths'
import { useOwnRoster } from './useOwnRoster'

// On the page of a character of the public catalog (D154): the way to it in the roster, or to add it. Only for a user
// who has finished the guided setup; if the roster cannot be read there is no link, and the page works all the same.
function CatalogRosterLink({ characterId }: { characterId: string }) {
  const { canUse, status, entries } = useOwnRoster()
  const isSessionLoading = useAppSelector((state) => state.auth.sessionStatus === 'restoring')

  if (!canUse && !isSessionLoading) {
    return null
  }
  const isOwned = entries.some((entry) => entry.characterId === characterId)
  // The row keeps its height while the session and the roster arrive
  return (
    <p className="roster-link mb-0">
      {canUse &&
        status === 'succeeded' &&
        (isOwned ? (
          <Link to={characterPath(characterId)} className="btn btn-outline-light">
            Apri nel tuo roster
          </Link>
        ) : (
          <Link to={addCharacterPath(characterId)} className="btn btn-primary">
            Aggiungi al roster
          </Link>
        ))}
    </p>
  )
}

export default CatalogRosterLink
