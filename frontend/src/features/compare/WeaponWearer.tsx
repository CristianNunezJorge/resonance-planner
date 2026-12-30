import { formatGameTerm } from '../catalog/format'
import type { CharacterSummary, GameRules } from '../catalog/types'
import type { RosterEntry } from '../roster/types'
import { useBuildStats } from './useBuildStats'
import { useWearer, type Wearer } from './useWearer'
import type { WeaponSide } from './weaponChoice'
import WearerFields from './WearerFields'
import WearerStats from './WearerStats'

interface WeaponWearerProps {
  left: WeaponSide
  right: WeaponSide
  characters: CharacterSummary[]
  entries: RosterEntry[]
  rules: GameRules
}

// How the stats of a character change with one weapon or the other (D156)
function WeaponWearer({ left, right, characters, entries, rules }: WeaponWearerProps) {
  const weaponType = left.weapon.weaponType
  const canShare = right.weapon.weaponType === weaponType
  const wearers = canShare ? characters.filter((character) => character.weaponType === weaponType) : []
  const wearer = useWearer(wearers, entries, rules)

  return (
    <section className="mb-4" aria-labelledby="wearer-title">
      <h2 id="wearer-title" className="h4 terminal-section-title">
        Su un personaggio
      </h2>
      {!canShare && (
        <p>
          Le due armi sono di tipo diverso ({formatGameTerm(weaponType)} e {formatGameTerm(right.weapon.weaponType)}):
          nessun personaggio può usarle entrambe.
        </p>
      )}
      {canShare && <WearerFields wearer={wearer} characters={wearers} entries={entries} rules={rules} />}
      {canShare && wearer.characterId && <Stats wearer={wearer} left={left} right={right} />}
    </section>
  )
}

function Stats({ wearer, left, right }: { wearer: Wearer; left: WeaponSide; right: WeaponSide }) {
  const buildOf = ({ weapon, level, rank, refinement }: WeaponSide) => ({
    level: wearer.level.level,
    rank: wearer.rank,
    weapon: { weaponId: weapon.id, level: level.level, rank, refinement },
    echoes: [],
  })
  const first = useBuildStats(wearer.characterId, buildOf(left))
  const second = useBuildStats(wearer.characterId, buildOf(right))

  return (
    <>
      <WearerStats
        caption="Le statistiche del personaggio con le due armi"
        heads={[<span lang="en">{left.weapon.name}</span>, <span lang="en">{right.weapon.name}</span>]}
        answers={[first, second]}
      />
      <p className="small text-body-secondary">
        Personaggio e arma da soli, senza eco e abilità. Dell'effetto dell'arma conta solo la parte sempre attiva: quella
        con una condizione no. Per il personaggio completo c'è la scheda Personaggi.
      </p>
    </>
  )
}

export default WeaponWearer
