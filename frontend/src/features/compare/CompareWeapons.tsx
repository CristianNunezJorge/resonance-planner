import { Link } from 'react-router'
import ItemIcon from '../../components/ItemIcon'
import { formatGameTerm, formatNumber, formatPercent } from '../catalog/format'
import { weaponPath } from '../catalog/paths'
import Stars from '../catalog/Stars'
import type { WeaponStatValues } from '../catalog/types'
import CompareTable, { CompareNumberRow, CompareRow, NoValue } from './CompareTable'
import { weaponSideLabel, type WeaponSide } from './weaponChoice'

interface CompareWeaponsProps {
  left: WeaponSide
  right: WeaponSide
  stats: [WeaponStatValues | null, WeaponStatValues | null]
  areStatsLoading: boolean
}

// Level, ATK and secondary stat of the two weapons. The secondary stats are in the same row only when they are the same
// one: 24% of Crit. Rate and 48% of Crit. DMG cannot be compared
function CompareWeapons({ left, right, stats, areStatsLoading }: CompareWeaponsProps) {
  const secondaryStats = [...new Set([left.weapon.secondaryStat, right.weapon.secondaryStat])]
  const secondaryOf = (side: WeaponSide, value: WeaponStatValues | null, stat: string | null) =>
    side.weapon.secondaryStat === stat ? (value?.secondary ?? null) : null
  const cellOf = (side: WeaponSide, value: WeaponStatValues | null, stat: string | null) => {
    if (areStatsLoading && side.weapon.secondaryStat === stat) {
      return '…'
    }
    const secondary = secondaryOf(side, value, stat)
    return secondary === null ? <NoValue /> : formatPercent(secondary)
  }

  return (
    <CompareTable
      caption={`${left.weapon.name} e ${right.weapon.name} a confronto`}
      heads={[<Head side={left} />, <Head side={right} />]}
    >
      <CompareNumberRow label="Livello" values={[left.level.level, right.level.level]} format={formatNumber} />
      <CompareNumberRow label="Affinamento" values={[left.refinement, right.refinement]} format={formatNumber} />
      <CompareNumberRow
        label="ATK"
        values={[stats[0]?.atk ?? null, stats[1]?.atk ?? null]}
        format={formatNumber}
        isLoading={areStatsLoading}
      />
      {secondaryStats.map((stat) =>
        secondaryStats.length === 1 ? (
          <CompareNumberRow
            key={stat}
            label={<SecondaryLabel stat={stat} />}
            values={[secondaryOf(left, stats[0], stat), secondaryOf(right, stats[1], stat)]}
            format={formatPercent}
            isLoading={areStatsLoading}
          />
        ) : (
          <CompareRow
            key={stat}
            label={<SecondaryLabel stat={stat} />}
            cells={[cellOf(left, stats[0], stat), cellOf(right, stats[1], stat)]}
          />
        ),
      )}
      <CompareRow
        label="Tipo"
        cells={[formatGameTerm(left.weapon.weaponType), formatGameTerm(right.weapon.weaponType)]}
      />
      <CompareRow
        label="Rarità"
        cells={[<Stars rarity={left.weapon.rarity} />, <Stars rarity={right.weapon.rarity} />]}
      />
    </CompareTable>
  )
}

function Head({ side }: { side: WeaponSide }) {
  return (
    <>
      <ItemIcon icon={side.weapon.icon} />
      <Link to={weaponPath(side.weapon.id)} lang="en">
        {side.weapon.name}
      </Link>
      <span className="compare-side">{weaponSideLabel(side)}</span>
    </>
  )
}

// The name alone would not be enough: ATK can be the secondary stat too
function SecondaryLabel({ stat }: { stat: string | null }) {
  return (
    <>
      Secondaria: <span lang="en">{stat}</span>
    </>
  )
}

export default CompareWeapons
