import { useState } from 'react'
import { imageUrl } from '../features/catalog/icons'

interface ItemIconProps {
  // The path of the catalog, or null while it is not known: the box keeps its place, so nothing moves
  icon: string | null
  size?: 'sm' | 'md' | 'lg'
}

// The same numbers are in _elements.scss (1.75rem, 3rem and 6rem)
const PIXELS = { sm: 28, md: 48, lg: 96 }

// The icon of a thing of the game, like a weapon or an echo (D150, D155), or an empty box when it is missing or does
// not load. Hidden from screen readers: the name is always written next to it.
function ItemIcon({ icon, size = 'md' }: ItemIconProps) {
  const url = imageUrl(icon)
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const className = `item-icon item-icon-${size}`

  if (url === null || failedUrl === url) {
    return <span className={className} aria-hidden="true" />
  }
  return (
    <img
      src={url}
      alt=""
      className={className}
      width={PIXELS[size]}
      height={PIXELS[size]}
      loading="lazy"
      onError={() => setFailedUrl(url)}
    />
  )
}

export default ItemIcon
