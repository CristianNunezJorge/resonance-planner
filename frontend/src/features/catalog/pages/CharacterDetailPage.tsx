import { useLocation, useParams, useSearchParams } from 'react-router'
import CharacterAvatar from '../../../components/CharacterAvatar'
import Tabs from '../../../components/Tabs'
import CatalogRosterLink from '../../roster/CatalogRosterLink'
import { getCharacter } from '../catalogApi'
import CatalogDetailPage from '../CatalogDetailPage'
import CharacterMaterials from '../CharacterMaterials'
import { formatGameTerm } from '../format'
import GameText from '../GameText'
import { CATALOG_PATH } from '../paths'
import Stars from '../Stars'
import type { CharacterDetail } from '../types'
import { useCatalogDetail } from '../useCatalogDetail'

const TAB_PARAM = 'scheda'
const FIRST_TAB = 'abilita'
// About ten lines of a card: the rest of a longer skill opens on request
const SKILL_TEXT_LIMIT = 600

// The page of a character of the public catalog: who it is at the top, then one tab for each subject (D154)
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
      hero={{
        className: (character) => `catalog-hero showcase--${character.element.toLowerCase()}`,
        portrait: (character) => <CharacterAvatar character={character} />,
        summary: (character) => <Summary character={character} />,
      }}
    >
      {(character) => <CharacterTabs key={character.id} character={character} />}
    </CatalogDetailPage>
  )
}

function Summary({ character }: { character: CharacterDetail }) {
  return (
    <>
      <p className="mb-1">
        <span className={`badge element-${character.element.toLowerCase()}`}>{formatGameTerm(character.element)}</span>{' '}
        {formatGameTerm(character.weaponType)}
      </p>
      <p>
        <Stars rarity={character.rarity} />{' '}
        <span lang="en" className="text-body-secondary">
          {character.role}
        </span>
      </p>
      <CatalogRosterLink characterId={character.id} />
    </>
  )
}

// The open tab is in the address ("?scheda=catena"), so a link can lead right to it. It is not a new entry of the
// history: Back always returns to the list, with its filter (listSearch, in the state of the entry)
function CharacterTabs({ character }: { character: CharacterDetail }) {
  const [params, setParams] = useSearchParams()
  const { state } = useLocation()
  const tabs = [
    { id: FIRST_TAB, label: 'Abilità', panel: <Skills character={character} /> },
    { id: 'catena', label: 'Catena', panel: <ResonanceChain character={character} /> },
    { id: 'materiali', label: 'Materiali', panel: <CharacterMaterials character={character} /> },
  ]
  const wanted = params.get(TAB_PARAM)

  return (
    <Tabs
      label={`Scheda di ${character.name}`}
      tabs={tabs}
      activeId={tabs.find((tab) => tab.id === wanted)?.id ?? FIRST_TAB}
      onActivate={(id) =>
        setParams(id === FIRST_TAB ? {} : { [TAB_PARAM]: id }, { replace: true, preventScrollReset: true, state })
      }
    />
  )
}

// The stat bonuses have no text (D145): they are only in the materials
function Skills({ character }: { character: CharacterDetail }) {
  return (
    <div className="info-grid">
      {character.skills
        .filter((skill) => skill.name !== null)
        .map((skill) => (
          <section key={skill.id} className="info-card" aria-labelledby={skill.id}>
            <p className="info-card-kind">
              <span lang="en">{formatGameTerm(skill.type)}</span>
              {skill.maxLevel !== null && skill.maxLevel > 1 && ` · fino al livello ${skill.maxLevel}`}
            </p>
            <h2 id={skill.id} className="h5" lang="en">
              {skill.name}
            </h2>
            <GameText text={skill.description ?? ''} limit={SKILL_TEXT_LIMIT} />
          </section>
        ))}
    </div>
  )
}

function ResonanceChain({ character }: { character: CharacterDetail }) {
  return (
    <ol className="info-grid list-unstyled">
      {character.resonanceChain.map((node) => (
        <li key={node.position} className="info-card chain-card">
          <span className="chain-position" aria-hidden="true">
            {node.position}
          </span>
          <div>
            <h2 className="h5" lang="en">
              <span className="visually-hidden">{node.position}. </span>
              {node.name}
            </h2>
            <GameText text={node.description} />
          </div>
        </li>
      ))}
    </ol>
  )
}

export default CharacterDetailPage
