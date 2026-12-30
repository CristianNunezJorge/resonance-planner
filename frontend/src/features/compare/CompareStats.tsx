import { Link } from 'react-router'
import CharacterAvatar from '../../components/CharacterAvatar'
import { formatGameTerm, formatNumber } from '../catalog/format'
import { catalogCharacterPath } from '../catalog/paths'
import Stars from '../catalog/Stars'
import type { BuildStats } from '../catalog/types'
import BuildStatRows from './BuildStatRows'
import { isSameCharacter, sideLabel } from './compare'
import CompareTable, { CompareNumberRow, CompareRow } from './CompareTable'
import type { EquippedSide } from './sideGear'

interface CompareStatsProps {
  left: EquippedSide
  right: EquippedSide
  // Null until the server calculates them
  builds: [BuildStats | null, BuildStats | null]
  isLoading: boolean
}

// Who the two are, what they wear and the stats they have with all of it
function CompareStats({ left, right, builds, isLoading }: CompareStatsProps) {
  const isSame = isSameCharacter({ left, right })
  return (
    <CompareTable
      caption={`${left.detail.name} e ${right.detail.name} a confronto`}
      heads={[<Head side={left} />, <Head side={right} />]}
    >
      <CompareNumberRow
        label="Livello"
        values={[left.level.level, right.level.level]}
        format={formatNumber}
      />
      <CompareNumberRow
        label="Catena"
        values={[left.chainNodes, right.chainNodes]}
        format={(nodes) => `${nodes} di ${left.detail.resonanceChain.length}`}
      />
      {left.gear && right.gear && (
        <>
          <CompareRow label="Arma" cells={[<Weapon side={left} />, <Weapon side={right} />]} />
          <CompareRow label="Eco" cells={[<Echoes side={left} />, <Echoes side={right} />]} />
        </>
      )}
      <BuildStatRows builds={builds} isLoading={isLoading} base={[left.stats, right.stats]} />
      {!isSame && (
        <>
          <CompareRow label="Elemento" cells={[<ElementBadge side={left} />, <ElementBadge side={right} />]} />
          <CompareRow
            label="Tipo di arma"
            cells={[formatGameTerm(left.detail.weaponType), formatGameTerm(right.detail.weaponType)]}
          />
          <CompareRow
            label="Rarità"
            cells={[<Stars rarity={left.detail.rarity} />, <Stars rarity={right.detail.rarity} />]}
          />
          <CompareRow
            label="Ruolo"
            cells={[<span lang="en">{left.detail.role}</span>, <span lang="en">{right.detail.role}</span>]}
          />
        </>
      )}
    </CompareTable>
  )
}

function Head({ side }: { side: EquippedSide }) {
  const { detail } = side
  return (
    <>
      <CharacterAvatar character={detail} />
      <Link to={catalogCharacterPath(detail.id)}>{detail.name}</Link>
      <span className="compare-side">{sideLabel(side)}</span>
    </>
  )
}

function ElementBadge({ side }: { side: EquippedSide }) {
  const { element } = side.detail
  return <span className={`badge element-${element.toLowerCase()}`}>{formatGameTerm(element)}</span>
}

function Weapon({ side: { gear } }: { side: EquippedSide }) {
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

function Echoes({ side: { gear } }: { side: EquippedSide }) {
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

export default CompareStats
