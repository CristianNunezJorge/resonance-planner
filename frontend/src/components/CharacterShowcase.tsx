import { useCallback, useState, type ReactNode } from 'react'
import { characterImageUrl } from '../features/catalog/icons'
import type { CharacterSummary } from '../features/catalog/types'
import CharacterAvatar from './CharacterAvatar'
import { useTilt } from './useTilt'

type ShowcaseCharacter = Pick<CharacterSummary, 'name' | 'element' | 'icon' | 'banner' | 'bannerFocus'>

interface CharacterShowcaseProps {
  character: ShowcaseCharacter
  // The text in front of the banner: each page writes its own (name, element, weapon...)
  children: ReactNode
  // A control in the top right corner, such as a checkbox: inside the card, so it tilts with it and the mouse on it
  // is still on the card
  corner?: ReactNode
  // True inside a <label>, which may hold only phrasing content: the card is then made of spans
  isInline?: boolean
}

/**
 * The card of a character in style C (D142): it tilts after the mouse, with the banner at the back, the icon in front
 * and a light that follows the pointer. The banner is the colour of the element with the grid and, when the character
 * has one, its illustration cropped on the face; without it, or if the file does not load, the colour and the grid
 * stay alone (D142, point 9). The layers are decoration: the text is in the children.
 */
function CharacterShowcase({ character, children, corner, isInline = false }: CharacterShowcaseProps) {
  // The same ref fits a div and a span: the hook only uses what every HTML element has
  const tiltRef = useTilt<HTMLDivElement & HTMLSpanElement>()
  const Box = isInline ? 'span' : 'div'
  const artUrl = characterImageUrl(character.banner)
  const [failedArtUrl, setFailedArtUrl] = useState<string | null>(null)
  const focus = character.bannerFocus
  const hasArt = artUrl !== null && focus !== null && failedArtUrl !== artUrl
  const focusX = focus?.x
  const focusY = focus?.y

  // The point in view goes to CSS variables through the CSSOM, before the first paint: an inline style attribute
  // would be blocked by the CSP (style-src 'self')
  const placeArt = useCallback(
    (art: HTMLImageElement | null) => {
      if (art === null || focusX === undefined || focusY === undefined) {
        return
      }
      art.style.setProperty('--focus-x', `${focusX}%`)
      art.style.setProperty('--focus-y', `${focusY}%`)
    },
    [focusX, focusY],
  )

  return (
    <Box
      ref={tiltRef}
      className={`showcase showcase--${character.element.toLowerCase()}${hasArt ? ' showcase--art' : ''}`}
    >
      <Box className="showcase-card">
        <span className="showcase-banner" aria-hidden="true">
          {hasArt && (
            <img
              ref={placeArt}
              src={artUrl}
              alt=""
              className="showcase-art"
              loading="lazy"
              decoding="async"
              onError={() => setFailedArtUrl(artUrl)}
            />
          )}
        </span>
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
