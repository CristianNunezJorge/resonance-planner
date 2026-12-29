import { useAppSelector } from '../../../app/hooks'
import CatalogListPage from '../CatalogListPage'
import { fetchCharacters } from '../catalogSlice'
import CharacterCard from '../CharacterCard'
import CharacterFilter from '../CharacterFilter'
import { filterCharacters } from '../filter'
import { ELEMENTS, knownOr, WEAPON_TYPES } from '../options'
import { useUrlFilter } from '../useUrlFilter'

const FILTER_KEYS = ['nome', 'elemento', 'arma'] as const

function CharactersCatalogPage() {
  const { characters, charactersStatus, charactersError } = useAppSelector((state) => state.catalog)
  const { values, change } = useUrlFilter(FILTER_KEYS)
  const filter = {
    text: values.nome,
    element: knownOr(values.elemento, ELEMENTS),
    weaponType: knownOr(values.arma, WEAPON_TYPES),
  }
  const shown = filterCharacters(characters, filter)

  return (
    <CatalogListPage
      title="Personaggi"
      intro="Tutti i personaggi con abilità, catena di risonanza e materiali per farli crescere."
      load={fetchCharacters}
      status={charactersStatus}
      error={charactersError}
    >
      <CharacterFilter
        idPrefix="catalog"
        value={filter}
        onChange={({ text, element, weaponType }) => change({ nome: text, elemento: element, arma: weaponType })}
        found={shown.length}
      />
      <div className="row row-cols-2 row-cols-md-3 row-cols-xl-5 g-3">
        {shown.map((character) => (
          <div className="col" key={character.id}>
            <CharacterCard character={character} heading="h2" />
          </div>
        ))}
      </div>
    </CatalogListPage>
  )
}

export default CharactersCatalogPage
