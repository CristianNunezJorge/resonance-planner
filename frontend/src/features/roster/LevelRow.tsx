import SelectField, { type SelectOption } from '../../components/SelectField'
import type { LevelPair } from './build'

interface LevelRowProps {
  // Prefix of the ids of the two selects, unique in the page
  id: string
  levels: LevelPair
  // The levels that can be chosen now; those of the goal start from the level now
  currentOptions: SelectOption[]
  targetOptions: SelectOption[]
  onCurrent: (level: number) => void
  onTarget: (level: number) => void
}

// The level now and the goal of a skill or of an echo, side by side
function LevelRow({ id, levels, currentOptions, targetOptions, onCurrent, onTarget }: LevelRowProps) {
  return (
    <div className="row gx-3">
      <div className="col">
        <SelectField
          id={`${id}-current`}
          label="Livello attuale"
          value={String(levels.current)}
          onChange={(value) => onCurrent(Number(value))}
          options={currentOptions}
        />
      </div>
      <div className="col">
        <SelectField
          id={`${id}-target`}
          label="Obiettivo"
          value={String(levels.target)}
          onChange={(value) => onTarget(Number(value))}
          options={targetOptions}
        />
      </div>
    </div>
  )
}

export default LevelRow
