import type { ReactNode } from 'react'
import type { CharacterSummary } from '../features/catalog/types'
import CharacterAvatar from './CharacterAvatar'
import { useTilt } from './useTilt'

type ShowcaseCharacter = Pick<CharacterSummary, 'name' | 'element' | 'icon'>

interface CharacterShowcaseProps {
  character: ShowcaseCharacter
  // The text under the icon: each page writes its own (name, element, weapon...)
  children: ReactNode
  // A control in the top right corner, such as a checkbox: inside the card, so it tilts with it and the mouse on it
  // is still on the card
  corner?: ReactNode
  // True inside a <label>, which may hold only phrasing content: the card is then made of spans
  isInline?: boolean
}

/**
 * The card of a character in style C (D142): it tilts after the mouse, with the banner at the back, the icon in front
 * and a light that follows the pointer. The banner is our own drawing of the element, the same for all its characters
 * (D148). The layers are decoration: the text is in the children.
 */
function CharacterShowcase({ character, children, corner, isInline = false }: CharacterShowcaseProps) {
  // The same ref fits a div and a span: the hook only uses what every HTML element has
  const tiltRef = useTilt<HTMLDivElement & HTMLSpanElement>()
  const Box = isInline ? 'span' : 'div'

  return (
    <Box ref={tiltRef} className={`showcase showcase--${character.element.toLowerCase()}`}>
      <Box className="showcase-card">
        <span className="showcase-banner" aria-hidden="true" />
        <span className="showcase-portrait">
          <CharacterAvatar character={character} />
        </span>
        <Box className="showcase-body">{children}</Box>
        {corner && <span className="showcase-corner">{corner}</span>}
        <span className="showcase-glare" aria-hidden="true" />
      </Box>
    </Box>
  )
}

export default CharacterShowcase
