import ItemIcon from '../../components/ItemIcon'
import { skillNameOf } from '../roster/build'
import { describeSkillLevel, isSameCharacter, leveledSkillsOf, sideLabel } from './compare'
import type { ComparePair, CompareSide } from './compare'
import CompareTable, { CompareNumberRow } from './CompareTable'
import { formatGameTerm } from '../catalog/format'
import GameText from '../catalog/GameText'
import { skillIcon } from '../catalog/icons'
import type { CharacterDetail, CharacterSkill } from '../catalog/types'

// About four lines of a column: the rest opens on request
const TEXT_LIMIT = 240

const slotOf = ({ type, position }: CharacterSkill) => `${type}-${position}`

// The skills of the two: only the levels when it is the same character, otherwise also what they do
function CompareSkills(pair: ComparePair) {
  return (
    <section className="mb-4" aria-labelledby="compare-skills">
      <h2 id="compare-skills" className="h4 terminal-section-title">
        Abilità
      </h2>
      {isSameCharacter(pair) ? <Levels {...pair} /> : <Texts {...pair} />}
    </section>
  )
}

function Levels({ left, right }: ComparePair) {
  return (
    <CompareTable caption="Livelli delle abilità" heads={[sideLabel(left), sideLabel(right)]}>
      {leveledSkillsOf(left.detail).map((skill) => (
        <CompareNumberRow
          key={skill.id}
          label={skill.name === null ? skillNameOf(skill) : <span lang="en">{skill.name}</span>}
          values={[left.skillLevels[skill.id], right.skillLevels[skill.id]]}
          format={(level) => describeSkillLevel(skill, level)}
        />
      ))}
    </CompareTable>
  )
}

// The skills of the same type next to each other, in the order of the game. A type that only one of the two has, like
// the Tune Break, keeps its row
function Texts({ left, right }: ComparePair) {
  const named = ({ skills }: CharacterDetail) => skills.filter((skill) => skill.name !== null)
  const leftSlots = new Set(named(left.detail).map(slotOf))
  const rows = [...named(left.detail), ...named(right.detail).filter((skill) => !leftSlots.has(slotOf(skill)))]

  return rows.map((row) => (
    <div key={slotOf(row)} className="compare-row">
      <h3 className="info-card-kind">
        <span lang="en">{formatGameTerm(row.type)}</span>
        {row.type === 'INHERENT_SKILL' && ` ${row.position}`}
      </h3>
      <div className="info-grid">
        {[left, right].map((side) => (
          <SkillCell
            key={side.detail.id}
            side={side}
            skill={side.detail.skills.find((skill) => slotOf(skill) === slotOf(row))}
          />
        ))}
      </div>
    </div>
  ))
}

function SkillCell({ side, skill }: { side: CompareSide; skill?: CharacterSkill }) {
  const { name, weaponType } = side.detail
  if (!skill) {
    return <p className="info-card mb-0 text-body-secondary">{name} non ha questa abilità.</p>
  }
  // The skills without levels, like the Outro Skill, are not here
  const level = side.skillLevels[skill.id]
  return (
    <div className="info-card">
      <div className="info-card-header">
        <ItemIcon icon={skillIcon(skill, weaponType)} />
        <div>
          <p className="info-card-kind">
            {name}
            {level !== undefined && ` · ${describeSkillLevel(skill, level)}`}
          </p>
          <h4 className="h6 mb-0" lang="en">
            {skill.name}
          </h4>
        </div>
      </div>
      <GameText text={skill.description ?? ''} limit={TEXT_LIMIT} />
    </div>
  )
}

export default CompareSkills
