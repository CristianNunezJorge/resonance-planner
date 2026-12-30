import type { StatValues } from './types'

// The three base stats, with the names of the game (D71)
export const STATS: { key: Exclude<keyof StatValues, 'level'>; label: string }[] = [
  { key: 'hp', label: 'HP' },
  { key: 'atk', label: 'ATK' },
  { key: 'def', label: 'DEF' },
]
