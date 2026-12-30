import { formatGameTerm, formatNumber } from '../catalog/format'
import Stars from '../catalog/Stars'
import type { BuildStats } from '../catalog/types'
import BuildStatRows from './BuildStatRows'
import { isSameCharacter } from './compare'
import CompareTable, { CompareNumberRow, CompareRow } from './CompareTable'
import { ElementBadge, SideHead, WornEchoes, WornWeapon } from './SideCells'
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
      heads={[<SideHead side={left} />, <SideHead side={right} />]}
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
          <CompareRow label="Arma" cells={[<WornWeapon side={left} />, <WornWeapon side={right} />]} />
          <CompareRow label="Eco" cells={[<WornEchoes side={left} />, <WornEchoes side={right} />]} />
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

export default CompareStats
