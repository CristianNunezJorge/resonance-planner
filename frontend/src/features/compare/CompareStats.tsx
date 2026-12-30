import { useEffect } from 'react'
import { Link } from 'react-router'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import CharacterAvatar from '../../components/CharacterAvatar'
import { useOwnRoster } from '../roster/useOwnRoster'
import { fetchWeapons } from '../catalog/catalogSlice'
import { isSameCharacter, sideLabel, type ComparePair, type CompareSide } from './compare'
import CompareTable, { CompareNumberRow, CompareRow, NoValue } from './CompareTable'
import { formatGameTerm, formatNumber } from '../catalog/format'
import { catalogCharacterPath } from '../catalog/paths'
import { STATS } from '../catalog/stats'
import Stars from '../catalog/Stars'

// Who the two are, their level, base stats and chain; weapon and echoes only when one of the two is of the user
function CompareStats({ left, right, areStatsLoading }: ComparePair & { areStatsLoading: boolean }) {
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
      {STATS.map(({ key, label }) => (
        <CompareNumberRow
          key={key}
          label={label}
          values={[left.stats?.[key] ?? null, right.stats?.[key] ?? null]}
          format={formatNumber}
          isLoading={areStatsLoading}
        />
      ))}
      <CompareNumberRow
        label="Catena"
        values={[left.chainNodes, right.chainNodes]}
        format={(nodes) => `${nodes} di ${left.detail.resonanceChain.length}`}
      />
      {(left.own || right.own) && (
        <>
          <CompareRow label="Arma usata" cells={[<UsedWeapon side={left} />, <UsedWeapon side={right} />]} />
          <CompareRow label="Eco" cells={[<Echoes side={left} />, <Echoes side={right} />]} />
        </>
      )}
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

function Head({ side }: { side: CompareSide }) {
  const { detail } = side
  return (
    <>
      <CharacterAvatar character={detail} />
      <Link to={catalogCharacterPath(detail.id)}>{detail.name}</Link>
      <span className="compare-side">{sideLabel(side)}</span>
    </>
  )
}

function ElementBadge({ side }: { side: CompareSide }) {
  const { element } = side.detail
  return <span className={`badge element-${element.toLowerCase()}`}>{formatGameTerm(element)}</span>
}

function UsedWeapon({ side }: { side: CompareSide }) {
  const dispatch = useAppDispatch()
  const catalog = useAppSelector((state) => state.catalog.weapons)
  const used = useOwnRoster().weapons.find(({ characterId }) => characterId === side.detail.id)
  const needsName = side.own !== null && used !== undefined

  useEffect(() => {
    if (needsName) {
      void dispatch(fetchWeapons())
    }
  }, [needsName, dispatch])

  if (!side.own) {
    return <NoValue />
  }
  if (!used) {
    return 'Nessuna'
  }
  // Missing while the weapons load, or if they cannot be read
  const name = catalog.find(({ id }) => id === used.weaponId)?.name
  return (
    <>
      {name ? <span lang="en">{name}</span> : 'Nome non disponibile'}
      <span className="compare-side">
        Livello {used.currentLevel}, affinamento {used.refinement}
      </span>
    </>
  )
}

function Echoes({ side }: { side: CompareSide }) {
  if (!side.own) {
    return <NoValue />
  }
  const { echoes } = side.own
  if (echoes.length === 0) {
    return 'Nessuno'
  }
  return (
    <>
      {echoes.length} di 5
      <span className="compare-side">Livelli {echoes.map(({ currentLevel }) => currentLevel).join(', ')}</span>
    </>
  )
}

export default CompareStats
