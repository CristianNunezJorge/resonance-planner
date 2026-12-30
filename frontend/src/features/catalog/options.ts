import type { SelectOption } from '../../components/SelectField'
import { formatGameTerm } from './format'
import { weaponTypeIcon } from './icons'
import type { GameElement, WeaponType } from './types'

export const ELEMENTS: GameElement[] = ['AERO', 'ELECTRO', 'FUSION', 'GLACIO', 'HAVOC', 'SPECTRO']
export const WEAPON_TYPES: WeaponType[] = ['BROADBLADE', 'GAUNTLETS', 'PISTOLS', 'RECTIFIER', 'SWORD']

/** The options of a filter: "all" first, then the terms of the game. */
export function optionsOf(allLabel: string, codes: string[]): SelectOption[] {
  return [{ value: '', label: allLabel }, ...codes.map((code) => ({ value: code, label: formatGameTerm(code) }))]
}

/** The same for the types of weapon, which have an icon. */
export function weaponTypeOptions(allLabel: string): SelectOption[] {
  const types = WEAPON_TYPES.map((type) => ({ value: type, label: formatGameTerm(type), icon: weaponTypeIcon(type) }))
  return [{ value: '', label: allLabel }, ...types]
}

/** The things of the game as options, with their icon. */
export function namedOptions(things: { id: string; name: string; icon: string | null }[]): SelectOption[] {
  return things.map(({ id, name, icon }) => ({ value: id, label: name, icon }))
}

/** The value if it is one of the known ones, or "" (all): an address can be written by hand. */
export function knownOr<T extends string>(value: string, known: readonly T[]): T | '' {
  return known.find((item) => item === value) ?? ''
}
