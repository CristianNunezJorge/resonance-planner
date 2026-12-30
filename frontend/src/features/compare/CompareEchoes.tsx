import { Link } from 'react-router'
import ItemIcon from '../../components/ItemIcon'
import { formatStat, statName } from '../catalog/echoStats'
import { formatNumber } from '../catalog/format'
import { echoPath } from '../catalog/paths'
import Stars from '../catalog/Stars'
import type { EchoStats, StatCode, StatValue } from '../catalog/types'
import CompareTable, { CompareNumberRow, CompareRow, NoValue } from './CompareTable'
import type { EchoSide } from './echoChoice'

type Pair<T> = [T, T]

interface CompareEchoesProps {
  left: EchoSide
  right: EchoSide
  // The substats that count at the level of each echo
  substats: Pair<StatValue[]>
  // Null until they are calculated
  stats: [EchoStats | null, EchoStats | null]
  characterNames: Map<string, string>
}

// Cost, level and stats of the two echoes. A stat is in one row only when both have it: 22% of Crit. Rate and 44% of
// Crit. DMG cannot be compared
function CompareEchoes({ left, right, substats, stats, characterNames }: CompareEchoesProps) {
  const [first, second] = stats
  const isLoading = first === null || second === null

  return (
    <>
      <CompareTable
        caption={`${left.echo.name} e ${right.echo.name} a confronto`}
        heads={[
          <Head side={left} characterNames={characterNames} />,
          <Head side={right} characterNames={characterNames} />,
        ]}
      >
        <CompareRow label="Costo" cells={[left.echo.cost, right.echo.cost]} />
        <CompareRow label="Rarità" cells={[<Stars rarity={left.rarity} />, <Stars rarity={right.rarity} />]} />
        <CompareNumberRow label="Livello" values={[left.level, right.level]} format={formatNumber} />
        <StatRows title="Principale" values={[first?.mainStat, second?.mainStat]} isLoading={isLoading} />
        <StatRows title="Fissa" values={[first?.secondStat, second?.secondStat]} isLoading={isLoading} />
        {codesOf(substats.flat()).map((stat) => (
          <SubstatRow key={stat} stat={stat} substats={substats} stats={stats} />
        ))}
        <CompareNumberRow
          label="Qualità delle secondarie"
          values={[first?.quality ?? null, second?.quality ?? null]}
          format={(value) => `${value}%`}
          isLoading={isLoading}
        />
      </CompareTable>
      <p className="small text-body-secondary">
        La qualità dice quanto le secondarie sono vicine alle migliori possibili: 100% vuol dire cinque, tutte al massimo.
        Quelle che mancano valgono zero. Non dice se servono al personaggio: per quello guarda le sue statistiche qui sotto.
      </p>
    </>
  )
}

function codesOf(values: (StatValue | null | undefined)[]): StatCode[] {
  return [...new Set(values.flatMap((value) => value?.stat ?? []))]
}

interface StatRowsProps {
  title: string
  values: Pair<StatValue | null | undefined>
  isLoading: boolean
}

// One row if the two echoes have the same stat, otherwise one for each
function StatRows({ title, values, isLoading }: StatRowsProps) {
  const stats = codesOf(values)
  if (isLoading || stats.length === 0) {
    const cell = isLoading ? '…' : <NoValue />
    return <CompareRow label={title} cells={[cell, cell]} />
  }
  return stats.map((stat) => (
    <CompareNumberRow
      key={stat}
      label={
        <>
          {title}: <span lang="en">{statName(stat)}</span>
        </>
      }
      values={[valueOf(values[0], stat), valueOf(values[1], stat)]}
      format={(value) => formatStat({ stat, value })}
    />
  ))
}

function valueOf(value: StatValue | null | undefined, stat: StatCode): number | null {
  return value?.stat === stat ? value.value : null
}

interface SubstatRowProps {
  stat: StatCode
  substats: Pair<StatValue[]>
  stats: Pair<EchoStats | null>
}

function SubstatRow({ stat, substats, stats }: SubstatRowProps) {
  const isThis = (item: StatValue) => item.stat === stat
  const noteOf = (calculated: EchoStats | null) => {
    const quality = calculated?.substats.find(isThis)?.quality
    return quality === undefined ? undefined : `${quality}% del massimo`
  }
  return (
    <CompareNumberRow
      label={<span lang="en">{statName(stat)}</span>}
      values={[substats[0].find(isThis)?.value ?? null, substats[1].find(isThis)?.value ?? null]}
      format={(value) => formatStat({ stat, value })}
      notes={[noteOf(stats[0]), noteOf(stats[1])]}
    />
  )
}

function Head({ side, characterNames }: { side: EchoSide; characterNames: Map<string, string> }) {
  const { echo, own, isCustom } = side
  const origin = own ? `${characterNames.get(own.characterId) ?? own.characterId}, eco ${own.slot}` : 'Dal catalogo'
  return (
    <>
      <ItemIcon icon={echo.icon} />
      <Link to={echoPath(echo.id)} lang="en">
        {echo.name}
      </Link>
      <span className="compare-side">
        {origin}
        {isCustom && ', modificato'}
      </span>
    </>
  )
}

export default CompareEchoes
