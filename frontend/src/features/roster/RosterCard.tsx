import { useState } from 'react'
import { Link } from 'react-router'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { toastShown } from '../../app/toastSlice'
import CharacterShowcase from '../../components/CharacterShowcase'
import ConfirmModal from '../../components/ConfirmModal'
import { formatGameTerm } from '../catalog/format'
import type { CharacterSummary, GameRules } from '../catalog/types'
import { describeGoal } from './format'
import MaterialsProgress from './MaterialsProgress'
import MissingMaterials from './MissingMaterials'
import { characterPath } from './paths'
import { removeCharacter, requirementsOf } from './rosterSlice'
import type { RosterEntry } from './types'

interface RosterCardProps {
  entry: RosterEntry
  // Missing only if the catalog changed: then the identifier stands for the name
  character: CharacterSummary | undefined
  rules: GameRules
  onRemoved: () => void
}

// A character of the roster (P5): goal, how much of the materials is already owned and what is missing, with the
// link to its page, where the goals change (D149), and the button to remove it after a confirmation (D69, D116)
function RosterCard({ entry, character, rules, onRemoved }: RosterCardProps) {
  const dispatch = useAppDispatch()
  const requirements = useAppSelector((state) => requirementsOf(state, entry.characterId))
  const [isConfirming, setIsConfirming] = useState(false)
  const [isRemoving, setIsRemoving] = useState(false)
  const name = character?.name ?? entry.characterId
  const titleId = `roster-${entry.characterId}-title`
  const progressId = `roster-${entry.characterId}-progress`

  const remove = async () => {
    setIsRemoving(true)
    const result = await dispatch(removeCharacter(entry.characterId))
    setIsRemoving(false)
    setIsConfirming(false)
    if (removeCharacter.rejected.match(result)) {
      dispatch(toastShown(result.payload?.message ?? 'Non è stato possibile rimuovere il personaggio.', 'danger'))
      return
    }
    dispatch(toastShown(`${name} è uscito dal roster.`))
    onRemoved()
  }

  const missing = requirements ? requirements.materials.filter((line) => line.missing > 0) : []

  return (
    <article className="card mb-3" aria-labelledby={titleId}>
      <div className="card-body">
        <div className="row g-3 g-lg-4">
          {character && (
            <div className="col-sm-5 col-md-4 col-xl-3">
              <CharacterShowcase character={character}>
                <h3 id={titleId} className="h5 mb-2">
                  {name}
                </h3>
                <p className="mb-0">
                  <span className={`badge element-${character.element.toLowerCase()}`}>
                    {formatGameTerm(character.element)}
                  </span>{' '}
                  <span className="small text-body-secondary">{formatGameTerm(character.weaponType)}</span>
                </p>
              </CharacterShowcase>
            </div>
          )}
          <div className="col">
            {!character && (
              <h3 id={titleId} className="h5 mb-1">
                {name}
              </h3>
            )}
            <p className="mb-2">{describeGoal(entry, rules)}</p>
            {requirements && (
              <>
                <MaterialsProgress id={progressId} percent={requirements.completionPercent} />
                {requirements.materials.length === 0 ? (
                  <p className="small mb-0">Obiettivo raggiunto: non serve altro.</p>
                ) : missing.length === 0 ? (
                  <p className="small mb-0">Hai già tutti i materiali che servono.</p>
                ) : (
                  <>
                    <p className="small mb-2">
                      <span className="fw-semibold">Mancano:</span>
                      {requirements.containsEstimates && (
                        <>
                          {' '}
                          <span className="badge text-bg-secondary">stima</span>
                        </>
                      )}
                    </p>
                    <MissingMaterials materials={missing} />
                  </>
                )}
              </>
            )}
            <div className="d-flex justify-content-end gap-2 mt-3">
              <Link
                to={characterPath(entry.characterId)}
                className="btn btn-outline-light btn-sm"
                aria-label={`Obiettivi di ${name}`}
              >
                Obiettivi
              </Link>
              <button
                type="button"
                className="btn btn-outline-danger btn-sm"
                onClick={() => setIsConfirming(true)}
                aria-label={`Rimuovi ${name}`}
              >
                Rimuovi
              </button>
            </div>
          </div>
        </div>
      </div>
      <ConfirmModal
        open={isConfirming}
        title={`Rimuovere ${name} dal roster?`}
        message="Il personaggio esce dal roster con i suoi obiettivi. La sua arma, l'inventario e le attività già fatte restano."
        confirmLabel="Rimuovi"
        busy={isRemoving}
        onConfirm={() => void remove()}
        onCancel={() => setIsConfirming(false)}
      />
    </article>
  )
}

export default RosterCard
