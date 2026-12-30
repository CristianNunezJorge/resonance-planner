import { useLocation, useParams, useSearchParams } from 'react-router'
import CharacterAvatar from '../../../components/CharacterAvatar'
import ItemIcon from '../../../components/ItemIcon'
import Tabs from '../../../components/Tabs'
import CatalogRosterLink from '../../roster/CatalogRosterLink'
import { getCharacter } from '../catalogApi'
import CatalogDetailPage from '../CatalogDetailPage'
import ChainNodeCard from '../ChainNodeCard'
import CharacterCompare from '../CharacterCompare'
import CharacterMaterials from '../CharacterMaterials'
import CharacterStats from '../CharacterStats'
import CharacterVideoCard from '../CharacterVideoCard'
import { formatGameTerm } from '../format'
import GameText from '../GameText'
import { skillIcon } from '../icons'
import { CATALOG_PATH } from '../paths'
import Stars from '../Stars'
import type { CharacterDetail } from '../types'
import { useCatalogDetail } from '../useCatalogDetail'

const TAB_PARAM = 'scheda'
const FIRST_TAB = 'abilita'
const CHAIN_TAB = 'catena'
const MATERIALS_TAB = 'materiali'
const COMPARE_TAB = 'confronta'
const TAB_IDS = [FIRST_TAB, CHAIN_TAB, MATERIALS_TAB, COMPARE_TAB]
// The two sides of the comparison: they stay in the address when the tab changes
const OTHER_PARAM = 'con'
const VERSION_PARAM = 'versione'
const CATALOG_VERSION = 'catalogo'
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
// history: Back does not go through the tabs, and the list finds its filter (listSearch, in the state of the entry)
function CharacterTabs({ character }: { character: CharacterDetail }) {
  const [params, setParams] = useSearchParams()
  const { state } = useLocation()
  const wanted = params.get(TAB_PARAM)
  const activeId = TAB_IDS.find((id) => id === wanted) ?? FIRST_TAB
  // An empty value leaves the address
  const changeParams = (changes: Record<string, string>) => {
    const next = new URLSearchParams(params)
    Object.entries(changes).forEach(([key, value]) => (value === '' ? next.delete(key) : next.set(key, value)))
    setParams(next, { replace: true, preventScrollReset: true, state })
  }
  const tabs = [
    { id: FIRST_TAB, label: 'Abilità', panel: <Skills character={character} isActive={activeId === FIRST_TAB} /> },
    { id: CHAIN_TAB, label: 'Catena', panel: <ResonanceChain character={character} /> },
    { id: MATERIALS_TAB, label: 'Materiali', panel: <CharacterMaterials character={character} /> },
    {
      id: COMPARE_TAB,
      label: 'Confronta',
      // Only while it is open: it asks for the list and for the other character
      panel: activeId === COMPARE_TAB && (
        <CharacterCompare
          character={character}
          choice={{
            isCatalogWanted: params.get(VERSION_PARAM) === CATALOG_VERSION,
            otherId: params.get(OTHER_PARAM) ?? '',
          }}
          onChange={({ isCatalogWanted, otherId }) =>
            changeParams({ [VERSION_PARAM]: isCatalogWanted ? CATALOG_VERSION : '', [OTHER_PARAM]: otherId })
          }
        />
      ),
    },
  ]

  return (
    <>
      <CharacterStats stats={character.stats} />
      <Tabs
        label={`Scheda di ${character.name}`}
        tabs={tabs}
        activeId={activeId}
        onActivate={(id) => changeParams({ [TAB_PARAM]: id === FIRST_TAB ? '' : id })}
      />
    </>
  )
}

// The stat bonuses have no text (D145): they are only in the materials.
// A closed tab stays in the page, hidden: the video leaves it, or it would go on playing (D155)
function Skills({ character, isActive }: { character: CharacterDetail; isActive: boolean }) {
  return (
    <div className="info-grid">
      {isActive && <CharacterVideoCard characterId={character.id} characterName={character.name} />}
      {character.skills
        .filter((skill) => skill.name !== null)
        .map((skill) => (
          <section key={skill.id} className="info-card" aria-labelledby={skill.id}>
            <div className="info-card-header">
              <ItemIcon icon={skillIcon(skill, character.weaponType)} />
              <div>
                <p className="info-card-kind">
                  <span lang="en">{formatGameTerm(skill.type)}</span>
                  {skill.maxLevel !== null && skill.maxLevel > 1 && ` · fino al livello ${skill.maxLevel}`}
                </p>
                <h2 id={skill.id} className="h5 mb-0" lang="en">
                  {skill.name}
                </h2>
              </div>
            </div>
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
        <li key={node.position}>
          <ChainNodeCard characterId={character.id} node={node} heading="h2" />
        </li>
      ))}
    </ol>
  )
}

export default CharacterDetailPage
