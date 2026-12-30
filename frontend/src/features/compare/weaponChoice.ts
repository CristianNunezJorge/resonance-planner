import type { SelectGroup } from '../../components/SelectField'
import { formatGameTerm, formatStars } from '../catalog/format'
import { WEAPON_TYPES } from '../catalog/options'
import type { GameRules, WeaponSummary } from '../catalog/types'
import { draftOf, rankOf } from '../progress/levels'
import type { LevelDraft } from '../progress/types'
import type { OwnedWeapon } from '../roster/types'
import { REFINEMENTS, rulesForWeapon } from '../roster/weapons'
import { levelOf, levelText, wholeNumberOf, withValues } from './sideChoice'

/** What the user chose for a weapon (D156); null = as in the roster, or for the catalog maximum level, refinement 1. */
export interface WeaponChoiceValues {
  // "ages-of-harvest" or "mia-12-ages-of-harvest", empty when nothing is chosen yet
  sideId: string
  level: LevelDraft | null
  refinement: number | null
}

/** One of the two weapons to compare, with every value decided. */
export interface WeaponSide {
  weapon: WeaponSummary
  // The copy of the user, if it is one
  own: OwnedWeapon | null
  // The levels that this weapon can have
  rules: GameRules
  level: LevelDraft
  rank: number
  refinement: number
  isCustom: boolean
}

// The same weapon can be owned more than once, so the number of the copy is there too; with the name of the weapon, who
// does not have that copy sees the weapon of the catalog
const OWN_WEAPON = /^mia-(\d+)-(.+)$/

export function ownWeaponId({ id, weaponId }: OwnedWeapon): string {
  return `mia-${id}-${weaponId}`
}

export function chosenWeapon(sideId: string): WeaponChoiceValues {
  return { sideId, level: null, refinement: null }
}

/**
 * The weapon in the address, or null when there is none or it does not exist: it can be written by hand.
 *
 * @param name the name of its parameter, like "arma-a": the ones of its values start with it
 * @param startId the weapon when the address says nothing
 */
export function readWeapon(
  params: URLSearchParams,
  name: string,
  weapons: WeaponSummary[],
  owned: OwnedWeapon[],
  gameRules: GameRules,
  startId = '',
): WeaponSide | null {
  const text = params.get(name) ?? startId
  const [, copyId, ownWeapon] = OWN_WEAPON.exec(text) ?? []
  const weaponId = ownWeapon ?? text
  const weapon = weapons.find(({ id }) => id === weaponId)
  if (!weapon) {
    return null
  }
  const own = owned.find((item) => String(item.id) === copyId && item.weaponId === weaponId) ?? null
  const rules = rulesForWeapon(gameRules, weapon)
  const startLevel = own
    ? draftOf(own.currentLevel, own.currentRank, rules)
    : { level: rules.maxLevel, ascended: false }
  const startRefinement = own?.refinement ?? REFINEMENTS[0]
  const level = levelOf(params.get(`${name}-livello`), rules) ?? startLevel
  const wanted = wholeNumberOf(params.get(`${name}-affinamento`))
  const refinement = wanted !== null && REFINEMENTS.includes(wanted) ? wanted : startRefinement
  const isCustom =
    level.level !== startLevel.level || level.ascended !== startLevel.ascended || refinement !== startRefinement
  return { weapon, own, rules, level, rank: rankOf(level, rules), refinement, isCustom }
}

export function writeWeapon(params: URLSearchParams, name: string, choice: WeaponChoiceValues): URLSearchParams {
  return withValues(params, {
    [name]: choice.sideId,
    [`${name}-livello`]: choice.level && levelText(choice.level),
    [`${name}-affinamento`]: choice.refinement?.toString(),
  })
}

export function weaponSideId({ weapon, own }: WeaponSide): string {
  return own ? ownWeaponId(own) : weapon.id
}

export function weaponSideLabel({ own, isCustom }: WeaponSide): string {
  return `${own ? 'Tua' : 'Dal catalogo'}${isCustom ? ', modificata' : ''}`
}

/** The weapons to choose from: first the ones of the user, then the catalog by type. */
export function weaponGroups(weapons: WeaponSummary[], owned: OwnedWeapon[]): SelectGroup[] {
  const known = new Map(weapons.map((weapon) => [weapon.id, weapon]))
  const own = {
    label: 'Le mie armi',
    options: owned.flatMap((item) => {
      const weapon = known.get(item.weaponId)
      const values = `livello ${item.currentLevel}, affinamento ${item.refinement}`
      return weapon ? [{ value: ownWeaponId(item), label: `${weapon.name} (${values})`, icon: weapon.icon }] : []
    }),
  }
  const catalog = WEAPON_TYPES.map((type) => ({
    label: formatGameTerm(type),
    options: weapons
      .filter(({ weaponType }) => weaponType === type)
      .map(({ id, name, rarity, icon }) => ({ value: id, label: `${name} (${formatStars(rarity)})`, icon })),
  }))
  return own.options.length > 0 ? [own, ...catalog] : catalog
}
