import { useRef, type ReactNode } from 'react'
import SelectField, { type SelectGroup } from '../../components/SelectField'
import type { CharacterSkill, GameRules } from '../catalog/types'
import LevelPicker from '../progress/LevelPicker'
import { highestLevelOf, lowestLevelOf, rangeOf, skillLevelLabel, skillNameOf, trackOf } from '../roster/build'
import { leveledSkillsOf, type CompareSide } from './compare'
import type { SideChoice, SideKey } from './sideChoice'
import type { SideState } from './useCompareSide'

interface SidePanelProps {
  sideKey: SideKey
  title: string
  characters: SelectGroup[]
  choice: SideChoice
  state: SideState
  rules: GameRules
  // What the character wears is not as at the start
  isGearCustom: boolean
  // The fields of weapon and echoes
  gear: ReactNode
  // Another character, or the same one as at the start
  onChoose: (sideId: string) => void
  onChange: (choice: SideChoice) => void
}

// The choices of a side: who it is, and then every value that can be changed (D156)
function SidePanel(props: SidePanelProps) {
  const { sideKey, title, characters, choice, state, rules, isGearCustom, gear, onChoose, onChange } = props
  const panelRef = useRef<HTMLElement>(null)

  // The button disappears when it is pressed: the focus moves to its panel (WCAG 2.4.3)
  const reset = () => {
    panelRef.current?.focus()
    onChoose(choice.sideId)
  }

  return (
    <section ref={panelRef} tabIndex={-1} className="info-card" aria-labelledby={`${sideKey}-title`}>
      <h2 id={`${sideKey}-title`} className="h5">
        {title}
      </h2>
      <SelectField
        id={`${sideKey}-character`}
        label="Personaggio"
        value={choice.sideId}
        onChange={onChoose}
        options={[{ value: '', label: 'Scegli un personaggio' }, ...characters]}
      />
      {state.status === 'ready' && (
        <>
          <SideValues sideKey={sideKey} side={state.side} choice={choice} rules={rules} onChange={onChange} />
          {gear}
          {(state.side.isCustom || isGearCustom) && (
            <button type="button" className="btn btn-outline-light btn-sm mt-3" onClick={reset}>
              {state.side.own ? 'Torna ai valori del roster' : 'Torna ai valori di partenza'}
            </button>
          )}
        </>
      )}
    </section>
  )
}

interface SideValuesProps {
  sideKey: SideKey
  side: CompareSide
  choice: SideChoice
  rules: GameRules
  onChange: (choice: SideChoice) => void
}

function SideValues({ sideKey, side, choice, rules, onChange }: SideValuesProps) {
  const { detail, level, chainNodes, skillLevels } = side
  const skills = leveledSkillsOf(detail)
  const mainSkills = skills.filter((skill) => trackOf(skill) === 'MAIN_SKILL')
  const highestMain = Math.max(...mainSkills.map((skill) => highestLevelOf(skill, side.rank, detail)))

  const changeSkills = (levelOf: (skill: CharacterSkill) => number) =>
    onChange({ ...choice, skillLevels: skills.map(levelOf) })

  return (
    <>
      <div className="compare-values">
        <LevelPicker
          id={sideKey}
          label="Livello"
          value={level}
          rules={rules}
          ascensionLabel={(cap) => `Ascensione del livello ${cap} fatta`}
          onLevel={(chosen) => onChange({ ...choice, level: { level: chosen, ascended: false } })}
          onAscension={(ascended) => onChange({ ...choice, level: { ...level, ascended } })}
        />
        <SelectField
          id={`${sideKey}-chain`}
          label="Nodi della catena"
          value={String(chainNodes)}
          onChange={(nodes) => onChange({ ...choice, chainNodes: Number(nodes) })}
          options={optionsOf(rangeOf(0, detail.resonanceChain.length), String)}
        />
      </div>
      <details>
        <summary>Livelli delle abilità</summary>
        <p className="small text-body-secondary mt-2">
          Il massimo dipende dall'ascensione: a questo livello le abilità principali arrivano a {highestMain}.
        </p>
        <SelectField
          id={`${sideKey}-all-main`}
          label="Tutte le abilità principali"
          value={commonLevelOf(mainSkills, skillLevels)}
          onChange={(value) =>
            value !== '' &&
            changeSkills((skill) => (mainSkills.includes(skill) ? Number(value) : skillLevels[skill.id]))
          }
          options={[{ value: '', label: 'Livelli diversi' }, ...optionsOf(rangeOf(1, highestMain), String)]}
        />
        <div className="compare-values align-items-end">
          {skills.map((skill) => (
            <SelectField
              key={skill.id}
              id={`${sideKey}-${skill.id}`}
              label={skillNameOf(skill)}
              value={String(skillLevels[skill.id])}
              onChange={(value) =>
                changeSkills((other) => (other === skill ? Number(value) : skillLevels[other.id]))
              }
              options={optionsOf(
                rangeOf(lowestLevelOf(skill), highestLevelOf(skill, side.rank, detail)),
                (value) => skillLevelLabel(skill, value),
              )}
            />
          ))}
        </div>
      </details>
    </>
  )
}

function optionsOf(values: number[], labelOf: (value: number) => string) {
  return values.map((value) => ({ value: String(value), label: labelOf(value) }))
}

// The level of all these skills, or nothing when they are not at the same one
function commonLevelOf(skills: CharacterSkill[], levels: Record<string, number>): string {
  const found = new Set(skills.map((skill) => levels[skill.id]))
  return found.size === 1 ? String([...found][0]) : ''
}

export default SidePanel
