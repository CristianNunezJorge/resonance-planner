import GameText from './GameText'
import type { Sonata } from './types'

// What a set gives for each number of its echoes
function SonataEffects({ effects }: Pick<Sonata, 'effects'>) {
  return (
    <dl className="mb-0">
      {effects.map((effect) => (
        <div key={effect.pieces}>
          <dt>{effect.pieces === 1 ? '1 eco' : `${effect.pieces} eco`}</dt>
          <dd>
            <GameText text={effect.description} />
          </dd>
        </div>
      ))}
    </dl>
  )
}

export default SonataEffects
