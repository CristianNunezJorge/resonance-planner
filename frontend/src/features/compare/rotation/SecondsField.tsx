import NumberField from '../../../components/NumberField'
import { MAX_SECONDS } from './rotation'

interface SecondsFieldProps {
  id: string
  value: number | null
  onChange: (seconds: number | null) => void
}

// How long a rotation lasts
function SecondsField({ id, value, onChange }: SecondsFieldProps) {
  return (
    <NumberField
      id={id}
      label="Durata in secondi (facoltativa)"
      value={value}
      min={1}
      max={MAX_SECONDS}
      isOptional
      onChange={onChange}
      hint="Serve per i danni al secondo."
    />
  )
}

export default SecondsField
