import { useState, type ReactNode } from 'react'
import { videoOf, type VideoKind } from './videos'

const KIND_TEXTS: Record<VideoKind, ReactNode> = {
  COMBAT: 'Il personaggio in combattimento',
  STORY: 'Il personaggio, la sua storia e alcune mosse',
  LIBERATION: (
    <>
      La sua <span lang="en">Resonance Liberation</span>
    </>
  ),
}

function formatDuration(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

// Outside the component, so it runs only when the player appears and not at every render
function focusPlayer(player: HTMLIFrameElement | null) {
  player?.focus()
}

interface CharacterVideoCardProps {
  characterId: string
  characterName: string
}

// The official video of a character (D155). Before the click the browser asks nothing to YouTube, so whoever does not
// want the video sends no data there; youtube-nocookie.com is the address without tracking cookies.
function CharacterVideoCard({ characterId, characterName }: CharacterVideoCardProps) {
  const video = videoOf(characterId)
  const [isOpen, setIsOpen] = useState(false)

  if (video === null) {
    return null
  }
  return (
    <section className="info-card video-card" aria-labelledby="video-title">
      <div className="video-card-header">
        <div>
          <h2 id="video-title" className="h5 mb-1">
            Guardalo in azione
          </h2>
          <p className="mb-0 text-body-secondary">
            {KIND_TEXTS[video.kind]} · {formatDuration(video.seconds)} · video ufficiale di Kuro Games
          </p>
        </div>
        {!isOpen && (
          <button type="button" className="btn btn-primary" onClick={() => setIsOpen(true)}>
            <span aria-hidden="true">▶ </span>
            Guarda il video
          </button>
        )}
      </div>
      {isOpen ? (
        // The button disappears: the focus moves to the player (WCAG 2.4.3)
        <iframe
          ref={focusPlayer}
          className="video-player"
          src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1&rel=0`}
          title={`Video ufficiale di ${characterName}`}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <p className="small text-body-secondary mt-2 mb-0">
          Il video si carica da YouTube, e solo dopo il clic: da quel momento valgono le regole di YouTube.
        </p>
      )}
    </section>
  )
}

export default CharacterVideoCard
