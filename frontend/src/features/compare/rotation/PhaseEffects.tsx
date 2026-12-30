import LazyDetails from '../../../components/LazyDetails'
import NumberField from '../../../components/NumberField'
import GameText from '../../catalog/GameText'
import type { ConditionalEffect } from '../../catalog/types'
import BonusSourceLabel from '../BonusSourceLabel'
import { describeEffect } from './modifiers'
import type { ActiveEffect } from './rotation'
import type { Companion } from './RotationPanel'

interface PhaseEffectsProps {
  id: string
  // The ones of what the character wears and unlocked, null until they are known
  effects: ConditionalEffect[] | null
  companions?: Companion[]
  isLoading: boolean
  chosen: ActiveEffect[]
  onChange: (effects: ActiveEffect[]) => void
}

// The effects with a condition: the text of the game says when they are on, and who plays knows if it happens. First the
// ones of the character, then what each companion gives
function PhaseEffects({ id, effects, companions = [], isLoading, chosen, onChange }: PhaseEffectsProps) {
  const conditional = effects?.filter(({ isAlwaysOn }) => !isAlwaysOn) ?? []
  const count = conditional.filter((effect) => chosen.some(({ effectId }) => effectId === effect.id)).length
  const without = (effectId: string) => chosen.filter((item) => item.effectId !== effectId)
  const listOf = (giverId: string | null) => {
    const given = effects?.filter((effect) => (effect.giverId ?? null) === giverId) ?? []
    return given.length === 0 ? null : (
      <ul className="rotation-effects">
        {given.map((effect) => (
          <EffectItem
            key={effect.id}
            id={`${id}-${effect.id}`}
            effect={effect}
            stacks={chosen.find(({ effectId }) => effectId === effect.id)?.stacks ?? null}
            onChange={(stacks) =>
              onChange(
                stacks === null ? without(effect.id) : [...without(effect.id), { effectId: effect.id, stacks }],
              )
            }
          />
        ))}
      </ul>
    )
  }
  return (
    <LazyDetails
      summary={`Effetti con una condizione${effects ? `: accesi ${count} su ${conditional.length}` : ''}`}
      className="mb-3"
    >
      {!effects && <p className="mb-0">Effetti {isLoading ? 'in arrivo…' : 'non disponibili.'}</p>}
      {effects?.length === 0 && (
        <p className="mb-0">Nessuno, con quello che il personaggio indossa e ha sbloccato.</p>
      )}
      {listOf(null)}
      {companions.map(({ id: giverId, name }) => {
        const list = listOf(giverId)
        return (
          list && (
            <div key={giverId}>
              <h5 className="h6">Da {name}</h5>
              {list}
            </div>
          )
        )
      })}
    </LazyDetails>
  )
}

interface EffectItemProps {
  id: string
  effect: ConditionalEffect
  // How many times it counts, null when it is off
  stacks: number | null
  onChange: (stacks: number | null) => void
}

function EffectItem({ id, effect, stacks, onChange }: EffectItemProps) {
  const { maxStacks, isAlwaysOn, target, mode, group } = effect
  const title = (
    <>
      {describeEffect(effect)}
      <span className="compare-side">
        <BonusSourceLabel {...effect} />
        {isAlwaysOn && ' · sempre attivo, già contato'}
        {target === 'NEXT' && ' · solo per chi entra in campo dopo'}
        {mode && (
          <>
            {' '}
            · solo in <span lang="en">{mode}</span>
          </>
        )}
        {group && ' · non si somma con un altro di questo elenco: conta il più forte'}
      </span>
    </>
  )
  return (
    <li>
      {isAlwaysOn ? (
        title
      ) : (
        <div className="form-check form-switch">
          <input
            type="checkbox"
            role="switch"
            className="form-check-input"
            id={id}
            checked={stacks !== null}
            onChange={(event) => onChange(event.target.checked ? maxStacks : null)}
            aria-describedby={`${id}-text`}
          />
          <label htmlFor={id} className="form-check-label">
            {title}
          </label>
        </div>
      )}
      {stacks !== null && maxStacks > 1 && (
        <NumberField
          id={`${id}-stacks`}
          label={`Quante volte conta, da 1 a ${maxStacks}`}
          value={Math.min(stacks, maxStacks)}
          min={1}
          max={maxStacks}
          onChange={(value) => onChange(value ?? stacks)}
        />
      )}
      <div id={`${id}-text`} className="small">
        <GameText text={effect.text} />
      </div>
    </li>
  )
}

export default PhaseEffects
