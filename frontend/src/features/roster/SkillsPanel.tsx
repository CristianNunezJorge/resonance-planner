import { useState } from 'react'
import type { RequestFailure } from '../../api/client'
import type { CharacterDetail, CharacterSkill } from '../catalog/types'
import {
  highestLevelOf,
  lowestLevelOf,
  rangeOf,
  skillDraftOf,
  skillKindOf,
  skillLevelLabel,
  skillNameOf,
  skillsToSave,
  trackOf,
  withCurrent,
  type LevelPair,
} from './build'
import BuildForm from './BuildForm'
import LevelRow from './LevelRow'
import type { Progress, SkillProgress } from './types'

interface SkillsPanelProps {
  detail: CharacterDetail
  // The ranks of the character: they decide which levels can be chosen (D145)
  progress: Progress
  saved: SkillProgress[]
  isSaving: boolean
  onSave: (skills: SkillProgress[]) => Promise<RequestFailure | null>
}

// The goals that players choose most for the five main skills
const MAIN_GOALS = [6, 8, 10]
const SKILL_FIELD = /^skills\[(\d+)\]/

// The tab "Abilità": level now and goal of every skill with levels. The buttons at the top fill the goals, so nobody
// has to write twenty of them by hand (D149)
function SkillsPanel({ detail, progress, saved, isSaving, onSave }: SkillsPanelProps) {
  const skills = detail.skills.filter((skill) => trackOf(skill) !== null)
  const mainSkills = skills.filter((skill) => trackOf(skill) === 'MAIN_SKILL')
  const otherSkills = skills.filter((skill) => trackOf(skill) !== 'MAIN_SKILL')
  const [draft, setDraft] = useState(() => skillDraftOf(skills, saved))
  const [error, setError] = useState<string | null>(null)

  const toSave = skillsToSave(skills, draft)
  const isDirty = JSON.stringify(toSave) !== JSON.stringify(skillsToSave(skills, skillDraftOf(skills, saved)))
  const highestGoalOf = (skill: CharacterSkill) => highestLevelOf(skill, progress.targetRank, detail)

  const change = (skill: CharacterSkill, levels: LevelPair) =>
    setDraft((previous) => ({ ...previous, [skill.id]: levels }))

  // A goal never goes over what the rank allows, nor under the level now
  const setGoals = (changed: CharacterSkill[], goal: number) =>
    setDraft((previous) => ({
      ...previous,
      ...Object.fromEntries(
        changed.map((skill) => {
          const { current } = previous[skill.id]
          return [skill.id, { current, target: Math.max(current, Math.min(goal, highestGoalOf(skill))) }]
        }),
      ),
    }))

  const save = async () => {
    setError(null)
    const failure = await onSave(toSave)
    if (failure) {
      setError(describeFailure(failure, toSave, skills))
    }
  }

  const rowOf = (skill: CharacterSkill) => {
    const levels = draft[skill.id]
    const kind = skillKindOf(skill)
    // A level saved before stays in the list even if the rank is now lower: the server says what to change
    const optionsOf = (first: number, last: number) =>
      rangeOf(first, last).map((level) => ({ value: String(level), label: skillLevelLabel(skill, level) }))
    return (
      <fieldset key={skill.id} className="border-top pt-3">
        <legend className="fs-6 fw-semibold mb-2">
          {/* The names of the game are in English, the numbered bonuses in Italian */}
          <span lang={skill.name === null ? undefined : 'en'}>{skillNameOf(skill)}</span>
          {kind && <span className="small fw-normal text-body-secondary"> · {kind}</span>}
        </legend>
        <LevelRow
          id={skill.id}
          levels={levels}
          currentOptions={optionsOf(
            lowestLevelOf(skill),
            Math.max(levels.current, highestLevelOf(skill, progress.currentRank, detail)),
          )}
          targetOptions={optionsOf(levels.current, Math.max(levels.target, highestGoalOf(skill)))}
          onCurrent={(level) => change(skill, withCurrent(levels, level))}
          onTarget={(target) => change(skill, { ...levels, target })}
        />
      </fieldset>
    )
  }

  return (
    <BuildForm label="Abilità" isDirty={isDirty} isSaving={isSaving} error={error} onSubmit={() => void save()}>
      <p className="text-body-secondary">
        I livelli che puoi scegliere dipendono dalle ascensioni: quelle fatte per il livello attuale, quelle del tuo
        obiettivo per l'obiettivo. Per salire di più cambia prima i livelli del personaggio.
      </p>
      <section className="mb-4">
        <h2 className="h5">Abilità principali</h2>
        <div role="group" aria-label="Obiettivo di tutte le abilità principali" className="d-flex flex-wrap gap-2 mb-3">
          {MAIN_GOALS.map((goal) => (
            <button
              key={goal}
              type="button"
              className="btn btn-outline-light btn-sm"
              onClick={() => setGoals(mainSkills, goal)}
            >
              Tutte a {goal}
            </button>
          ))}
        </div>
        {mainSkills.map(rowOf)}
      </section>
      <section className="mb-4">
        <h2 className="h5">Abilità innate e bonus</h2>
        <button
          type="button"
          className="btn btn-outline-light btn-sm mb-3"
          onClick={() => setGoals(otherSkills, Number.MAX_SAFE_INTEGER)}
        >
          Tutti al massimo
        </button>
        {otherSkills.map(rowOf)}
      </section>
    </BuildForm>
  )
}

// The first field that the server refused, with the name of its skill: "Radiant Surge: Con le ascensioni..."
function describeFailure(failure: RequestFailure, sent: SkillProgress[], skills: CharacterSkill[]): string {
  const [field, message] = Object.entries(failure.fields ?? {})[0] ?? []
  const index = field?.match(SKILL_FIELD)?.[1]
  const skill = index === undefined ? undefined : skills.find(({ id }) => id === sent[Number(index)]?.skillId)
  return skill && message ? `${skillNameOf(skill)}: ${message}` : (message ?? failure.message)
}

export default SkillsPanel
