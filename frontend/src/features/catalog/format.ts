// "BOSS_CHALLENGE" → "Boss Challenge": game names stay in English, as in the sources (D71)
export function formatGameTerm(code: string): string {
  return code
    .toLowerCase()
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

const numberFormat = new Intl.NumberFormat('it-IT')

/** 208800 → "208.800". */
export function formatNumber(value: number): string {
  return numberFormat.format(value)
}

const percentFormat = new Intl.NumberFormat('it-IT', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

/** 24.3 → "24,3%". */
export function formatPercent(value: number): string {
  return `${percentFormat.format(value)}%`
}

/** "5 stelle", "1 stella". */
export function formatStars(rarity: number): string {
  return rarity === 1 ? '1 stella' : `${rarity} stelle`
}

/** "Jinhsi" → "JI", "Rover-Havoc" → "RH": the two letters of the avatar without an icon (D30). */
export function initialsOf(name: string): string {
  const words = name.trim().split(/[\s-]+/)
  const initials = words.length > 1 ? words[0].charAt(0) + words[1].charAt(0) : words[0].slice(0, 2)
  return initials.toUpperCase()
}
