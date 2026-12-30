import { useState } from 'react'
import { Link, useParams } from 'react-router'
import ItemIcon from '../../../components/ItemIcon'
import SelectField from '../../../components/SelectField'
import { compareEchoPath } from '../../compare/paths'
import { getEcho } from '../catalogApi'
import CatalogDetailPage from '../CatalogDetailPage'
import { formatStat, statName } from '../echoStats'
import { formatGameTerm, formatStars } from '../format'
import GameText from '../GameText'
import { ECHOES_PATH, sonataPath } from '../paths'
import type { EchoDetail } from '../types'
import { useCatalogDetail } from '../useCatalogDetail'

function EchoDetailPage() {
  const { echoId = '' } = useParams()
  const { state, retry } = useCatalogDetail(echoId, getEcho)

  return (
    <CatalogDetailPage
      state={state}
      onRetry={retry}
      back={{ to: ECHOES_PATH, label: 'Torna agli eco' }}
      placeholder="Eco"
      missingMessage="Questo eco non è nel catalogo."
      nameOf={(echo) => echo.name}
    >
      {(echo) => (
        <>
          <div className="d-flex align-items-center gap-3 mb-4">
            <ItemIcon icon={echo.icon} size="lg" />
            <div>
              <p className="mb-1">
                Costo {echo.cost} · {formatGameTerm(echo.echoClass)}
              </p>
              <p className="text-body-secondary mb-2">
                {echo.minRarity === echo.maxRarity
                  ? formatStars(echo.maxRarity)
                  : `Da ${echo.minRarity} a ${formatStars(echo.maxRarity)}`}
              </p>
              <Link to={compareEchoPath(echo.id)} className="btn btn-outline-light btn-sm">
                Confronta
              </Link>
            </div>
          </div>
          <section className="mb-4" aria-labelledby="sonatas-title">
            <h2 id="sonatas-title" className="h4 terminal-section-title">
              Set
            </h2>
            <ul className="list-unstyled">
              {echo.sonatas.map((sonata) => (
                <li key={sonata.id} className="d-flex align-items-center gap-2 mb-2">
                  <ItemIcon icon={sonata.icon} size="sm" />
                  <Link to={sonataPath(sonata.id)} lang="en">
                    {sonata.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
          {echo.stats && <PossibleStats stats={echo.stats} />}
          <section aria-labelledby="skill-title">
            <h2 id="skill-title" className="h4 terminal-section-title">
              Abilità
            </h2>
            {echo.skills.length === 0 ? (
              <p className="text-body-secondary">Il testo non è ancora disponibile.</p>
            ) : (
              <EchoSkill key={echo.id} skills={echo.skills} />
            )}
          </section>
        </>
      )}
    </CatalogDetailPage>
  )
}

// The stats of an echo are random (D156): what it can have, at its best
function PossibleStats({ stats }: { stats: NonNullable<EchoDetail['stats']> }) {
  return (
    <section className="mb-4" aria-labelledby="stats-title">
      <h2 id="stats-title" className="h4 terminal-section-title">
        Statistiche al livello {stats.level}
      </h2>
      <p>
        Sempre <span lang="en">{statName(stats.secondStat.stat)}</span> {formatStat(stats.secondStat)}, più una di queste
        come statistica principale:
      </p>
      <dl className="stat-tiles">
        {stats.mainStats.map((item) => (
          <div key={item.stat}>
            <dt lang="en">{statName(item.stat)}</dt>
            <dd>
              <span className="game-value">{formatStat(item)}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

// The texts differ only in their numbers: one at a time, from the rarest, which is the one players use
function EchoSkill({ skills }: Pick<EchoDetail, 'skills'>) {
  const fromRarest = [...skills].sort((a, b) => b.rarity - a.rarity)
  const [rarity, setRarity] = useState(String(fromRarest[0].rarity))
  const text = skills.find((skill) => String(skill.rarity) === rarity)?.description

  return (
    <>
      <div className="catalog-choice">
        <SelectField
          id="rarity"
          label="Rarità"
          value={rarity}
          onChange={setRarity}
          options={fromRarest.map((skill) => ({ value: String(skill.rarity), label: formatStars(skill.rarity) }))}
        />
      </div>
      <GameText text={text ?? ''} />
    </>
  )
}

export default EchoDetailPage
