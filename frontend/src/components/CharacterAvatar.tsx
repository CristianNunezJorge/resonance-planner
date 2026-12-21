import { useState } from 'react'
import { initialsOf } from '../features/catalog/format'
import { characterImageUrl } from '../features/catalog/icons'
import type { CharacterSummary } from '../features/catalog/types'

type AvatarCharacter = Pick<CharacterSummary, 'name' | 'element' | 'icon'>

interface CharacterAvatarProps {
  character: AvatarCharacter
}

// The size of the icon in front of the card of a character (D142); the same number is in _elements.scss (6.5rem)
const AVATAR_PIXELS = 104

// The official icon, or the initials in the colour of the element when the icon is missing or does not load (D30).
// Hidden from screen readers: the name of the character is always written next to it.
function CharacterAvatar({ character }: CharacterAvatarProps) {
  const url = characterImageUrl(character.icon)
  const [failedUrl, setFailedUrl] = useState<string | null>(null)

  if (url !== null && failedUrl !== url) {
    return (
      <img
        src={url}
        alt=""
        className="character-avatar"
        width={AVATAR_PIXELS}
        height={AVATAR_PIXELS}
        loading="lazy"
        onError={() => setFailedUrl(url)}
      />
    )
  }
  return (
    <span className={`character-avatar element-${character.element.toLowerCase()}`} aria-hidden="true">
      {initialsOf(character.name)}
    </span>
  )
}

export default CharacterAvatar
