import { useState } from 'react'
import { Link, useParams } from 'react-router'
import ItemIcon from '../../../components/ItemIcon'
import SelectField from '../../../components/SelectField'
import { compareWeaponPath } from '../../compare/paths'
import { getWeapon } from '../catalogApi'
import CatalogDetailPage from '../CatalogDetailPage'
import CostSteps from '../CostSteps'
import { formatGameTerm, formatNumber, formatPercent } from '../format'
import GameText from '../GameText'
import { WEAPONS_PATH } from '../paths'
import Stars from '../Stars'
import type { WeaponDetail } from '../types'
import { useCatalogDetail } from '../useCatalogDetail'

function WeaponDetailPage() {
  const { weaponId = '' } = useParams()
  const { state, retry } = useCatalogDetail(weaponId, getWeapon)

  return (
    <CatalogDetailPage
      state={state}
      onRetry={retry}
      back={{ to: WEAPONS_PATH, label: 'Torna alle armi' }}
      placeholder="Arma"
      missingMessage="Questa arma non è nel catalogo."
      nameOf={(weapon) => weapon.name}
    >
      {(weapon) => (
        <>
          <div className="d-flex align-items-center gap-3 mb-4">
            <ItemIcon icon={weapon.icon} />
            <div>
              <p className="mb-1">
                <Stars rarity={weapon.rarity} /> {formatGameTerm(weapon.weaponType)}
              </p>
              <Link to={compareWeaponPath(weapon.id)} className="btn btn-outline-light btn-sm">
                Confronta
              </Link>
            </div>
          </div>
          <WeaponStats weapon={weapon} />
          {weapon.refinements.length > 0 && <Effect key={weapon.id} weapon={weapon} />}
          <section aria-labelledby="materials-title">
            <h2 id="materials-title" className="h4 terminal-section-title">
              Materiali delle ascensioni
            </h2>
            <CostSteps
              steps={weapon.ascensions.map((step) => ({ label: `Al livello ${step.atLevel}`, costs: step.costs }))}
            />
          </section>
        </>
      )}
    </CatalogDetailPage>
  )
}

function WeaponStats({ weapon }: { weapon: WeaponDetail }) {
  const { stats } = weapon
  return (
    <section className="mb-4" aria-labelledby="stats-title">
      <h2 id="stats-title" className="h4 terminal-section-title">
        Statistiche al livello {weapon.maxLevel}
      </h2>
      {stats ? (
        <dl className="stat-tiles">
          <StatTile
            label="ATK"
            value={formatNumber(stats.maxLevel.atk)}
            start={`${formatNumber(stats.levelOne.atk)} al livello 1`}
          />
          <StatTile
            label={`Secondaria: ${weapon.secondaryStat}`}
            value={formatPercent(stats.maxLevel.secondary)}
            start={`${formatPercent(stats.levelOne.secondary)} al livello 1`}
          />
        </dl>
      ) : (
        <p>Statistiche non disponibili.</p>
      )}
    </section>
  )
}

function StatTile({ label, value, start }: { label: string; value: string; start: string }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>
        <span className="game-value">{value}</span> <span className="small text-body-secondary">{start}</span>
      </dd>
    </div>
  )
}

// The five texts differ only in their numbers: one at a time, by refinement
function Effect({ weapon }: { weapon: WeaponDetail }) {
  const [refinement, setRefinement] = useState(String(weapon.refinements[0].refinement))
  const text = weapon.refinements.find((item) => String(item.refinement) === refinement)?.description

  return (
    <section className="mb-4" aria-labelledby="effect-title">
      <h2 id="effect-title" className="h4 terminal-section-title">
        Effetto: <span lang="en">{weapon.effectName}</span>
      </h2>
      <div className="catalog-choice">
        <SelectField
          id="refinement"
          label="Affinamento"
          value={refinement}
          onChange={setRefinement}
          options={weapon.refinements.map((item) => ({
            value: String(item.refinement),
            label: String(item.refinement),
          }))}
        />
      </div>
      <GameText text={text ?? ''} />
    </section>
  )
}

export default WeaponDetailPage
