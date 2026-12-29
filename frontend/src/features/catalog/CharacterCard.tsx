import CharacterShowcase from '../../components/CharacterShowcase'
import CatalogLink from './CatalogLink'
import { formatGameTerm } from './format'
import { catalogCharacterPath } from './paths'
import Stars from './Stars'
import type { CharacterSummary } from './types'

interface CharacterCardProps {
  character: CharacterSummary
  // The level of the title: h2 right under the title of the page, h3 inside a section
  heading: 'h2' | 'h3'
}

// Card of a character in the presentation and in the catalog, in style C (D142): all of it opens the page of the character
function CharacterCard({ character, heading: Heading }: CharacterCardProps) {
  return (
    <article className="h-100">
      <CatalogLink to={catalogCharacterPath(character.id)} className="showcase-link">
        <CharacterShowcase character={character}>
          <Heading className="h5 mb-2">{character.name}</Heading>
          <p className="mb-2">
            <span className={`badge element-${character.element.toLowerCase()}`}>
              {formatGameTerm(character.element)}
            </span>{' '}
            <span className="small text-body-secondary">{formatGameTerm(character.weaponType)}</span>
          </p>
          <p className="small mb-0">
            <Stars rarity={character.rarity} />{' '}
            <span lang="en" className="text-body-secondary">
              {character.role}
            </span>
          </p>
        </CharacterShowcase>
      </CatalogLink>
    </article>
  )
}

export default CharacterCard
