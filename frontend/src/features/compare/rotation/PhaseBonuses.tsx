import { useRef, useState } from 'react'
import FormField from '../../../components/FormField'
import LazyDetails from '../../../components/LazyDetails'
import SelectField from '../../../components/SelectField'
import { isPointStat, statName } from '../../catalog/echoStats'
import { describeBonus } from './modifiers'
import {
  bonusValueOf,
  MAX_BONUSES,
  WRITABLE_DAMAGE,
  WRITABLE_KINDS,
  WRITABLE_STATS,
  type BonusCode,
  type WrittenBonus,
} from './rotation'

interface PhaseBonusesProps {
  id: string
  bonuses: WrittenBonus[]
  onChange: (bonuses: WrittenBonus[]) => void
}

const OPTIONS = [
  { label: 'Statistiche', options: WRITABLE_STATS.map(statOption) },
  { label: 'Danni', options: WRITABLE_DAMAGE.map(statOption) },
  {
    label: 'Sul nemico e sul totale',
    options: Object.entries(WRITABLE_KINDS).map(([value, label]) => ({ value, label: `${label}, in percentuale` })),
  },
]

function statOption(stat: string) {
  return { value: stat, label: isPointStat(stat) ? `${stat}, in punti` : statName(stat) }
}

// What is not in the list of the effects: the food, a companion, an effect that the page does not know
function PhaseBonuses({ id, bonuses, onChange }: PhaseBonusesProps) {
  const listRef = useRef<HTMLDivElement>(null)
  const [code, setCode] = useState<BonusCode>('ATK_PERCENT')
  const [text, setText] = useState('')
  const [hasError, setHasError] = useState(false)

  const add = () => {
    const value = bonusValueOf(text)
    setHasError(value === null)
    if (value !== null) {
      // After the last one the button disappears: the focus moves to the list (WCAG 2.4.3)
      if (bonuses.length + 1 === MAX_BONUSES) {
        listRef.current?.focus()
      }
      onChange([...bonuses, { code, value }])
      setText('')
    }
  }

  // What is pressed disappears with its line: the focus moves to the list (WCAG 2.4.3)
  const remove = (index: number) => {
    listRef.current?.focus()
    onChange(bonuses.filter((_, place) => place !== index))
  }

  return (
    <LazyDetails summary={`Bonus scritti da te: ${bonuses.length || 'nessuno'}`} className="mb-3">
      <div className="mt-2">
        <p className="small">
          Per quello che qui non c'è: il cibo, un compagno di squadra, un effetto che la pagina non sa calcolare.
        </p>
        <div ref={listRef} tabIndex={-1}>
          {bonuses.length > 0 && (
            <ul className="rotation-moves">
              {bonuses.map((bonus, index) => (
                <li key={index}>
                  <span className="rotation-move-name">{describeBonus(bonus)}</span>
                  <button type="button" className="btn btn-outline-light btn-sm" onClick={() => remove(index)}>
                    Togli<span className="visually-hidden"> {describeBonus(bonus)}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        {bonuses.length < MAX_BONUSES && (
          <>
            <div className="compare-values">
              <SelectField id={`${id}-bonus`} label="Bonus" value={code} onChange={setCode} options={OPTIONS} />
              <FormField
                id={`${id}-bonus-value`}
                label="Valore"
                value={text}
                onChange={setText}
                inputMode="decimal"
                autoComplete="off"
                error={hasError ? 'Un numero più grande di 0, fino a 10000.' : undefined}
              />
            </div>
            <button type="button" className="btn btn-outline-light btn-sm" onClick={add}>
              Aggiungi il bonus
            </button>
          </>
        )}
      </div>
    </LazyDetails>
  )
}

export default PhaseBonuses
