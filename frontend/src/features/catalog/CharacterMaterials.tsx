import { useRef, type ReactNode } from 'react'
import { useAppSelector } from '../../app/hooks'
import ErrorState from '../../components/ErrorState'
import ItemIcon from '../../components/ItemIcon'
import LoadingState from '../../components/LoadingState'
import { getCharacterCost } from './catalogApi'
import CostSteps from './CostSteps'
import { formatNumber } from './format'
import MaterialList from './MaterialList'
import { iconMaterialOf } from './needs'
import type { CharacterDetail, CostLine, SkillTrack } from './types'
import { useCatalogDetail } from './useCatalogDetail'

const SKILL_COSTS: { track: SkillTrack; title: string; stepLabel: string }[] = [
  { track: 'MAIN_SKILL', title: 'Una abilità principale', stepLabel: 'Livello' },
  { track: 'INHERENT_SKILL', title: 'Le abilità innate', stepLabel: 'Innata' },
  { track: 'STAT_BONUS', title: 'Un bonus alle statistiche', stepLabel: 'Gradino' },
]

// The tab "Materiali" (D154): first everything together, then the two parts, whose single steps open on request. The
// sums come from the server (D3)
function CharacterMaterials({ character }: { character: CharacterDetail }) {
  const { state, retry } = useCatalogDetail(character.id, getCharacterCost)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const cost = state.status === 'ready' ? state.detail : null

  // The "Riprova" button disappears with the error: the focus moves to the title (WCAG 2.4.3)
  const retryFromTitle = () => {
    headingRef.current?.focus()
    retry()
  }

  return (
    <>
      <section className="mb-4" aria-labelledby="total-title">
        <h2 ref={headingRef} tabIndex={-1} id="total-title" className="h4 terminal-section-title">
          Totale, dal livello 1 al massimo
        </h2>
        <p className="text-body-secondary">Tutte le ascensioni e tutte le abilità al massimo. Arma ed eco esclusi.</p>
        {state.status === 'loading' && <LoadingState size="section" />}
        {state.status === 'failed' && <ErrorState message={state.message} onRetry={retryFromTitle} />}
        {state.status === 'missing' && <p>Il totale non è disponibile in questo momento.</p>}
        {cost && <CostTiles lines={cost.total} />}
      </section>
      <Part id="levels" title="Livelli e ascensioni" lines={cost?.levels}>
        <CostSteps
          steps={character.ascensions.map((step) => ({ label: `Al livello ${step.atLevel}`, costs: step.costs }))}
        />
      </Part>
      <Part id="skills" title="Abilità" lines={cost?.skills}>
        {SKILL_COSTS.map(({ track, title, stepLabel }) => (
          <div key={track}>
            <h3 className="h6">{title}</h3>
            <CostSteps
              steps={character.skillCosts
                .filter((step) => step.track === track)
                .map((step) => ({ label: `${stepLabel} ${step.step}`, costs: step.costs }))}
            />
          </div>
        ))}
      </Part>
    </>
  )
}

function CostTiles({ lines }: { lines: CostLine[] }) {
  const materials = useAppSelector((state) => state.catalog.materials)
  const icons = new Map(materials.map((material) => [material.id, material.icon]))
  return (
    <ul className="cost-tiles">
      {lines.map((line) => (
        <li key={line.materialId}>
          <ItemIcon icon={icons.get(iconMaterialOf(line.materialId)) ?? null} />
          <span>
            <span className="game-value d-block">{formatNumber(line.quantity)}</span>
            <span className="small">{line.name}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}

interface PartProps {
  id: string
  title: string
  // Missing until the server answers
  lines?: CostLine[]
  children: ReactNode
}

function Part({ id, title, lines, children }: PartProps) {
  return (
    <section className="info-card mb-3" aria-labelledby={`part-${id}`}>
      <h2 id={`part-${id}`} className="h5">
        {title}
      </h2>
      {lines && (
        <MaterialList
          lines={lines.map((line) => ({
            key: line.materialId,
            iconMaterialId: iconMaterialOf(line.materialId),
            text: `${formatNumber(line.quantity)} ${line.name}`,
          }))}
        />
      )}
      <details className="game-text-more">
        <summary>Passo per passo</summary>
        <div className="mt-3">{children}</div>
      </details>
    </section>
  )
}

export default CharacterMaterials
