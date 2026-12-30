import type { CountedBonus } from '../catalog/types'

// Who gives a bonus or an effect: "Arma · Ages of Harvest"
function BonusSourceLabel({ source, name, number }: Pick<CountedBonus, 'source' | 'name' | 'number'>) {
  const label = <span lang="en">{name}</span>
  switch (source) {
    case 'WEAPON':
      return <>Arma · {label}</>
    case 'SONATA':
      return (
        <>
          Set · {label}, {number} pezzi
        </>
      )
    case 'MAIN_ECHO':
      return <>Eco principale · {label}</>
    case 'MAIN_SKILL':
    case 'INHERENT_SKILL':
      return <>Abilità · {label}</>
    case 'STAT_BONUS':
      return 'Bonus alle statistiche'
    case 'CHAIN_NODE':
      return (
        <>
          Nodo {number} della catena · {label}
        </>
      )
  }
}

export default BonusSourceLabel
