import { useState } from 'react'
import { useParams } from 'react-router'
import ItemIcon from '../../../components/ItemIcon'
import SelectField from '../../../components/SelectField'
import { getWeapon } from '../catalogApi'
import CatalogDetailPage from '../CatalogDetailPage'
import CostSteps from '../CostSteps'
import { formatGameTerm } from '../format'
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
              <p className="text-body-secondary mb-0">
                {weapon.secondaryStat && `Statistica secondaria: ${weapon.secondaryStat} · `}Livello massimo{' '}
                {weapon.maxLevel}
              </p>
            </div>
          </div>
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
