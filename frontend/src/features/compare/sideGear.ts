import type { SelectGroup } from '../../components/SelectField'
import type { BuildStatsRequest, CharacterDetail, EchoSummary, WeaponSummary } from '../catalog/types'
import { ECHO_SLOTS } from '../roster/build'
import type { OwnedWeapon } from '../roster/types'
import type { CompareSide } from './compare'
import { changeEcho, chooseEcho, echoSideId, readEcho, requestOf } from './echoChoice'
import type { EchoSide, EchoSources, EchoValues } from './echoChoice'
import { ownEchoId } from './paths'
import { withValues, type SideKey } from './sideChoice'
import { chosenWeapon, ownWeaponId, readWeapon, weaponGroups, weaponSideId, writeWeapon } from './weaponChoice'
import type { WeaponChoiceValues, WeaponSide } from './weaponChoice'

// The weapon and the five echoes of a character in the comparison (D156), all in the address: "a-arma", "a-eco-1". A
// character of the user starts with what it wears in the roster, one of the catalog with nothing

export interface SlotEcho extends EchoSide {
  // From 1 to 5: the first is the main one
  slot: number
  // An echo can belong to more than one set: this is the chosen one
  sonataId: string | null
}

export interface SideGear {
  weapon: WeaponSide | null
  // Only the slots with an echo
  echoes: SlotEcho[]
  // Something is not as at the start
  isCustom: boolean
}

/** A character of the comparison with what it wears; null while the gear is not known. */
export interface EquippedSide extends CompareSide {
  gear: SideGear | null
}

/** What is needed to read the gear from the address. */
export interface GearSources {
  weapons: WeaponSummary[]
  ownWeapons: OwnedWeapon[]
  echoes: EchoSources
}

// In the address an empty place has its own word: without it, a character of the user has the thing of the roster
const NOTHING = 'niente'

const weaponParam = (key: SideKey) => `${key}-arma`
const echoParam = (key: SideKey, slot: number) => `${key}-eco-${slot}`

export function readGear(params: URLSearchParams, key: SideKey, side: CompareSide, sources: GearSources): SideGear {
  const worn = gearIn(params, key, side, sources)
  const start = gearIn(new URLSearchParams(), key, side, sources)
  return { ...worn, isCustom: JSON.stringify(worn) !== JSON.stringify(start) }
}

function gearIn(params: URLSearchParams, key: SideKey, { detail, own }: CompareSide, sources: GearSources) {
  const { ownWeapons, echoes } = sources
  const ownWeapon = own ? ownWeapons.find(({ characterId }) => characterId === detail.id) : undefined
  const ownEchoes = own ? echoes.owned.filter(({ characterId }) => characterId === detail.id) : []
  return {
    weapon: readWeapon(
      params,
      weaponParam(key),
      weaponsOf(detail, sources),
      ownWeapons,
      echoes.rules,
      ownWeapon && ownWeaponId(ownWeapon),
    ),
    echoes: ECHO_SLOTS.flatMap((slot): SlotEcho[] => {
      const name = echoParam(key, slot)
      const ownEcho = ownEchoes.find((item) => item.slot === slot)
      const side = readEcho(params, name, echoes, ownEcho && ownEchoId(ownEcho))
      return side ? [{ ...side, slot, sonataId: sonataOf(params.get(`${name}-set`), side) }] : []
    }),
  }
}

// The set in the address, or the one of the roster; an echo of the catalog starts with its set when it has only one
function sonataOf(text: string | null, { echo, own }: EchoSide): string | null {
  if (text === NOTHING || echo.sonatas.some(({ id }) => id === text)) {
    return text === NOTHING ? null : text
  }
  return own ? own.sonataId : onlySonataOf(echo)
}

function onlySonataOf({ sonatas }: EchoSummary): string | null {
  return sonatas.length === 1 ? sonatas[0].id : null
}

