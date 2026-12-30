import { formatNumber } from './format'
import { STATS } from './stats'
import type { CharacterDetail } from './types'

// The base stats at the maximum level, with those of level 1 under them (D154)
function CharacterStats({ stats }: { stats: CharacterDetail['stats'] }) {
  if (!stats) {
    return null
  }
  return (
    <section className="mb-4" aria-labelledby="stats-title">
      <h2 id="stats-title" className="h5">
        Statistiche di base al livello {stats.maxLevel.level}
      </h2>
      <dl className="stat-tiles">
        {STATS.map(({ key, label }) => (
          <div key={key}>
            <dt lang="en">{label}</dt>
            <dd>
              <span className="game-value">{formatNumber(stats.maxLevel[key])}</span>{' '}
              <span className="small text-body-secondary">
                {formatNumber(stats.levelOne[key])} al livello {stats.levelOne.level}
              </span>
            </dd>
          </div>
        ))}
      </dl>
      <p className="small text-body-secondary mb-0">Senza arma, eco e bonus.</p>
    </section>
  )
}

export default CharacterStats
