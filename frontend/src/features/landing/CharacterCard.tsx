import CharacterShowcase from '../../components/CharacterShowcase'
import { formatGameTerm } from '../catalog/format'
import type { CharacterSummary } from '../catalog/types'

interface CharacterCardProps {
  character: CharacterSummary
}

// Card of a demo character on the presentation page P1, in style C (D142)
function CharacterCard({ character }: CharacterCardProps) {
  const stars = '★'.repeat(character.rarity)

  return (
    <article className="h-100">
      <CharacterShowcase character={character}>
        <h3 className="h5 mb-2">{character.name}</h3>
        <p className="mb-2">
          <span className={`badge element-${character.element.toLowerCase()}`}>
            {formatGameTerm(character.element)}
          </span>{' '}
          <span className="small text-body-secondary">{formatGameTerm(character.weaponType)}</span>
        </p>
        <p className="small mb-0">
          <span className="text-primary" role="img" aria-label={`${character.rarity} stelle`}>
            {stars}
          </span>{' '}
          <span className="text-body-secondary">{character.role}</span>
        </p>
      </CharacterShowcase>
    </article>
  )
}

export default CharacterCard
