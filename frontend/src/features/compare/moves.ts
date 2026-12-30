import { formatGameTerm } from '../catalog/format'
import type { GameElement, MoveDamage, MoveIncrease, SkillType } from '../catalog/types'
import type { EquippedSide } from './sideGear'

// In the order of the game: the skills that have moves
const SKILLS_WITH_MOVES: SkillType[] = [
  'NORMAL_ATTACK',
  'RESONANCE_SKILL',
  'FORTE_CIRCUIT',
  'RESONANCE_LIBERATION',
  'INTRO_SKILL',
  'OUTRO_SKILL',
]

/** The moves of a skill of a character. */
export interface SideMoves {
  side: EquippedSide
  // Null when they are not known: on their way, or impossible to calculate
  moves: MoveDamage[] | null
  areMovesLoading: boolean
}

/** The skills that have moves for at least one of these characters; null is the main echo. */
export function skillsOf(moves: MoveDamage[]): (SkillType | null)[] {
  return [...SKILLS_WITH_MOVES, null].filter((skill) => moves.some((move) => move.skill === skill))
}

export function skillTitle(skill: SkillType | null): string {
  return skill ? formatGameTerm(skill) : 'Eco principale'
}

/** What to compare: the average for the damage, the only value for healing and shields. */
export function valueOf(move: MoveDamage | undefined): number | null {
  return move?.average ?? move?.amount ?? null
}

/** The type of attack, or what the move does when it deals no damage: "Heavy Attack", "Cura". */
export function describeMove({ kind, attack, coordinated, element }: MoveDamage, ownElement: GameElement): string {
  switch (kind) {
    case 'DAMAGE':
      return [
        formatGameTerm(attack ?? ''),
        coordinated && 'Coordinated Attack',
        element !== null && element !== ownElement && formatGameTerm(element),
      ]
        .filter(Boolean)
        .join(' · ')
    case 'HEALING':
      return 'Cura'
    case 'SHIELD':
      return 'Scudo'
    case 'NOT_COUNTED':
      return 'Dipende dal combattimento'
  }
}

/** "9.79%*4+39.15%" → "9,79% × 4 + 39,15%", without breaking a line before the times of a hit. */
export function formatMultiplier(multiplier: string): string {
  return multiplier.replaceAll('.', ',').replaceAll('*', '\u00a0×\u00a0').replaceAll('+', ' + ')
}

/** "+120% dal nodo 5". */
export function describeIncrease({ source, number, percent, points }: MoveIncrease): string {
  const from = source === 'CHAIN_NODE' ? `dal nodo ${number}` : `dall'Inherent Skill ${number}`
  const value = String(percent ?? points).replace('.', ',')
  // A multiplier that grows by a sum: 400% becomes 900%, not 2400%
  return percent === null ? `+${value} punti ${from}` : `+${value}% ${from}`
}
