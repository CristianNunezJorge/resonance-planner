import ErrorState from '../../components/ErrorState'
import LoadingState from '../../components/LoadingState'
import Tabs from '../../components/Tabs'
import { usePageTitle } from '../../components/usePageTitle'
import CharactersPanel from './CharactersPanel'
import InventoryPanel from './InventoryPanel'
import RefreshStatus from './RefreshStatus'
import { useRosterData } from './useRosterData'
import WeaponsLoader from './WeaponsLoader'
import WeaponsPanel from './WeaponsPanel'

// Page P5, the roster and the inventory: characters with their goals and what is missing, the weapons (D149) and the
// quantities of the materials. The catalog is loaded once; the data of the user come from the roster slice (D115).
function RosterPage() {
  usePageTitle('Roster e inventario')
  const { characters, rules, failure, retry } = useRosterData()

  return (
    <section>
      <h1>Roster e inventario</h1>
      {failure !== null && <ErrorState message={failure} onRetry={retry} />}
      {failure === null && rules === null && <LoadingState size="page" />}
      {failure === null && rules !== null && (
        <>
          <RefreshStatus />
          <Tabs
            label="Sezioni del roster"
            tabs={[
              {
                id: 'characters',
                label: 'Personaggi',
                panel: <CharactersPanel characters={characters} rules={rules} />,
              },
              {
                id: 'weapons',
                label: 'Armi',
                panel: (
                  <WeaponsLoader>
                    {(weapons) => <WeaponsPanel weapons={weapons} characters={characters} rules={rules} />}
                  </WeaponsLoader>
                ),
              },
              { id: 'inventory', label: 'Inventario', panel: <InventoryPanel /> },
            ]}
          />
        </>
      )}
    </section>
  )
}

export default RosterPage
