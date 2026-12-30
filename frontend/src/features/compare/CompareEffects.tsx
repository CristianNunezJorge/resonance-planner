import { useRef, type ReactNode } from 'react'
import LoadingState from '../../components/LoadingState'
import { getEcho, getWeapon } from '../catalog/catalogApi'
import GameText from '../catalog/GameText'
import SonataEffects from '../catalog/SonataEffects'
import type { EchoDetail, WeaponDetail } from '../catalog/types'
import { useCatalogDetail } from '../catalog/useCatalogDetail'
import type { EquippedSide } from './sideGear'
import type { BuildAnswer } from './useBuildStats'

// About four lines of a column: the rest opens on request
const TEXT_LIMIT = 240

type Side = BuildAnswer & { side: EquippedSide }

// The texts of what the two wear, whole: also the parts with a condition, which are not in the stats (D156)
function CompareEffects({ left, right }: { left: Side; right: Side }) {
  const sides = [left, right]
  const hasWeapon = sides.some(({ side }) => side.gear?.weapon)
  const hasMainEcho = sides.some(({ side }) => mainEchoOf(side))
  const hasSets = sides.some(({ side }) => side.gear?.echoes.some(({ sonataId }) => sonataId))
  if (!hasWeapon && !hasMainEcho && !hasSets) {
    return null
  }
  return (
    <section className="mb-4" aria-labelledby="compare-effects">
      <h2 id="compare-effects" className="h4 terminal-section-title">
        Effetti di arma, eco e set
      </h2>
      {hasWeapon && (
        <Row title="Arma">
          <WeaponEffect side={left.side} />
          <WeaponEffect side={right.side} />
        </Row>
      )}
      {hasMainEcho && (
        <Row title="Eco principale">
          <MainEchoEffect side={left.side} />
          <MainEchoEffect side={right.side} />
        </Row>
      )}
      {hasSets && (
        <Row title="Set">
          <SetEffects {...left} />
          <SetEffects {...right} />
        </Row>
      )}
    </section>
  )
}

function Row({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="compare-row">
      <h3 className="info-card-kind">{title}</h3>
      <div className="info-grid">{children}</div>
    </div>
  )
}

function mainEchoOf({ gear }: EquippedSide) {
  return gear?.echoes.find(({ slot }) => slot === 1)
}

function WeaponEffect({ side: { gear } }: { side: EquippedSide }) {
  const worn = gear?.weapon
  if (!worn) {
    return <p className="info-card mb-0 text-body-secondary">Nessuna arma.</p>
  }
  return (
    <DetailText<WeaponDetail>
      id={worn.weapon.id}
      name={worn.weapon.name}
      load={getWeapon}
      textOf={({ refinements }) => refinements.find(({ refinement }) => refinement === worn.refinement)?.description}
    />
  )
}

function MainEchoEffect({ side }: { side: EquippedSide }) {
  const worn = mainEchoOf(side)
  if (!worn) {
    return <p className="info-card mb-0 text-body-secondary">Nessun eco principale.</p>
  }
  return (
    <DetailText<EchoDetail>
      id={worn.echo.id}
      name={worn.echo.name}
      load={getEcho}
      textOf={({ skills }) => skills.find(({ rarity }) => rarity === worn.rarity)?.description}
    />
  )
}

interface DetailTextProps<T> {
  id: string
  name: string
  load: (id: string, signal: AbortSignal) => Promise<T>
  textOf: (detail: T) => string | undefined
}

// The text of one thing of the catalog, asked for on its own: the comparison does not wait for it
function DetailText<T>({ id, name, load, textOf }: DetailTextProps<T>) {
  const cardRef = useRef<HTMLDivElement>(null)
  const { state, retry } = useCatalogDetail(id, load)
  const text = state.status === 'ready' ? textOf(state.detail) : undefined

  // The button disappears with the error: the focus moves to the card (WCAG 2.4.3)
  const retryText = () => {
    cardRef.current?.focus()
    retry()
  }

  return (
    <div ref={cardRef} tabIndex={-1} className="info-card">
      <h4 className="h6" lang="en">
        {name}
      </h4>
      {(state.status === 'failed' || state.status === 'missing') && (
        <p className="mb-0">
          Testo non disponibile.{' '}
          <button type="button" className="btn btn-link p-0 align-baseline" onClick={retryText}>
            Riprova
          </button>
        </p>
      )}
      {state.status === 'loading' && <LoadingState size="compact" />}
      {state.status === 'ready' &&
        (text ? (
          <GameText text={text} limit={TEXT_LIMIT} />
        ) : (
          <p className="mb-0">Il testo non è ancora disponibile.</p>
        ))}
    </div>
  )
}

// Which sets are active depends on how many different echoes there are: the server counts them
function SetEffects({ build, isLoading }: Side) {
  const active = build?.sonatas?.filter(({ effects }) => effects.length > 0) ?? []
  if (isLoading) {
    return (
      <div className="info-card">
        <LoadingState size="compact" />
      </div>
    )
  }
  if (active.length === 0) {
    return (
      <p className="info-card mb-0 text-body-secondary">{build ? 'Nessun set attivo.' : 'Set non disponibili.'}</p>
    )
  }
  return (
    <div className="info-card">
      {active.map(({ id, name, pieces, effects }) => (
        <div key={id}>
          <h4 className="h6">
            <span lang="en">{name}</span>, {pieces} {pieces === 1 ? 'eco' : 'eco diversi'}
          </h4>
          <SonataEffects effects={effects} />
        </div>
      ))}
    </div>
  )
}

export default CompareEffects
