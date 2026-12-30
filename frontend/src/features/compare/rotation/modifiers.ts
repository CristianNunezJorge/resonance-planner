import { isPointStat, statName } from '../../catalog/echoStats'
import { formatGameTerm, formatNumber } from '../../catalog/format'
import type { ConditionalEffect, EffectModifier, StatCode } from '../../catalog/types'
import { isDamageKind, WRITABLE_KINDS, type WrittenBonus } from './rotation'

/** What an effect changes, in a few words: "+24% Resonance Skill DMG Bonus". */
export function describeEffect({ modifiers, maxStacks }: ConditionalEffect): string {
  const changes = modifiers.map(describeModifier).join(', ')
  return maxStacks > 1 ? `${changes}, fino a ${maxStacks} volte` : changes
}

export function describeBonus({ code, value }: WrittenBonus): string {
  return isDamageKind(code)
    ? `${WRITABLE_KINDS[code]}: ${percent(value)}`
    : describeStat(code, value)
}

// "ATK%" and "ATK" have the same name here: the number already says if it is a percentage
function describeStat(stat: StatCode, value: number): string {
  return `+${isPointStat(stat) ? formatNumber(value) : percent(value)} ${statName(stat).replace('%', '')}`
}

function describeModifier(modifier: EffectModifier): string {
  const { kind, stat, attack, value, growsWith, max } = modifier
  if (kind === 'COUNTS_AS') {
    return `alcune mosse contano come ${formatGameTerm(attack ?? '')}`
  }
  const isGrowing = growsWith !== null && max !== null
  const amount = isGrowing ? max : (value ?? 0)
  const growth = isGrowing ? ` al massimo, cresce con ${statName(growsWith)}` : ''
  if (kind === 'STAT') {
    return `${describeStat(stat ?? '', amount)}${growth}`
  }
  return `${CHANGES[kind](percent(amount))}${scopeOf(modifier)}${growth}`
}

const CHANGES: Record<Exclude<EffectModifier['kind'], 'STAT' | 'COUNTS_AS'>, (amount: string) => string> = {
  DAMAGE_BONUS: (amount) => `+${amount} di danno`,
  AMPLIFICATION: (amount) => `danno amplificato del ${amount}`,
  DEF_IGNORE: (amount) => `ignora il ${amount} della DEF`,
  RES_REDUCTION: (amount) => `−${amount} di resistenza del nemico`,
  CRIT_RATE: (amount) => `+${amount} Crit. Rate`,
  CRIT_DMG: (amount) => `+${amount} Crit. DMG`,
  MULTIPLIER: (amount) => `+${amount} al moltiplicatore`,
}

function scopeOf({ attack, element, isForSomeMoves }: EffectModifier): string {
  const scopes = [
    attack && formatGameTerm(attack),
    element && formatGameTerm(element),
    isForSomeMoves && 'alcune mosse',
  ].filter(Boolean)
  return scopes.length > 0 ? ` (${scopes.join(', ')})` : ''
}

// Up to two decimals, and only when there are some: "24%", "12,5%"
const numberFormat = new Intl.NumberFormat('it-IT', { maximumFractionDigits: 2 })

function percent(value: number): string {
  return `${numberFormat.format(value)}%`
}
