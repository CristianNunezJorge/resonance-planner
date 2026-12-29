import { useParams } from 'react-router'
import CharacterAvatar from '../../../components/CharacterAvatar'
import { getCharacter } from '../catalogApi'
import CatalogDetailPage from '../CatalogDetailPage'
import CostSteps from '../CostSteps'
import { formatGameTerm } from '../format'
import { CATALOG_PATH } from '../paths'
import Stars from '../Stars'
import type { CharacterDetail, SkillTrack } from '../types'
import { useCatalogDetail } from '../useCatalogDetail'

const SKILL_COSTS: { track: SkillTrack; title: string; stepLabel: string }[] = [
  { track: 'MAIN_SKILL', title: 'Una abilità principale', stepLabel: 'Livello' },
  { track: 'INHERENT_SKILL', title: 'Le abilità innate', stepLabel: 'Innata' },
  { track: 'STAT_BONUS', title: 'Un bonus alle statistiche', stepLabel: 'Gradino' },
]

function CharacterDetailPage() {
  const { characterId = '' } = useParams()
  const { state, retry } = useCatalogDetail(characterId, getCharacter)

  return (
    <CatalogDetailPage
      state={state}
      onRetry={retry}
      back={{ to: CATALOG_PATH, label: 'Torna ai personaggi' }}
      placeholder="Personaggio"
      missingMessage="Questo personaggio non è nel catalogo."
      nameOf={(character) => character.name}
    >
      {(character) => (
        <>
          <div className="d-flex flex-wrap align-items-center gap-3 mb-4">
            <CharacterAvatar character={character} />
            <div>
              <p className="mb-1">
                <span className={`badge element-${character.element.toLowerCase()}`}>
                  {formatGameTerm(character.element)}
                </span>{' '}
                {formatGameTerm(character.weaponType)}
              </p>
              <p className="mb-0">
                <Stars rarity={character.rarity} />{' '}
                <span lang="en" className="text-body-secondary">
                  {character.role}
                </span>
              </p>
            </div>
          </div>
          <Skills character={character} />
          <ResonanceChain character={character} />
          <Materials character={character} />
        </>
      )}
    </CatalogDetailPage>
  )
}

// The texts can be very long: each one opens on request. The stat bonuses have no text (D145)
function Skills({ character }: { character: CharacterDetail }) {
  return (
    <section className="mb-4" aria-labelledby="skills-title">
      <h2 id="skills-title" className="h4 terminal-section-title">
        Abilità
      </h2>
      {character.skills
        .filter((skill) => skill.name !== null)
        .map((skill) => (
          <details key={skill.id} className="catalog-details" lang="en">
            <summary>
              {skill.name} <span className="small text-body-secondary">· {formatGameTerm(skill.type)}</span>
            </summary>
            <p className="text-pre-line mb-0">{skill.description}</p>
          </details>
        ))}
    </section>
  )
}

function ResonanceChain({ character }: { character: CharacterDetail }) {
  return (
    <section className="mb-4" aria-labelledby="chain-title">
      <h2 id="chain-title" className="h4 terminal-section-title">
        Catena di risonanza
      </h2>
      <ol lang="en">
        {character.resonanceChain.map((node) => (
          <li key={node.position} className="mb-2">
            <strong>{node.name}</strong>
            <p className="text-pre-line mb-0">{node.description}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

function Materials({ character }: { character: CharacterDetail }) {
  return (
    <section aria-labelledby="materials-title">
      <h2 id="materials-title" className="h4 terminal-section-title">
        Materiali
      </h2>
      <h3 className="h5">Ascensioni</h3>
      <CostSteps
        steps={character.ascensions.map((step) => ({ label: `Al livello ${step.atLevel}`, costs: step.costs }))}
      />
      {SKILL_COSTS.map(({ track, title, stepLabel }) => (
        <div key={track}>
          <h3 className="h5">{title}</h3>
          <CostSteps
            steps={character.skillCosts
              .filter((step) => step.track === track)
              .map((step) => ({ label: `${stepLabel} ${step.step}`, costs: step.costs }))}
          />
        </div>
      ))}
    </section>
  )
}

export default CharacterDetailPage
