import type { CharacterSummary, EchoStatRules, GameRules } from '../catalog/types'
import type { OwnedWeapon, RosterEntry } from '../roster/types'
import { requestOf, type EchoSide } from './echoChoice'
import { useBuildStats } from './useBuildStats'
import { useWearer, type Wearer } from './useWearer'
import WearerFields from './WearerFields'
import WearerStats from './WearerStats'

interface EchoWearerProps {
  left: EchoSide
  right: EchoSide
  statRules: EchoStatRules
  weapons: OwnedWeapon[]
  characters: CharacterSummary[]
  entries: RosterEntry[]
  rules: GameRules
}

// How the stats of a character change with one echo or the other (D156)
function EchoWearer({ left, right, statRules, weapons, characters, entries, rules }: EchoWearerProps) {
  const wearer = useWearer(characters, entries, rules)
  // The percentages of ATK count also on the weapon: a character of the user has its own
  const weapon = wearer.isOwn ? weapons.find((item) => item.characterId === wearer.characterId) : undefined

  return (
    <section className="mb-4" aria-labelledby="wearer-title">
      <h2 id="wearer-title" className="h4 terminal-section-title">
        Su un personaggio
      </h2>
      <WearerFields wearer={wearer} characters={characters} entries={entries} rules={rules} />
      {wearer.characterId && (
        <Stats wearer={wearer} weapon={weapon} left={left} right={right} statRules={statRules} />
      )}
    </section>
  )
}

interface StatsProps {
  wearer: Wearer
  weapon: OwnedWeapon | undefined
  left: EchoSide
  right: EchoSide
  statRules: EchoStatRules
}

function Stats({ wearer, weapon, left, right, statRules }: StatsProps) {
  const buildOf = (side: EchoSide) => ({
    level: wearer.level.level,
    rank: wearer.rank,
    weapon: weapon ? { weaponId: weapon.weaponId, level: weapon.currentLevel, rank: weapon.currentRank } : null,
    echoes: [requestOf(side, statRules)],
  })
  const first = useBuildStats(wearer.characterId, buildOf(left))
  const second = useBuildStats(wearer.characterId, buildOf(right))

  return (
    <>
      <WearerStats
        caption="Le statistiche del personaggio con i due eco"
        heads={[<span lang="en">{left.echo.name}</span>, <span lang="en">{right.echo.name}</span>]}
        answers={[first, second]}
      />
      <p className="small text-body-secondary">
        {weapon ? 'Il personaggio con la sua arma e un eco solo' : 'Il personaggio senza arma, con un eco solo'}: qui non
        ci sono gli altri quattro eco, i bonus delle abilità e gli effetti di arma, set ed eco, che spesso valgono solo in
        certe condizioni.
      </p>
    </>
  )
}

export default EchoWearer
