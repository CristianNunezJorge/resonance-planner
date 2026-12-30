import SelectField from '../../components/SelectField'
import type { CharacterSummary, GameRules } from '../catalog/types'
import LevelPicker from '../progress/LevelPicker'
import type { RosterEntry } from '../roster/types'
import { groupsOf } from './characterChoices'
import type { Wearer } from './useWearer'

interface WearerFieldsProps {
  wearer: Wearer
  characters: CharacterSummary[]
  entries: RosterEntry[]
  rules: GameRules
}

// Who wears the things to compare, and at which level
function WearerFields({ wearer: { sideId, level, change }, characters, entries, rules }: WearerFieldsProps) {
  return (
    <div className="compare-values">
      <SelectField
        id="wearer"
        label="Personaggio"
        value={sideId}
        onChange={(chosenId) => change(chosenId, null)}
        options={[{ value: '', label: 'Scegli un personaggio' }, ...groupsOf(characters, entries)]}
      />
      {sideId && (
        <LevelPicker
          id="wearer"
          label="Livello del personaggio"
          value={level}
          rules={rules}
          ascensionLabel={(cap) => `Ascensione del livello ${cap} fatta`}
          onLevel={(chosen) => change(sideId, { level: chosen, ascended: false })}
          onAscension={(ascended) => change(sideId, { ...level, ascended })}
        />
      )}
    </div>
  )
}

export default WearerFields
