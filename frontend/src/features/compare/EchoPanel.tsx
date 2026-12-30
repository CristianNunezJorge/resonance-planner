import { useRef } from 'react'
import SelectField, { type SelectGroup } from '../../components/SelectField'
import EchoStatFields from '../catalog/EchoStatFields'
import { raritiesOf } from '../catalog/echoStats'
import { formatStars } from '../catalog/format'
import type { EchoStatRules, GameRules } from '../catalog/types'
import { rangeOf } from '../roster/build'
import { echoSideId, maxLevelOf, type EchoSide, type EchoValues } from './echoChoice'
import type { SideKey } from './sideChoice'

interface EchoPanelProps {
  sideKey: SideKey
  title: string
  echoes: SelectGroup[]
  side: EchoSide | null
  statRules: EchoStatRules
  rules: GameRules
  onChoose: (sideId: string) => void
  onChange: (values: EchoValues) => void
}

// The choices of an echo to compare: which one, rarity, level and stats (D156)
function EchoPanel({ sideKey, title, echoes, side, statRules, rules, onChoose, onChange }: EchoPanelProps) {
  const panelRef = useRef<HTMLElement>(null)
  const id = `eco-${sideKey}`
  const sideId = side ? echoSideId(side) : ''

  // The button disappears when it is pressed: the focus moves to its panel (WCAG 2.4.3)
  const reset = () => {
    panelRef.current?.focus()
    onChoose(sideId)
  }

  return (
    <section ref={panelRef} tabIndex={-1} className="info-card" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="h5">
        {title}
      </h2>
      <SelectField
        id={id}
        label="Eco"
        value={sideId}
        onChange={onChoose}
        options={[{ value: '', label: 'Scegli un eco' }, ...echoes]}
      />
      {side && (
        <>
          <Values id={id} side={side} statRules={statRules} rules={rules} onChange={onChange} />
          {side.isCustom && (
            <button type="button" className="btn btn-outline-light btn-sm mt-3" onClick={reset}>
              {side.own ? 'Torna ai valori del roster' : 'Torna ai valori di partenza'}
            </button>
          )}
        </>
      )}
    </section>
  )
}

interface ValuesProps {
  id: string
  side: EchoSide
  statRules: EchoStatRules
  rules: GameRules
  onChange: (values: EchoValues) => void
}

function Values({ id, side, statRules, rules, onChange }: ValuesProps) {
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

export default EchoPanel
