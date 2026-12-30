import type { GameRules } from '../catalog/types'
import { isAscensionCap } from '../progress/levels'
import type { LevelDraft } from '../progress/types'

/** What the user chose for a side; null = as in the roster, or at the maximum for the catalog. */
export interface SideChoice {
  // "changli" or "mio-changli" (sideIdOf), empty when nobody is chosen yet
  sideId: string
  level: LevelDraft | null
  chainNodes: number | null
  // One level for each skill that has levels, in the order of the character
  skillLevels: number[] | null
}

/** The two teams of the comparison. */
export type TeamKey = 'a' | 'b'

/** The three members of a team: the first one of the second team is "b1". */
export type MemberKey = `${TeamKey}${1 | 2 | 3}`

/** The sides, as the address names them: "?a=jinhsi&a-livello=78&b=mio-jinhsi", or "?a1=jinhsi&a2=verina". */
export type SideKey = 'a' | 'b' | MemberKey

const ASCENDED = 'asceso'
const WHOLE_NUMBER = /^\d{1,3}$/

/** The choice in the address: it can be written by hand, so what is not possible counts as not chosen. */
export function readSide(params: URLSearchParams, key: SideKey, rules: GameRules): SideChoice {
  const levels = params.get(`${key}-abilita`)?.split(',').map(wholeNumberOf)
  return {
    sideId: params.get(key) ?? '',
    level: levelOf(params.get(`${key}-livello`), rules),
    chainNodes: wholeNumberOf(params.get(`${key}-catena`)),
    skillLevels: levels?.every((level) => level !== null) ? levels : null,
  }
}

export function writeSide(params: URLSearchParams, key: SideKey, choice: SideChoice): URLSearchParams {
  const { level } = choice
  const values = {
    [key]: choice.sideId,
    [`${key}-livello`]: level && levelText(level),
    [`${key}-catena`]: choice.chainNodes?.toString(),
    [`${key}-abilita`]: choice.skillLevels?.join(','),
  }
  return withValues(params, values)
}

/** The address with another character on a side, or the same one from the start: every other choice of the side leaves. */
export function chooseSide(params: URLSearchParams, key: SideKey, sideId: string): URLSearchParams {
  const others = [...params].filter(([name]) => !name.startsWith(`${key}-`))
  return withValues(new URLSearchParams(others), { [key]: sideId })
}

/** The address with these values; the ones that are empty leave it. */
export function withValues(params: URLSearchParams, values: Record<string, string | null | undefined>) {
  const next = new URLSearchParams(params)
  Object.entries(values).forEach(([name, value]) => (value ? next.set(name, value) : next.delete(name)))
  return next
}

/** The opposite of levelOf. */
export function levelText({ level, ascended }: LevelDraft): string {
  return `${level}${ascended ? `-${ASCENDED}` : ''}`
}

export function wholeNumberOf(text: string | null): number | null {
  return text !== null && WHOLE_NUMBER.test(text) ? Number(text) : null
}

// "78", or "80-asceso" at a level where an ascension is needed and is done
export function levelOf(text: string | null, rules: GameRules): LevelDraft | null {
  const [number = null, ascended] = text?.split('-') ?? []
  const level = wholeNumberOf(number)
  if (level === null || level < 1 || level > rules.maxLevel) {
    return null
  }
  return { level, ascended: ascended === ASCENDED && isAscensionCap(level, rules) }
}
