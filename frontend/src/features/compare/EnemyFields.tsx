import SelectField from '../../components/SelectField'
import type { Enemy } from '../catalog/types'
import { ENEMY_LEVEL_OPTIONS, RESISTANCE_OPTIONS } from './enemy'

interface EnemyFieldsProps {
  enemy: Enemy
  onChange: (enemy: Enemy) => void
}

// Who gets the damage: the same enemy for everyone, or the numbers would not be comparable
function EnemyFields({ enemy, onChange }: EnemyFieldsProps) {
  return (
    <div className="compare-values">
      <SelectField
        id="enemy-level"
        label="Livello del nemico"
        value={`${enemy.level}`}
        onChange={(level) => onChange({ ...enemy, level: Number(level) })}
        options={ENEMY_LEVEL_OPTIONS}
      />
      <SelectField
        id="enemy-resistance"
        label="Resistenza del nemico"
        value={`${enemy.resistance}`}
        onChange={(resistance) => onChange({ ...enemy, resistance: Number(resistance) })}
        options={RESISTANCE_OPTIONS}
        hint="Di solito 10%; 40% se il nemico è dello stesso elemento."
      />
    </div>
  )
}

export default EnemyFields
