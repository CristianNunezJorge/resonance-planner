import SelectField from '../../components/SelectField'
import EchoStatFields from '../catalog/EchoStatFields'
import { raritiesOf } from '../catalog/echoStats'
import { formatStars } from '../catalog/format'
import type { EchoStatRules, GameRules } from '../catalog/types'
import { rangeOf } from '../roster/build'
import { maxLevelOf, type EchoSide, type EchoValues } from './echoChoice'

interface EchoValueFieldsProps {
  // Prefix of the ids of the fields, unique in the page
  id: string
  side: EchoSide
  statRules: EchoStatRules
  rules: GameRules
  onChange: (values: EchoValues) => void
}

// Rarity, level and stats of an echo in a comparison
function EchoValueFields({ id, side, statRules, rules, onChange }: EchoValueFieldsProps) {
  const { echo, rarity, level, mainStat, substats } = side
  const values = { rarity, level, mainStat, substats }

  // An echo at its maximum stays at the maximum
  const changeRarity = (next: number) => {
    const isAtMaximum = level === maxLevelOf(rules, rarity)
    const highest = maxLevelOf(rules, next)
    onChange({ ...values, rarity: next, level: isAtMaximum ? highest : Math.min(level, highest) })
  }

  return (
    <>
      <div className="compare-values">
        <SelectField
          id={`${id}-rarity`}
          label="Rarità"
          value={String(rarity)}
          onChange={(value) => changeRarity(Number(value))}
          options={raritiesOf(echo).map((value) => ({ value: String(value), label: formatStars(value) }))}
        />
        <SelectField
          id={`${id}-level`}
          label="Livello"
          value={String(level)}
          onChange={(value) => onChange({ ...values, level: Number(value) })}
          options={rangeOf(0, maxLevelOf(rules, rarity)).map((value) => ({
            value: String(value),
            label: `+${value}`,
          }))}
        />
      </div>
      <EchoStatFields
        id={id}
        cost={echo.cost}
        rarity={rarity}
        level={level}
        rules={statRules}
        value={{ mainStat, substats }}
        onChange={(stats) => onChange({ ...values, ...stats })}
      />
    </>
  )
}

export default EchoValueFields
