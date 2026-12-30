import type { ConditionalEffect, RotationRequest, StatCode } from '../../catalog/types'
import { wholeNumberOf, withValues, type SideKey } from '../sideChoice'

// The rotation of a side (D156): its moves in phases, each one with its own effects on. It is in the address like every
// choice: "a-fasi=2&a-mosse-1=5*2,echo-1&a-effetti-1=chain.3.1*2&a-bonus-1=ATK_PERCENT*20&a-durata=20"

export interface Phase {
  moves: RepeatedMove[]
  effects: ActiveEffect[]
  bonuses: WrittenBonus[]
}

export interface RepeatedMove {
  moveId: string
  times: number
}

export interface ActiveEffect {
  effectId: string
  stacks: number
}

/** A bonus written by the user: the code is a stat, or one of the kinds that are not stats. */
export interface WrittenBonus {
  code: BonusCode
  value: number
}

export interface Rotation {
  phases: Phase[]
  // How long it lasts, to know the damage of every second
  seconds: number | null
}

const DAMAGE_KINDS = ['AMPLIFICATION', 'DEF_IGNORE', 'RES_REDUCTION'] as const
type DamageKind = (typeof DAMAGE_KINDS)[number]
export type BonusCode = StatCode | DamageKind

export const WRITABLE_STATS: StatCode[] = [
  'ATK_PERCENT',
  'HP_PERCENT',
  'DEF_PERCENT',
  'ATK',
  'HP',
  'DEF',
  'CRIT_RATE',
  'CRIT_DMG',
  'ENERGY_REGEN',
]
export const WRITABLE_DAMAGE: StatCode[] = [
  'ALL_ELEMENTS_DMG',
  'BASIC_ATTACK_DMG',
  'HEAVY_ATTACK_DMG',
  'RESONANCE_SKILL_DMG',
  'RESONANCE_LIBERATION_DMG',
  'ECHO_SKILL_DMG',
  'COORDINATED_ATTACK_DMG',
  'OUTRO_SKILL_DMG',
]
export const WRITABLE_KINDS: Record<DamageKind, string> = {
  AMPLIFICATION: 'Amplificazione del danno',
  DEF_IGNORE: 'DEF del nemico ignorata',
  RES_REDUCTION: 'Resistenza tolta al nemico',
}

// The same limits of the server
export const MAX_PHASES = 8
export const MAX_MOVES = 40
export const MAX_TIMES = 99
export const MAX_BONUSES = 10
export const MAX_SECONDS = 600
const MAX_EFFECTS = 50
const MAX_STACKS = 999
const HIGHEST_BONUS = 10_000

const EMPTY_PHASE: Phase = { moves: [], effects: [], bonuses: [] }
const MOVE_ID = /^(echo-)?\d{1,3}$/
const EFFECT_ID = /^[\w.-]{1,80}$/
const BONUS_VALUE = /^\d{1,5}(\.\d{1,2})?$/

/** The rotation in the address, which can be written by hand: what is not possible counts as not chosen. */
export function readRotation(params: URLSearchParams, key: SideKey): Rotation {
  const count = Math.min(Math.max(wholeNumberOf(params.get(`${key}-fasi`)) ?? 1, 1), MAX_PHASES)
  const numbers = Array.from({ length: count }, (_, index) => index + 1)
  return {
    phases: numbers.map((number) => ({
      moves: pairsIn(params.get(`${key}-mosse-${number}`), MOVE_ID, MAX_TIMES)
        .slice(0, MAX_MOVES)
        .map(([moveId, times]) => ({ moveId, times })),
      effects: pairsIn(params.get(`${key}-effetti-${number}`), EFFECT_ID, MAX_STACKS)
        .slice(0, MAX_EFFECTS)
        .map(([effectId, stacks]) => ({ effectId, stacks })),
      bonuses: bonusesIn(params.get(`${key}-bonus-${number}`)),
    })),
    seconds: secondsOf(params.get(`${key}-durata`)),
  }
}

/** A duration in the address, null when it is not possible. */
export function secondsOf(text: string | null): number | null {
  const seconds = wholeNumberOf(text)
  return seconds !== null && seconds >= 1 && seconds <= MAX_SECONDS ? seconds : null
}

