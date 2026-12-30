import { useEffect } from 'react'
import { Link, useLocation } from 'react-router'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import CharacterAvatar from '../../components/CharacterAvatar'
import { useOwnRoster } from '../roster/useOwnRoster'
import { fetchWeapons } from './catalogSlice'
import { activeNodesOf, isSameCharacter, sideLabel, statsOf, type ComparePair, type CompareSide } from './compare'
import CompareTable, { CompareNumberRow, CompareRow, NoValue } from './CompareTable'
import { formatGameTerm, formatNumber } from './format'
import { catalogCharacterPath } from './paths'
import { STATS } from './stats'
import Stars from './Stars'

// Who the two are, their level, base stats and chain; weapon and echoes only when one of the two is of the user
function CompareStats({ left, right }: ComparePair) {
  const isSame = isSameCharacter({ left, right })
  const stats = [statsOf(left), statsOf(right)] as const
  return (
    <CompareTable
      caption={`${left.detail.name} e ${right.detail.name} a confronto`}
      heads={[<Head side={left} />, <Head side={right} isLink={!isSame} />]}
    >
      <CompareNumberRow
        label="Livello"
        values={[stats[0]?.level ?? null, stats[1]?.level ?? null]}
        format={formatNumber}
      />
      {STATS.map(({ key, label }) => (
        <CompareNumberRow
          key={key}
          label={label}
          values={[stats[0]?.[key] ?? null, stats[1]?.[key] ?? null]}
          format={formatNumber}
        />
      ))}
      <CompareNumberRow
        label="Catena"
        values={[activeNodesOf(left), activeNodesOf(right)]}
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

function Head({ side, isLink = false }: { side: CompareSide; isLink?: boolean }) {
  // The state has the filter of the list: "Torna ai personaggi" finds it also from the page of the other one
  const { state } = useLocation()
  const { detail } = side
  return (
    <>
      <CharacterAvatar character={detail} />
      {isLink ? (
        <Link to={catalogCharacterPath(detail.id)} state={state}>
          {detail.name}
        </Link>
      ) : (
        detail.name
      )}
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
