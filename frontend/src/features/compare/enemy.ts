import type { SelectOption } from '../../components/SelectField'
import type { Enemy } from '../catalog/types'
import { withValues } from './sideChoice'

// The enemy of the damage (D156), in the address like every choice: "nemico=100&resistenza=40"
const LEVEL_PARAM = 'nemico'
const RESISTANCE_PARAM = 'resistenza'

const DEFAULT_ENEMY: Enemy = { level: 90, resistance: 10 }
// The same limits of the server, except for the resistance: below this it does not go in the game
const MAX_LEVEL = 150
const LOWEST_RESISTANCE = -50
const RESISTANCE_STEP = 5
const RESISTANCE_COUNT = 31

const LEVELS = Array.from({ length: MAX_LEVEL }, (_, index) => index + 1)
const RESISTANCES = Array.from({ length: RESISTANCE_COUNT }, (_, index) => LOWEST_RESISTANCE + index * RESISTANCE_STEP)

export const ENEMY_LEVEL_OPTIONS = LEVELS.map((level): SelectOption => ({ value: `${level}`, label: `${level}` }))
export const RESISTANCE_OPTIONS = RESISTANCES.map((value): SelectOption => ({ value: `${value}`, label: `${value}%` }))

/** The enemy in the address, which can be written by hand: what is not in the lists counts as not chosen. */
export function readEnemy(params: URLSearchParams): Enemy {
  const find = (name: string, known: number[]) => known.find((value) => `${value}` === params.get(name))
  return {
    level: find(LEVEL_PARAM, LEVELS) ?? DEFAULT_ENEMY.level,
    resistance: find(RESISTANCE_PARAM, RESISTANCES) ?? DEFAULT_ENEMY.resistance,
  }
}

export function writeEnemy(params: URLSearchParams, { level, resistance }: Enemy): URLSearchParams {
  return withValues(params, {
    [LEVEL_PARAM]: level === DEFAULT_ENEMY.level ? null : `${level}`,
    [RESISTANCE_PARAM]: resistance === DEFAULT_ENEMY.resistance ? null : `${resistance}`,
  })
}
