import SelectField from '../../components/SelectField'
import type { ResonanceChainNode } from '../catalog/types'
import { rangeOf } from './build'

interface ChainSectionProps {
  chain: ResonanceChainNode[]
  // How many are unlocked, from the first one
  nodes: number
  onNodes: (nodes: number) => void
}

// The resonance chain of a character: its nodes need copies of the character, not materials
function ChainSection({ chain, nodes, onNodes }: ChainSectionProps) {
  return (
    <section className="mb-4">
      <h2 className="h5">Catena di risonanza</h2>
      <SelectField
        id="chain-nodes"
        label="Nodi sbloccati"
        value={String(nodes)}
        onChange={(value) => onNodes(Number(value))}
        options={rangeOf(0, chain.length).map((count) => ({
          value: String(count),
          label: `${count} di ${chain.length}`,
        }))}
        hint="Si sbloccano con le copie del personaggio, non con i materiali: non entrano nel piano."
      />
      <ol className="mb-0">
        {chain.map((node) => (
          <li key={node.position} className="mb-1">
            <details>
              <summary>
                <span lang="en">{node.name}</span>
                {node.position <= nodes && <span className="badge text-bg-secondary ms-2">Sbloccato</span>}
              </summary>
              <p lang="en" className="small text-body-secondary mt-1 mb-2 text-pre-line">
                {node.description}
              </p>
            </details>
          </li>
        ))}
      </ol>
    </section>
  )
}

export default ChainSection
