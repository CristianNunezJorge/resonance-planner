import { formatStars } from './format'

// The stars of a character or of a weapon; a screen reader hears "5 stelle"
function Stars({ rarity }: { rarity: number }) {
  return (
    <span className="text-primary" role="img" aria-label={formatStars(rarity)}>
      {'★'.repeat(rarity)}
    </span>
  )
}

export default Stars
