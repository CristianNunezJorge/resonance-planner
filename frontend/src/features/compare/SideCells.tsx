import { Link } from 'react-router'
import CharacterAvatar from '../../components/CharacterAvatar'
import { formatGameTerm } from '../catalog/format'
import { catalogCharacterPath } from '../catalog/paths'
import { sideLabel } from './compare'
import type { EquippedSide } from './sideGear'

/** The head of a column: who the character is, and where its values come from. */
export function SideHead({ side }: { side: EquippedSide }) {
  const { detail } = side
  return (
    <>
      <CharacterAvatar character={detail} />
      <Link to={catalogCharacterPath(detail.id)}>{detail.name}</Link>
      <span className="compare-side">{sideLabel(side)}</span>
    </>
  )
}

export function ElementBadge({ side }: { side: EquippedSide }) {
  const { element } = side.detail
  return <span className={`badge element-${element.toLowerCase()}`}>{formatGameTerm(element)}</span>
}

export function WornWeapon({ side: { gear } }: { side: EquippedSide }) {
  if (!gear?.weapon) {
    return 'Nessuna'
  }
  const { weapon, level, refinement } = gear.weapon
  return (
    <>
      <span lang="en">{weapon.name}</span>
      <span className="compare-side">
        Livello {level.level}, affinamento {refinement}
      </span>
    </>
  )
}

export function WornEchoes({ side: { gear } }: { side: EquippedSide }) {
  if (!gear || gear.echoes.length === 0) {
    return 'Nessuno'
  }
  return (
    <>
      {gear.echoes.length} di 5
      <span className="compare-side" lang="en">
        {gear.echoes.map(({ echo }) => echo.name).join(', ')}
      </span>
    </>
  )
}