function weaponsOf({ weaponType }: CharacterDetail, { weapons }: GearSources): WeaponSummary[] {
  return weapons.filter((weapon) => weapon.weaponType === weaponType)
}

/** The weapons that the character can use: the ones of the user first. */
export function gearWeaponGroups(detail: CharacterDetail, sources: GearSources): SelectGroup[] {
  return weaponGroups(weaponsOf(detail, sources), sources.ownWeapons).filter(({ options }) => options.length > 0)
}

export function changeGearWeapon(params: URLSearchParams, key: SideKey, choice: WeaponChoiceValues): URLSearchParams {
  return writeWeapon(params, weaponParam(key), choice.sideId === '' ? chosenWeapon(NOTHING) : choice)
}

/** Another echo in a slot, or none with an empty id. */
export function chooseGearEcho(params: URLSearchParams, key: SideKey, slot: number, sideId: string): URLSearchParams {
  const name = echoParam(key, slot)
  return withValues(chooseEcho(params, name, sideId || NOTHING), { [`${name}-set`]: null })
}

export function changeGearEcho(params: URLSearchParams, key: SideKey, slot: number, values: EchoValues) {
  return changeEcho(params, echoParam(key, slot), values)
}

export function changeGearSonata(params: URLSearchParams, key: SideKey, slot: number, sonataId: string) {
  return withValues(params, { [`${echoParam(key, slot)}-set`]: sonataId || NOTHING })
}

/** What a character can take from the other: everyone uses every echo, but only the weapons of its own type. */
export function gearToCopy({ detail }: EquippedSide, other: EquippedSide | null): Pick<SideGear, 'weapon' | 'echoes'> {
  const weapon = other?.gear?.weapon ?? null
  return {
    weapon: weapon?.weapon.weaponType === detail.weaponType ? weapon : null,
    echoes: other?.gear?.echoes ?? [],
  }
}

/** The echoes of the other character on this side, and its weapon if there is one: otherwise this side keeps its own. */
export function copyGear(
  params: URLSearchParams,
  key: SideKey,
  { weapon, echoes }: Pick<SideGear, 'weapon' | 'echoes'>,
): URLSearchParams {
  const withWeapon = weapon
    ? changeGearWeapon(params, key, {
        sideId: weaponSideId(weapon),
        level: weapon.level,
        refinement: weapon.refinement,
      })
    : params
  return ECHO_SLOTS.reduce((previous, slot) => {
    const worn = echoes.find((item) => item.slot === slot)
    const chosen = chooseGearEcho(previous, key, slot, worn ? echoSideId(worn) : '')
    return worn
      ? changeGearSonata(changeGearEcho(chosen, key, slot, worn), key, slot, worn.sonataId ?? '')
      : chosen
  }, withWeapon)
}

/** The echo that can be summoned: the one in the first slot. */
export function mainEchoOf({ gear }: EquippedSide): SlotEcho | undefined {
  return gear?.echoes.find(({ slot }) => slot === 1)
}

export function totalCostOf({ echoes }: SideGear): number {
  return echoes.reduce((total, { echo }) => total + echo.cost, 0)
}

/** What the server calculates with: without the gear, only skills and chain. */
export function buildRequestOf(side: EquippedSide, sources: GearSources | null): BuildStatsRequest {
  const { level, rank, gear, skillLevels, chainNodes } = side
  const weapon = gear?.weapon
  return {
    level: level.level,
    rank,
    weapon: weapon
      ? { weaponId: weapon.weapon.id, level: weapon.level.level, rank: weapon.rank, refinement: weapon.refinement }
      : null,
    echoes: sources && gear
      ? gear.echoes.map((echo) => ({
          ...requestOf(echo, sources.echoes.catalog.rules),
          slot: echo.slot,
          sonataId: echo.sonataId,
        }))
      : [],
    skills: Object.entries(skillLevels).map(([skillId, skillLevel]) => ({ skillId, level: skillLevel })),
    chainNodes,
  }
}
