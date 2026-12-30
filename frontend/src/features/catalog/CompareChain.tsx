import ChainNodeCard from './ChainNodeCard'
import { activeNodesOf, isSameCharacter, type ComparePair, type CompareSide } from './compare'
import type { ResonanceChainNode } from './types'

const TEXT_LIMIT = 240

// The nodes of the resonance chain: for the same character only the ones that make the difference, otherwise all of
// them next to each other
function CompareChain(pair: ComparePair) {
  return (
    <section className="mb-4" aria-labelledby="compare-chain">
      <h2 id="compare-chain" className="h4 terminal-section-title">
        Catena di risonanza
      </h2>
      {isSameCharacter(pair) ? <Difference {...pair} /> : <AllNodes {...pair} />}
    </section>
  )
}

function Difference({ left, right }: ComparePair) {
  const counts = [activeNodesOf(left), activeNodesOf(right)]
  const fewer = Math.min(...counts)
  const more = Math.max(...counts)
  if (fewer === more) {
    return <p>I nodi attivi sono gli stessi: {more} di 6.</p>
  }
  return (
    <>
      <p>{more - fewer === 1 ? 'Il nodo che fa' : `I ${more - fewer} nodi che fanno`} la differenza:</p>
      <ol className="info-grid list-unstyled mb-0">
        {left.detail.resonanceChain
          .filter(({ position }) => position > fewer && position <= more)
          .map((node) => (
            <li key={node.position}>
              <ChainNodeCard characterId={left.detail.id} node={node} heading="h3" />
            </li>
          ))}
      </ol>
    </>
  )
}

function AllNodes({ left, right }: ComparePair) {
  return left.detail.resonanceChain.map((node, index) => (
    <div key={node.position} className="compare-row">
      <h3 className="info-card-kind">Nodo {node.position}</h3>
      <div className="info-grid">
        <NodeCell side={left} node={node} />
        <NodeCell side={right} node={right.detail.resonanceChain[index]} />
      </div>
    </div>
  ))
}

function NodeCell({ side, node }: { side: CompareSide; node: ResonanceChainNode }) {
  const isActive = node.position <= activeNodesOf(side)
  return (
    <ChainNodeCard
      characterId={side.detail.id}
      node={node}
      heading="h4"
      kind={`${side.detail.name} · ${isActive ? 'attivo' : 'non attivo'}`}
      limit={TEXT_LIMIT}
    />
  )
}

export default CompareChain
