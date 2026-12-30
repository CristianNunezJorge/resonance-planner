import { Link } from 'react-router'
import { useOwnRoster } from '../roster/useOwnRoster'
import { comparePath } from './paths'

// From the page of a character to the comparison (D156), with the character of the user if it is in the roster
function CompareLink({ characterId }: { characterId: string }) {
  const { canUse, entries } = useOwnRoster()
  const isOwn = canUse && entries.some((entry) => entry.characterId === characterId)

  return (
    <Link to={comparePath(characterId, isOwn)} className="btn btn-outline-light">
      Confronta
    </Link>
  )
}

export default CompareLink
