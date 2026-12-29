import { useEffect, useRef, useState } from 'react'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { toastShown } from '../../app/toastSlice'
import ConfirmModal from '../../components/ConfirmModal'
import ItemIcon from '../../components/ItemIcon'
import type { CharacterSummary, GameRules, WeaponSummary } from '../catalog/types'
import type { NewWeapon, OwnedWeapon } from './types'
import { useWeaponChanges } from './useWeaponChanges'
import WeaponForm from './WeaponForm'
import { possibleUsers } from './weapons'
import WeaponText from './WeaponText'

interface WeaponCardProps {
  owned: OwnedWeapon
  weapons: WeaponSummary[]
  characters: CharacterSummary[]
  rules: GameRules
  onRemoved: () => void
}

// A weapon of the user: what it is, its goal and who uses it, with the form to change it in the same place
function WeaponCard({ owned, weapons, characters, rules, onRemoved }: WeaponCardProps) {
  const dispatch = useAppDispatch()
  const entries = useAppSelector((state) => state.roster.entries)
  const ownedWeapons = useAppSelector((state) => state.roster.weapons)
  const changes = useWeaponChanges()
  const [isEditing, setIsEditing] = useState(false)
  const [isConfirming, setIsConfirming] = useState(false)
  const [isRemoving, setIsRemoving] = useState(false)
  const editButtonRef = useRef<HTMLButtonElement>(null)
  const returnFocusRef = useRef(false)
  const weapon = weapons.find((item) => item.id === owned.weaponId)
  const name = weapon?.name ?? owned.weaponId
  const user = characters.find((character) => character.id === owned.characterId)
  const titleId = `weapon-${owned.id}-title`

  useEffect(() => {
    if (!isEditing && returnFocusRef.current) {
      returnFocusRef.current = false
      editButtonRef.current?.focus()
    }
  }, [isEditing])

  const closeForm = () => {
    returnFocusRef.current = true
    setIsEditing(false)
  }

  const save = async (values: NewWeapon) => {
    const failure = await changes.update(owned.id, values, `${name}: arma aggiornata.`)
    if (!failure) {
      closeForm()
    }
    return failure
  }

  const remove = async () => {
    setIsRemoving(true)
    const failure = await changes.remove(owned.id, `${name}: arma tolta.`)
    setIsRemoving(false)
    setIsConfirming(false)
    if (failure) {
      dispatch(toastShown(failure.message, 'danger'))
      return
    }
    onRemoved()
  }

  return (
    <article className="card mb-3" aria-labelledby={titleId}>
      <div className="card-body">
        <div className="d-flex gap-3">
          <ItemIcon icon={weapon?.icon ?? null} />
          <div>
            <h3 id={titleId} lang="en" className="h5 mb-1">
              {name}
            </h3>
            <WeaponText owned={owned} weapon={weapon} rules={rules} />
            <p className="small mb-0">{user ? `La usa ${user.name}` : 'Nessuno la usa'}</p>
          </div>
        </div>
        {isEditing ? (
          <div className="mt-3">
            <WeaponForm
              idPrefix={`weapon-${owned.id}`}
              rules={rules}
              weapons={weapons}
              owned={owned}
              usersOf={(item) => possibleUsers(item, owned.id, characters, entries, ownedWeapons)}
              submitLabel="Salva"
              onSubmit={save}
              onCancel={closeForm}
            />
          </div>
        ) : (
          <div className="d-flex justify-content-end gap-2 mt-3">
            <button
              ref={editButtonRef}
              type="button"
              className="btn btn-outline-light btn-sm"
              onClick={() => setIsEditing(true)}
              aria-label={`Modifica ${name}`}
            >
              Modifica
            </button>
            <button
              type="button"
              className="btn btn-outline-danger btn-sm"
              onClick={() => setIsConfirming(true)}
              aria-label={`Rimuovi ${name}`}
            >
              Rimuovi
            </button>
          </div>
        )}
      </div>
      <ConfirmModal
        open={isConfirming}
        title={`Rimuovere ${name}?`}
        message="L'arma esce dalla tua lista con il suo obiettivo. L'inventario e le attività già fatte restano."
        confirmLabel="Rimuovi"
        busy={isRemoving}
        onConfirm={() => void remove()}
        onCancel={() => setIsConfirming(false)}
      />
    </article>
  )
}

export default WeaponCard
