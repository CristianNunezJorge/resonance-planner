import { useRef } from 'react'
import SelectField, { type SelectGroup } from '../../components/SelectField'
import type { EchoStatRules, GameRules } from '../catalog/types'
import { echoSideId, type EchoSide, type EchoValues } from './echoChoice'
import EchoValueFields from './EchoValueFields'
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
          <EchoValueFields id={id} side={side} statRules={statRules} rules={rules} onChange={onChange} />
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

export default EchoPanel
