import { useEffect, useRef, useState } from 'react'
import { useAppSelector } from '../../app/hooks'
import EmptyState from '../../components/EmptyState'
import type { CharacterSummary, GameRules, WeaponSummary } from '../catalog/types'
import type { NewWeapon } from './types'
import { useWeaponChanges } from './useWeaponChanges'
import WeaponCard from './WeaponCard'
import WeaponForm from './WeaponForm'
import { possibleUsers } from './weapons'

interface WeaponsPanelProps {
  weapons: WeaponSummary[]
  characters: CharacterSummary[]
  rules: GameRules
}

// The tab "Armi" of P5 (D149): every weapon of the user, also the ones that no character uses
function WeaponsPanel({ weapons, characters, rules }: WeaponsPanelProps) {
  const entries = useAppSelector((state) => state.roster.entries)
  const owned = useAppSelector((state) => state.roster.weapons)
  const changes = useWeaponChanges()
  const [isAdding, setIsAdding] = useState(false)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const addButtonRef = useRef<HTMLButtonElement>(null)
  const returnFocusRef = useRef(false)

  // The form is gone: the focus goes back to the button that opened it (WCAG 2.4.3)
  useEffect(() => {
    if (!isAdding && returnFocusRef.current) {
      returnFocusRef.current = false
      addButtonRef.current?.focus()
    }
  }, [isAdding])

  const closeForm = () => {
    returnFocusRef.current = true
    setIsAdding(false)
  }

  const add = async (weapon: NewWeapon) => {
    const name = weapons.find((item) => item.id === weapon.weaponId)?.name ?? weapon.weaponId
    const failure = await changes.add(weapon, `${name}: arma aggiunta.`)
    if (!failure) {
      closeForm()
    }
    return failure
  }

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h2 ref={headingRef} tabIndex={-1} className="h4 mb-0">
          Le tue armi
        </h2>
        {!isAdding && (
          <button ref={addButtonRef} type="button" className="btn btn-primary" onClick={() => setIsAdding(true)}>
            Aggiungi un'arma
          </button>
        )}
      </div>
      {isAdding && (
        <WeaponForm
          idPrefix="add-weapon"
          rules={rules}
          weapons={weapons}
          usersOf={(weapon) => possibleUsers(weapon, null, characters, entries, owned)}
          submitLabel="Aggiungi"
          onSubmit={add}
          onCancel={closeForm}
        />
      )}
      {owned.length === 0 && !isAdding && <EmptyState message="Nessuna arma: aggiungi quelle che vuoi far crescere." />}
      {owned.map((item) => (
        <WeaponCard
          key={item.id}
          owned={item}
          weapons={weapons}
          characters={characters}
          rules={rules}
          onRemoved={() => headingRef.current?.focus()}
        />
      ))}
    </div>
  )
}

export default WeaponsPanel
