import { useEffect } from 'react'
import { Link } from 'react-router'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { addCharacterPath, characterPath } from './paths'
import { loadRoster } from './rosterSlice'

// On the page of a character of the public catalog (D154): the way to it in the roster, or to add it. Only for a user
// who has finished the guided setup; if the roster cannot be read there is no link, and the page works all the same.
function CatalogRosterLink({ characterId }: { characterId: string }) {
  const dispatch = useAppDispatch()
  const canUseRoster = useAppSelector((state) => state.auth.user?.onboardingCompleted === true)
  const { status, entries } = useAppSelector((state) => state.roster)

  useEffect(() => {
    if (canUseRoster && status === 'idle') {
      void dispatch(loadRoster())
    }
  }, [canUseRoster, status, dispatch])

  if (!canUseRoster) {
    return null
  }
  const isOwned = entries.some((entry) => entry.characterId === characterId)
  // The row keeps its height while the roster arrives
  return (
    <p className="roster-link mb-0">
      {status === 'succeeded' &&
        (isOwned ? (
          <Link to={characterPath(characterId)} className="btn btn-outline-light">
            Nel tuo roster: apri gli obiettivi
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
