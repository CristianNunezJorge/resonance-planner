import ItemIcon from '../../components/ItemIcon'
import GameText from './GameText'
import { chainIcon } from './icons'
import type { ResonanceChainNode } from './types'

interface ChainNodeCardProps {
  characterId: string
  node: ResonanceChainNode
  heading: 'h2' | 'h3' | 'h4'
  // A line above the name, for example whose node it is
  kind?: string
  // Over about this many characters the rest of the text opens on request
  limit?: number
}

// A node of the resonance chain, with its icon and its number
function ChainNodeCard({ characterId, node, heading: Heading, kind, limit }: ChainNodeCardProps) {
  return (
    <div className="info-card chain-card">
      <span className="badged-icon" aria-hidden="true">
        <ItemIcon icon={chainIcon(characterId, node.position)} />
        <span className="icon-badge">{node.position}</span>
      </span>
      <div>
        {kind && <p className="info-card-kind">{kind}</p>}
        <Heading className="h5" lang="en">
          <span className="visually-hidden">{node.position}. </span>
          {node.name}
        </Heading>
        <GameText text={node.description} limit={limit} />
      </div>
    </div>
  )
}

export default ChainNodeCard
