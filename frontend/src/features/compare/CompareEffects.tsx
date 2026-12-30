import type { ReactNode } from 'react'
import LoadingState from '../../components/LoadingState'
import SonataEffects from '../catalog/SonataEffects'
import { EchoText, WeaponText } from './DetailText'
import { mainEchoOf, type EquippedSide } from './sideGear'
import type { SideBuild } from './useSideBuild'

type Side = SideBuild & { side: EquippedSide }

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

function WeaponEffect({ side }: { side: EquippedSide }) {
  const worn = side.gear?.weapon
  return worn ? <WeaponText worn={worn} /> : <p className="info-card mb-0 text-body-secondary">Nessuna arma.</p>
}

function MainEchoEffect({ side }: { side: EquippedSide }) {
  const worn = mainEchoOf(side)
  return worn ? (
    <EchoText worn={worn} />
  ) : (
    <p className="info-card mb-0 text-body-secondary">Nessun eco principale.</p>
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
