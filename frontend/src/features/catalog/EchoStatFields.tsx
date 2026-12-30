import SelectField from '../../components/SelectField'
import { formatStat, mainStatsOf, statName, substatCount, valuesOf } from './echoStats'
import type { EchoStatRules, StatCode, StatValue } from './types'

export interface EchoStatChoice {
  mainStat: StatCode | null
  // In the order they were written. The ones that a lower level does not allow stay here, hidden, until another one
  // changes: so a level chosen by mistake loses nothing
  substats: StatValue[]
}

interface EchoStatFieldsProps {
  // Prefix of the ids of the fields, unique in the page
  id: string
  cost: number
  rarity: number
  level: number
  rules: EchoStatRules
  value: EchoStatChoice
  onChange: (value: EchoStatChoice) => void
}

const NONE = ''

// The main stat and the substats of an echo (D156), only with the values that exist in the game
function EchoStatFields({ id, cost, rarity, level, rules, value, onChange }: EchoStatFieldsProps) {
  const count = substatCount(rules, rarity, level)
  const visible = value.substats.slice(0, count)
  // One row more than the substats already written, for the next one
  const rows = Array.from({ length: Math.min(count, visible.length + 1) }, (_, index) => index)

  const changeSubstat = (index: number, substat: StatValue | null) =>
    onChange({
      ...value,
      substats: [...visible.slice(0, index), ...(substat ? [substat] : []), ...visible.slice(index + 1)],
    })

  return (
    <>
      <SelectField
        id={`${id}-main`}
        label="Statistica principale"
        value={value.mainStat ?? NONE}
        onChange={(stat) => onChange({ ...value, mainStat: stat === NONE ? null : stat })}
        options={[
          { value: NONE, label: 'Non indicata' },
          ...mainStatsOf(rules, cost).map((stat) => ({ value: stat, label: statName(stat) })),
        ]}
      />
      <fieldset>
        <legend className="fs-6 mb-2">Statistiche secondarie</legend>
        {count === 0 && (
          <p className="small text-body-secondary">
            {(rules.maxSubstats[rarity] ?? 0) === 0
              ? 'Con questa rarità non ce ne sono.'
              : `La prima arriva al livello ${rules.levelsPerSubstat}.`}
          </p>
        )}
        {rows.map((index) => (
          <SubstatRow
            key={index}
            id={`${id}-sub-${index + 1}`}
            position={index + 1}
            substat={visible[index]}
            taken={visible.map(({ stat }) => stat)}
            rules={rules}
            onChange={(substat) => changeSubstat(index, substat)}
          />
        ))}
      </fieldset>
    </>
  )
}

interface SubstatRowProps {
  id: string
  position: number
  substat: StatValue | undefined
  // The substats already written: an echo never has the same one twice
  taken: StatCode[]
  rules: EchoStatRules
  onChange: (substat: StatValue | null) => void
}

function SubstatRow({ id, position, substat, taken, rules, onChange }: SubstatRowProps) {
  const free = rules.substats.filter(({ stat }) => stat === substat?.stat || !taken.includes(stat))
  return (
    <div className="row gx-2">
      <div className="col-7">
        <SelectField
          id={id}
          label={`Secondaria ${position}`}
          value={substat?.stat ?? NONE}
          onChange={(stat) => onChange(stat === NONE ? null : { stat, value: valuesOf(rules, stat)[0] })}
          options={[
            { value: NONE, label: 'Nessuna' },
            ...free.map(({ stat }) => ({ value: stat, label: statName(stat) })),
          ]}
        />
      </div>
      {substat && (
        <div className="col-5">
          <SelectField
            id={`${id}-value`}
            label={`Valore ${position}`}
            value={String(substat.value)}
            onChange={(value) => onChange({ ...substat, value: Number(value) })}
            options={valuesOf(rules, substat.stat).map((value) => ({
              value: String(value),
              label: formatStat({ stat: substat.stat, value }),
            }))}
          />
        </div>
      )}
    </div>
  )
}

export default EchoStatFields
