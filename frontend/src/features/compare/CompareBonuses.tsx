import LoadingState from '../../components/LoadingState'
import { formatStat, statName } from '../catalog/echoStats'
import BonusSourceLabel from './BonusSourceLabel'
import { sideLabel } from './compare'
import type { EquippedSide } from './sideGear'
import type { SideBuild } from './useSideBuild'

type Side = SideBuild & { side: EquippedSide }

// Where the numbers of the stats come from, besides the stats of the weapon and of the echoes (D156)
function CompareBonuses({ left, right }: { left: Side; right: Side }) {
  return (
    <section className="mb-4" aria-labelledby="compare-bonuses">
      <h2 id="compare-bonuses" className="h4 terminal-section-title">
        Bonus contati
      </h2>
      <p>
        Oltre alle statistiche di arma ed eco, nei numeri ci sono questi bonus, che sono sempre attivi. Gli effetti con
        una condizione, come "dopo la Resonance Skill", non ci sono: si accendono nella rotazione, più sotto.
      </p>
      <div className="info-grid">
        <Bonuses {...left} />
        <Bonuses {...right} />
      </div>
    </section>
  )
}

function Bonuses({ side, build, isLoading }: Side) {
  const counted = build?.counted ?? []
  return (
    <div className="info-card">
      <h3 className="h6">
        {side.detail.name}
        <span className="compare-side">{sideLabel(side)}</span>
      </h3>
      {counted.length > 0 && (
        <ul className="list-unstyled mb-0">
          {counted.map((bonus) => (
            <li key={`${bonus.source}-${bonus.name}-${bonus.number}`} className="mb-2">
              <span className="info-card-kind d-block">
                <BonusSourceLabel {...bonus} />
              </span>
              {bonus.bonuses.map(({ stat, value }) => (
                <span key={stat} className="d-block">
                  <span lang="en">{statName(stat)}</span>{' '}
                  <span className="game-value">+{formatStat({ stat, value })}</span>
                </span>
              ))}
            </li>
          ))}
        </ul>
      )}
      {counted.length === 0 &&
        (isLoading ? <LoadingState size="compact" /> : <p className="mb-0">{build ? 'Nessuno.' : 'Non disponibili.'}</p>)}
    </div>
  )
}

export default CompareBonuses
