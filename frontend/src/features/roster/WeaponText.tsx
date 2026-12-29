import { formatGameTerm, formatStars } from '../catalog/format'
import type { GameRules, WeaponSummary } from '../catalog/types'
import { describeGoal } from './format'
import type { OwnedWeapon } from './types'
import { rulesForWeapon } from './weapons'

interface WeaponTextProps {
  owned: OwnedWeapon
  // Missing only if the catalog changed
  weapon: WeaponSummary | undefined
  rules: GameRules
}

// Type, stars, refinement and goal of a weapon of the user
function WeaponText({ owned, weapon, rules }: WeaponTextProps) {
  return (
    <>
      <p className="small text-body-secondary mb-1">
        {weapon && `${formatGameTerm(weapon.weaponType)} · ${formatStars(weapon.rarity)} · `}Affinamento{' '}
        {owned.refinement}
      </p>
      <p className="mb-1">{describeGoal(owned, rulesForWeapon(rules, weapon))}</p>
    </>
  )
}

export default WeaponText