export function writeRotation(params: URLSearchParams, key: SideKey, { phases, seconds }: Rotation): URLSearchParams {
  const isOfRotation = new RegExp(`^${key}-(fasi|durata|(mosse|effetti|bonus)-\\d+)$`)
  const others = new URLSearchParams([...params].filter(([name]) => !isOfRotation.test(name)))
  const ofPhases = phases.flatMap(({ moves, effects, bonuses }, index) => [
    [`${key}-mosse-${index + 1}`, moves.map(({ moveId, times }) => pairText(moveId, times)).join(',')],
    [`${key}-effetti-${index + 1}`, effects.map(({ effectId, stacks }) => pairText(effectId, stacks)).join(',')],
    [`${key}-bonus-${index + 1}`, bonuses.map(({ code, value }) => `${code}*${value}`).join(',')],
  ])
  return withValues(others, {
    [`${key}-fasi`]: phases.length > 1 ? `${phases.length}` : null,
    ...Object.fromEntries(ofPhases),
    [`${key}-durata`]: seconds?.toString(),
  })
}

/** The rotation of a side also on another one: the same character has the same moves. */
export function copyRotation(params: URLSearchParams, from: SideKey, to: SideKey): URLSearchParams {
  return writeRotation(params, to, readRotation(params, from))
}

/** The next phase starts with the effects of the one before: they rarely end together with the moves. */
export function nextPhaseOf({ phases }: Rotation): Phase {
  return { ...(phases.at(-1) ?? EMPTY_PHASE), moves: [] }
}

export function hasMoves({ phases }: Rotation): boolean {
  return phases.some(({ moves }) => moves.length > 0)
}

/** What it counts, in a few words: "12 mosse, 2 fasi, 3 effetti accesi". The effects are null until they are known. */
export function summaryOf({ phases }: Rotation, available: ConditionalEffect[] | null): string {
  const count = phases.flatMap(({ moves }) => moves).reduce((total, { times }) => total + times, 0)
  const moves = count === 0 ? 'ogni mossa una volta' : count === 1 ? '1 mossa' : `${count} mosse`
  // The address can still have an effect of another weapon: once the ones of the character are known, it is left out
  const active = new Set(phases.flatMap((phase) => phase.effects.map(({ effectId }) => effectId)))
  const effects = available ? available.filter(({ id }) => active.has(id)).length : active.size
  return [
    moves,
    phases.length > 1 && `${phases.length} fasi`,
    effects > 0 && (effects === 1 ? '1 effetto acceso' : `${effects} effetti accesi`),
  ]
    .filter(Boolean)
    .join(', ')
}

/** Nothing is chosen yet. */
export function isEmpty(rotation: Rotation): boolean {
  const [first, ...others] = rotation.phases
  return (
    others.length === 0 && !hasMoves(rotation) && first.effects.length + first.bonuses.length === 0 && !rotation.seconds
  )
}

/** What the server calculates with. */
export function rotationRequestOf(rotation: Rotation): RotationRequest | null {
  if (isEmpty(rotation)) {
    return null
  }
  const { phases, seconds } = rotation
  return {
    phases: phases.map(({ bonuses, ...phase }) => ({
      ...phase,
      bonuses: bonuses.map(({ code, value }) =>
        isDamageKind(code) ? { kind: code, stat: null, value } : { kind: 'STAT', stat: code, value },
      ),
    })),
    seconds,
  }
}

export function isDamageKind(code: BonusCode): code is DamageKind {
  return DAMAGE_KINDS.some((kind) => kind === code)
}

/** "12,5" → 12.5; null when it is not a bonus that can be written. */
export function bonusValueOf(text: string): number | null {
  const value = text.trim().replace(',', '.')
  return BONUS_VALUE.test(value) && Number(value) > 0 && Number(value) <= HIGHEST_BONUS ? Number(value) : null
}

// "5*2,echo-1" → 5 twice and echo-1 once
function pairsIn(text: string | null, id: RegExp, max: number): [string, number][] {
  return (text?.split(',') ?? []).flatMap((item): [string, number][] => {
    const [name, count = '1'] = item.split('*')
    const times = wholeNumberOf(count)
    return id.test(name) && times !== null && times >= 1 && times <= max ? [[name, times]] : []
  })
}

function pairText(id: string, count: number): string {
  return count === 1 ? id : `${id}*${count}`
}

function bonusesIn(text: string | null): WrittenBonus[] {
  const known: BonusCode[] = [...WRITABLE_STATS, ...WRITABLE_DAMAGE, ...DAMAGE_KINDS]
  return (text?.split(',') ?? [])
    .flatMap((item): WrittenBonus[] => {
      const [name, amount = ''] = item.split('*')
      const code = known.find((other) => other === name)
      const value = bonusValueOf(amount)
      return code && value !== null ? [{ code, value }] : []
    })
    .slice(0, MAX_BONUSES)
}
