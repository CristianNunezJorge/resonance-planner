import type { SelectGroup } from '../../components/SelectField'
import { echoGroups, mainStatsOf, raritiesOf, substatCount, valuesOf } from '../catalog/echoStats'
import type { EchoStatRules, EchoStatsRequest, EchoSummary, GameRules, StatCode, StatValue } from '../catalog/types'
import type { EchoCatalog } from '../catalog/useEchoCatalog'
import type { OwnedEcho } from '../roster/types'
import { ownEchoId } from './paths'
import { wholeNumberOf, withValues } from './sideChoice'

/** The values of an echo that can be changed in the comparison (D156). */
export interface EchoValues {
  rarity: number
  level: number
  mainStat: StatCode | null
  // All the written ones, also those that the level does not allow yet
  substats: StatValue[]
}

/** One of the two echoes to compare, with every value decided. */
export interface EchoSide extends EchoValues {
  echo: EchoSummary
  // The one of the user, if it is one
  own: OwnedEcho | null
  // Something is not as in the roster or in the catalog
  isCustom: boolean
}

/** What is needed to read an echo from the address. */
export interface EchoSources {
  catalog: EchoCatalog
  owned: OwnedEcho[]
  rules: GameRules
}

const OWN_ECHO = /^mio-(.+?)-([1-5])-(.+)$/
// An empty value would leave the address: this one says that the user wants none
const NONE = 'nessuna'

export function maxLevelOf(rules: GameRules, rarity: number): number {
  return rules.echoMaxLevels?.[rarity] ?? 0
}

/**
 * The echo in the address, or null when there is none or it does not exist: it can be written by hand.
 *
 * @param name the name of its parameter, like "eco-a": the ones of its values start with it
 * @param startId the echo when the address says nothing
 */
export function readEcho(
  params: URLSearchParams,
  name: string,
  sources: EchoSources,
  startId = '',
): EchoSide | null {
  const { catalog, owned, rules } = sources
  const text = params.get(name) ?? startId
  const own = owned.find((item) => ownEchoId(item) === text) ?? null
  const echoId = OWN_ECHO.exec(text)?.[3] ?? text
  const echo = catalog.echoes.find(({ id }) => id === echoId)
  if (!echo) {
    return null
  }
  const start = startOf(echo, own, rules)
  const wantedRarity = wholeNumberOf(params.get(`${name}-rarita`))
  const rarity = wantedRarity !== null && raritiesOf(echo).includes(wantedRarity) ? wantedRarity : start.rarity
  const wantedLevel = wholeNumberOf(params.get(`${name}-livello`)) ?? start.level
  const values = {
    rarity,
    level: Math.min(wantedLevel, maxLevelOf(rules, rarity)),
    mainStat: mainStatOf(params.get(`${name}-principale`), echo, catalog.rules) ?? start.mainStat,
    substats: substatsOf(params.get(`${name}-secondarie`), catalog.rules) ?? start.substats,
  }
  if (params.get(`${name}-principale`) === NONE) {
    values.mainStat = null
  }
  return { echo, own, ...values, isCustom: JSON.stringify(values) !== JSON.stringify(start) }
}

// The echo as it is in the roster, or the one of the catalog at its maximum, without stats: they are random
function startOf(echo: EchoSummary, own: OwnedEcho | null, rules: GameRules): EchoValues {
  if (own) {
    const { rarity, level, mainStat, substats } = own
    return { rarity, level, mainStat, substats: substats.map(({ stat, value }) => ({ stat, value })) }
  }
  return { rarity: echo.maxRarity, level: maxLevelOf(rules, echo.maxRarity), mainStat: null, substats: [] }
}

function mainStatOf(text: string | null, echo: EchoSummary, rules: EchoStatRules): StatCode | null {
  return text !== null && mainStatsOf(rules, echo.cost).includes(text) ? text : null
}

// "CRIT_RATE:10.5,ATK:50"; null when it is missing or when something in it does not exist in the game
function substatsOf(text: string | null, rules: EchoStatRules): StatValue[] | null {
  if (text === null) {
    return null
  }
  if (text === NONE) {
    return []
  }
  const substats = text.split(',').map((item) => {
    const [stat, value] = item.split(':')
    return { stat, value: Number(value) }
  })
  const isPossible = substats.every(({ stat, value }) => valuesOf(rules, stat).includes(value))
  const areDifferent = new Set(substats.map(({ stat }) => stat)).size === substats.length
  return isPossible && areDifferent ? substats : null
}

/** The address with another echo, as it is in the roster or in the catalog. */
export function chooseEcho(params: URLSearchParams, name: string, sideId: string): URLSearchParams {
  return withValues(params, {
    [name]: sideId,
    [`${name}-rarita`]: null,
    [`${name}-livello`]: null,
    [`${name}-principale`]: null,
    [`${name}-secondarie`]: null,
  })
}

/** The address with the same echo and other values. */
export function changeEcho(params: URLSearchParams, name: string, values: EchoValues): URLSearchParams {
  return withValues(params, {
    [`${name}-rarita`]: String(values.rarity),
    [`${name}-livello`]: String(values.level),
    [`${name}-principale`]: values.mainStat ?? NONE,
    [`${name}-secondarie`]: values.substats.map(({ stat, value }) => `${stat}:${value}`).join(',') || NONE,
  })
}

export function echoSideId({ echo, own }: EchoSide): string {
  return own ? ownEchoId(own) : echo.id
}

/** What the server calculates with: only the substats that the level allows. */
export function requestOf(side: EchoSide, rules: EchoStatRules): EchoStatsRequest {
  return {
    echoId: side.echo.id,
    rarity: side.rarity,
    level: side.level,
    mainStat: side.mainStat,
    substats: side.substats.slice(0, substatCount(rules, side.rarity, side.level)),
  }
}

/** The echoes to choose from: first the ones of the user, then the catalog by cost. */
export function echoSideGroups({ catalog, owned }: EchoSources, characterNames: Map<string, string>): SelectGroup[] {
  const known = new Map(catalog.echoes.map((echo) => [echo.id, echo]))
  const own = {
    label: 'I miei eco',
    options: owned.flatMap((item) => {
      const echo = known.get(item.echoId)
      const wearer = `${characterNames.get(item.characterId) ?? item.characterId}, eco ${item.slot}`
      return echo ? [{ value: ownEchoId(item), label: `${echo.name} (${wearer})`, icon: echo.icon }] : []
    }),
  }
  const groups = echoGroups(catalog.echoes)
  return own.options.length > 0 ? [own, ...groups] : groups
}
