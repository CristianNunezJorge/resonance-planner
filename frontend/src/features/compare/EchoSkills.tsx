import { useRef } from 'react'
import { Link } from 'react-router'
import ItemIcon from '../../components/ItemIcon'
import LoadingState from '../../components/LoadingState'
import { getEcho } from '../catalog/catalogApi'
import GameText from '../catalog/GameText'
import { sonataPath } from '../catalog/paths'
import { useCatalogDetail } from '../catalog/useCatalogDetail'
import type { EchoSide } from './echoChoice'

// What the two echoes do, at their rarity, and the sets they count for
function EchoSkills({ left, right }: { left: EchoSide; right: EchoSide }) {
  return (
    <section className="mb-4" aria-labelledby="echo-skills">
      <h2 id="echo-skills" className="h4 terminal-section-title">
        Set e abilità
      </h2>
      <div className="info-grid">
        <EchoSkill side={left} />
        <EchoSkill side={right} />
      </div>
    </section>
  )
}

function EchoSkill({ side: { echo, own, rarity } }: { side: EchoSide }) {
  const cardRef = useRef<HTMLDivElement>(null)
  const { state, retry } = useCatalogDetail(echo.id, getEcho)
  const hasFailed = state.status === 'failed' || state.status === 'missing'
  const text = state.status === 'ready' && state.detail.skills.find((skill) => skill.rarity === rarity)?.description
  // An echo of the user has one set; the one of the catalog can have any of these
  const chosen = echo.sonatas.filter(({ id }) => id === own?.sonataId)
  const sonatas = chosen.length > 0 ? chosen : echo.sonatas

  // The button disappears with the error: the focus moves to the card (WCAG 2.4.3)
  const retryText = () => {
    cardRef.current?.focus()
    retry()
  }

  return (
    <div ref={cardRef} tabIndex={-1} className="info-card">
      <h3 className="h6" lang="en">
        {echo.name}
      </h3>
      <ul className="list-unstyled">
        {sonatas.map((sonata) => (
          <li key={sonata.id} className="d-flex align-items-center gap-2 mb-1">
            <ItemIcon icon={sonata.icon} size="sm" />
            <Link to={sonataPath(sonata.id)} lang="en">
              {sonata.name}
            </Link>
          </li>
        ))}
      </ul>
      {hasFailed && (
        <p className="mb-0">
          Abilità non disponibile.{' '}
          <button type="button" className="btn btn-link p-0 align-baseline" onClick={retryText}>
            Riprova
          </button>
        </p>
      )}
      {state.status === 'loading' && <LoadingState size="compact" />}
      {state.status === 'ready' &&
        (text ? <GameText text={text} /> : <p className="mb-0">Il testo dell'abilità non è ancora disponibile.</p>)}
    </div>
  )
}

export default EchoSkills
