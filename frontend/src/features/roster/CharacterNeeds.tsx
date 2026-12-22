import { useAppSelector } from '../../app/hooks'
import FarmingSummary from './FarmingSummary'
import { formatNeed } from './format'
import MaterialsProgress from './MaterialsProgress'
import { requirementsOf } from './rosterSlice'

interface CharacterNeedsProps {
  characterId: string
}

// What is still missing for all the goals of a character, and the runs to get it (D112): the numbers of the server, as
// if the whole inventory were for this character
function CharacterNeeds({ characterId }: CharacterNeedsProps) {
  const requirements = useAppSelector((state) => requirementsOf(state, characterId))
  if (!requirements) {
    return null
  }
  const missing = requirements.materials.filter((line) => line.missing > 0)

  return (
    <>
      <section className="card" aria-labelledby="needs-title">
        <div className="card-body">
          <h2 id="needs-title" className="h5">
            Cosa manca
          </h2>
          {requirements.materials.length === 0 ? (
            <p className="mb-0">Obiettivo raggiunto: non serve altro.</p>
          ) : (
            <>
              <MaterialsProgress id="needs-progress" percent={requirements.completionPercent} />
              {missing.length === 0 ? (
                <p className="mb-0">Hai già tutti i materiali che servono.</p>
              ) : (
                <ul className="small mb-2">
                  {missing.map((line) => (
                    <li key={line.materialId}>{formatNeed(line)}</li>
                  ))}
                </ul>
              )}
              <p className="small text-body-secondary mb-0">
                Contato come se tutto il tuo inventario fosse per questo personaggio.
              </p>
            </>
          )}
        </div>
      </section>
      {requirements.sources.length > 0 && <FarmingSummary title="Tempo stimato" plan={requirements} />}
    </>
  )
}

export default CharacterNeeds
