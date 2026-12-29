import type { CharacterSummary, GameRules, WeaponSummary, WeaponType } from '../catalog/types'
import type { OwnedWeapon, RosterEntry } from './types'

// Pure functions about the weapons of the user (D145, D149). The server checks everything again

export const REFINEMENTS = [1, 2, 3, 4, 5]

/**
 * The rules of the levels for a weapon: the ascensions are at the same levels of the characters, but the weapons with 1
 * and 2 stars stop at 70, so they have fewer. The functions and the pickers of the levels work with these too.
 */
export function rulesForWeapon(rules: GameRules, weapon: WeaponSummary | undefined): GameRules {
  const maxLevel = weapon?.maxLevel ?? rules.maxLevel
  return { ...rules, maxLevel, ascensionLevels: rules.ascensionLevels.filter((level) => level < maxLevel) }
}

/** The weapons of a type ("" = every type) with this text in the name. */
export function filterWeapons(weapons: WeaponSummary[], text: string, weaponType: WeaponType | ''): WeaponSummary[] {
  const typed = text.trim().toLowerCase()
  return weapons.filter(
    (weapon) => weapon.name.toLowerCase().includes(typed) && (weaponType === '' || weapon.weaponType === weaponType),
  )
}

/** The characters of the roster that could use this weapon: right type, and no other weapon (one each, D145). */
export function possibleUsers(
  weapon: WeaponSummary | undefined,
  // The copy that is changing: its character stays in the list
  ownedId: number | null,
  characters: CharacterSummary[],
  entries: RosterEntry[],
  owned: OwnedWeapon[],
): CharacterSummary[] {
  const inRoster = new Set(entries.map((entry) => entry.characterId))
  const busy = new Set(owned.filter((item) => item.id !== ownedId).map((item) => item.characterId))
  return characters.filter(
    (character) =>
      inRoster.has(character.id) && !busy.has(character.id) && character.weaponType === weapon?.weaponType,
  )
}

/** "5 stelle", "1 stella". */
export function formatStars(rarity: number): string {
  return rarity === 1 ? '1 stella' : `${rarity} stelle`
}
