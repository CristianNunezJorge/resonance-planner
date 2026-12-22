import { useState } from 'react'
import type { RequestFailure } from '../../api/client'
import SelectField from '../../components/SelectField'
import type { GameRules, ResonanceChainNode } from '../catalog/types'
import { ECHO_SLOTS, rangeOf, withCurrent, withRarity } from './build'
import BuildForm from './BuildForm'
import LevelRow from './LevelRow'
import type { EchoProgress } from './types'

interface EchoesPanelProps {
  chain: ResonanceChainNode[]
  rules: GameRules
  savedChainNodes: number
  savedEchoes: EchoProgress[]
  isSaving: boolean
  onSave: (chainNodes: number, echoes: EchoProgress[]) => Promise<RequestFailure | null>
}

const EMPTY_SLOT = ''

const bySlot = (echoes: EchoProgress[]) => [...echoes].sort((first, second) => first.slot - second.slot)
const levelOptions = (first: number, last: number) =>
  rangeOf(first, last).map((level) => ({ value: String(level), label: `+${level}` }))

// The tab "Eco e catena": up to five echoes with rarity, level now and goal (their statistics are not kept, D145), and
// how many nodes of the resonance chain are unlocked. The chain needs copies of the character, not materials.
function EchoesPanel({ chain, rules, savedChainNodes, savedEchoes, isSaving, onSave }: EchoesPanelProps) {
  const [echoes, setEchoes] = useState(savedEchoes)
  const [chainNodes, setChainNodes] = useState(savedChainNodes)
  const [error, setError] = useState<string | null>(null)

  const maxLevels = rules.echoMaxLevels ?? {}
  const rarities = Object.keys(maxLevels).sort((first, second) => Number(second) - Number(first))
  const isDirty =
    chainNodes !== savedChainNodes || JSON.stringify(bySlot(echoes)) !== JSON.stringify(bySlot(savedEchoes))

  const replace = (slot: number, echo: EchoProgress | null) =>
    setEchoes((previous) => bySlot([...previous.filter((item) => item.slot !== slot), ...(echo ? [echo] : [])]))

  const save = async () => {
    setError(null)
    const failure = await onSave(chainNodes, echoes)
    if (failure) {
      setError(Object.values(failure.fields ?? {})[0] ?? failure.message)
    }
  }

  const raritySelect = (slot: number, echo: EchoProgress | undefined) => (
    <SelectField
      id={`echo-${slot}-rarity`}
      label="Rarità"
      value={echo ? String(echo.rarity) : EMPTY_SLOT}
      onChange={(value) =>
        replace(slot, value === EMPTY_SLOT ? null : withRarity(slot, echo, Number(value), maxLevels[value]))
      }
      options={[
        { value: EMPTY_SLOT, label: 'Nessun eco' },
        ...rarities.map((rarity) => ({ value: rarity, label: `${rarity} stelle` })),
      ]}
    />
  )

  const levelRow = (slot: number, echo: EchoProgress) => {
    const levels = { current: echo.currentLevel, target: echo.targetLevel }
    const maxLevel = maxLevels[echo.rarity] ?? echo.targetLevel
    return (
      <LevelRow
        id={`echo-${slot}`}
        levels={levels}
        currentOptions={levelOptions(0, maxLevel)}
        targetOptions={levelOptions(echo.currentLevel, maxLevel)}
        onCurrent={(level) => {
          const { current, target } = withCurrent(levels, level)
          replace(slot, { ...echo, currentLevel: current, targetLevel: target })
        }}
        onTarget={(targetLevel) => replace(slot, { ...echo, targetLevel })}
      />
    )
  }

  return (
    <BuildForm label="Eco e catena" isDirty={isDirty} isSaving={isSaving} error={error} onSubmit={() => void save()}>
      <section className="mb-4">
        <h2 className="h5">Eco</h2>
        <p className="text-body-secondary">
          Bastano rarità e livello: servono a calcolare l'EXP e gli Shell Credit. I tuner non sono nel conto.
        </p>
        {/* The previous backend, still running during a deploy, does not send the maximum levels */}
        {rarities.length === 0 && <p role="alert">Gli eco non sono disponibili ora: ricarica la pagina tra poco.</p>}
        {rarities.length > 0 &&
          ECHO_SLOTS.map((slot) => {
            const echo = echoes.find((item) => item.slot === slot)
            return (
              <fieldset key={slot} className="border-top pt-3">
                <legend className="fs-6 fw-semibold mb-2">Eco {slot}</legend>
                <div className="row gx-3">
                  <div className="col-12 col-md-4">{raritySelect(slot, echo)}</div>
                  {echo && <div className="col-12 col-md-8">{levelRow(slot, echo)}</div>}
                </div>
              </fieldset>
            )
          })}
      </section>
      <section className="mb-4">
        <h2 className="h5">Catena di risonanza</h2>
        <SelectField
          id="chain-nodes"
          label="Nodi sbloccati"
          value={String(chainNodes)}
          onChange={(value) => setChainNodes(Number(value))}
          options={rangeOf(0, chain.length).map((count) => ({
            value: String(count),
            label: `${count} di ${chain.length}`,
          }))}
          hint="Si sbloccano con le copie del personaggio, non con i materiali: non entrano nel piano."
        />
        <ol className="mb-0">
          {chain.map((node) => (
            <li key={node.position} className="mb-1">
              <details>
                <summary>
                  <span lang="en">{node.name}</span>
                  {node.position <= chainNodes && <span className="badge text-bg-secondary ms-2">Sbloccato</span>}
                </summary>
                <p lang="en" className="small text-body-secondary mt-1 mb-2 text-pre-line">
                  {node.description}
                </p>
              </details>
            </li>
          ))}
        </ol>
      </section>
    </BuildForm>
  )
}

export default EchoesPanel
