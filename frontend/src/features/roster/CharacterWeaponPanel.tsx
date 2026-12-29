import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { toastShown } from '../../app/toastSlice'
import IconRadioGroup, { type IconOption } from '../../components/IconRadioGroup'
import ItemIcon from '../../components/ItemIcon'
import type { CharacterSummary, GameRules, WeaponSummary } from '../catalog/types'
import { describeGoal } from './format'
import type { OwnedWeapon } from './types'
import { useWeaponChanges } from './useWeaponChanges'
import WeaponForm from './WeaponForm'
import { rulesForWeapon } from './weapons'
import WeaponText from './WeaponText'

interface CharacterWeaponPanelProps {
  character: CharacterSummary
  weapons: WeaponSummary[]
  rules: GameRules
}

// The tab "Arma" of the character page (D149): the weapon that the character uses, with its levels; without one, a
// weapon of the list that nobody uses, or a new one
function CharacterWeaponPanel({ character, weapons, rules }: CharacterWeaponPanelProps) {
  const dispatch = useAppDispatch()
  const ownedWeapons = useAppSelector((state) => state.roster.weapons)
  const changes = useWeaponChanges()
  // One save at a time: "Salva" and "Togli" write the same weapon
  const [isBusy, setIsBusy] = useState(false)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const catalogOf = (owned: OwnedWeapon) => weapons.find((weapon) => weapon.id === owned.weaponId)
  const used = ownedWeapons.find((owned) => owned.characterId === character.id)
  const free = ownedWeapons.filter(
    (owned) => owned.characterId === null && catalogOf(owned)?.weaponType === character.weaponType,
  )
  const usedId = used?.id
  const previousId = useRef(usedId)
  const wasChangedHere = useRef(false)

  // Giving or taking the weapon changes the whole panel: the focus goes to its title (WCAG 2.4.3)
  useEffect(() => {
    if (previousId.current === usedId) {
      return
    }
    previousId.current = usedId
    if (wasChangedHere.current) {
      wasChangedHere.current = false
      headingRef.current?.focus()
    }
  }, [usedId])

  const giveTo = async (owned: OwnedWeapon, characterId: string | null, message: string) => {
    if (isBusy) {
      return
    }
    setIsBusy(true)
    wasChangedHere.current = true
    const failure = await changes.update(owned.id, { ...owned, characterId }, message)
    setIsBusy(false)
    if (failure) {
      wasChangedHere.current = false
      dispatch(toastShown(failure.fields?.characterId ?? failure.message, 'danger'))
    }
  }

  if (used) {
    const weapon = catalogOf(used)
    const name = weapon?.name ?? used.weaponId
    return (
      <div>
        <div className="d-flex gap-3">
          <ItemIcon icon={weapon?.icon ?? null} />
          <div>
            <h2 ref={headingRef} tabIndex={-1} lang="en" className="h5">
              {name}
            </h2>
            <WeaponText owned={used} weapon={weapon} rules={rules} />
          </div>
        </div>
        <div className="mt-3">
          <WeaponForm
            key={used.id}
            idPrefix="character-weapon"
            rules={rules}
            weapons={weapons}
            owned={used}
            characterId={character.id}
            submitLabel="Salva"
            isBlocked={isBusy}
            onSubmit={async (values) => {
              setIsBusy(true)
              const failure = await changes.update(used.id, values, `${name}: arma aggiornata.`)
              setIsBusy(false)
              return failure
            }}
          />
        </div>
        <button
          type="button"
          className="btn btn-outline-light btn-sm"
          aria-disabled={isBusy}
          onClick={() => void giveTo(used, null, `${character.name} non usa più ${name}.`)}
        >
          Togli l'arma al personaggio
        </button>
        <p className="form-text">Resta nella scheda "Armi" del roster, con il suo obiettivo.</p>
      </div>
    )
  }

  return (
    <div>
      <h2 ref={headingRef} tabIndex={-1} className="h5">
        Nessun'arma
      </h2>
      {free.length > 0 && (
        <FreeWeaponForm
          options={free.map((owned) => {
            const weapon = catalogOf(owned)
            const goal = describeGoal(owned, rulesForWeapon(rules, weapon))
            return {
              value: String(owned.id),
              name: weapon?.name ?? owned.weaponId,
              detail: `Affinamento ${owned.refinement} · ${goal}`,
              icon: weapon?.icon ?? null,
            }
          })}
          isBusy={isBusy}
          onChoose={(id) => {
            const owned = free.find((item) => String(item.id) === id)
            if (owned) {
              const name = catalogOf(owned)?.name ?? owned.weaponId
              void giveTo(owned, character.id, `${character.name} ora usa ${name}.`)
            }
          }}
        />
      )}
      <h3 className="h6">Aggiungi un'arma nuova</h3>
      <WeaponForm
        idPrefix="new-weapon"
        rules={rules}
        weapons={weapons}
        weaponType={character.weaponType}
        characterId={character.id}
        submitLabel="Aggiungi"
        isBlocked={isBusy}
        onSubmit={async (values) => {
          setIsBusy(true)
          wasChangedHere.current = true
          const name = weapons.find((weapon) => weapon.id === values.weaponId)?.name ?? values.weaponId
          const failure = await changes.add(values, `${character.name} ora usa ${name}.`)
          setIsBusy(false)
          if (failure) {
            wasChangedHere.current = false
          }
          return failure
        }}
      />
    </div>
  )
}

interface FreeWeaponFormProps {
  options: IconOption[]
  isBusy: boolean
  onChoose: (id: string) => void
}

// The weapons of the user that nobody uses
function FreeWeaponForm({ options, isBusy, onChoose }: FreeWeaponFormProps) {
  const [chosen, setChosen] = useState('')
  // A weapon that is not free anymore cannot stay chosen
  const value = options.some((option) => option.value === chosen) ? chosen : options[0].value

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onChoose(value)
  }

  return (
    <form onSubmit={handleSubmit} className="border rounded p-3 mb-3">
      <IconRadioGroup
        id="free-weapon"
        legend="Usa un'arma che hai già"
        value={value}
        onChange={setChosen}
        options={options}
        hint="Le tue armi di questo tipo che nessuno usa."
      />
      <div className="text-end">
        <button type="submit" className="btn btn-primary" aria-disabled={isBusy}>
          Usa questa
        </button>
      </div>
    </form>
  )
}

export default CharacterWeaponPanel
