import { useCallback, useEffect } from 'react'
import { useAppDispatch } from '../../app/hooks'
import ErrorState from '../../components/ErrorState'
import LoadingState from '../../components/LoadingState'
import Tabs from '../../components/Tabs'
import { usePageTitle } from '../../components/usePageTitle'
import { fetchMaterials } from '../catalog/catalogSlice'
import CharactersPanel from './CharactersPanel'
import InventoryPanel from './InventoryPanel'
import RefreshStatus from './RefreshStatus'
import { useRosterData } from './useRosterData'

// Page P5, the roster and the inventory: characters with their goals and what is missing, and the quantities of the
// materials. The catalog is loaded once; the data of the user come from the roster slice (D115).
function RosterPage() {
  usePageTitle('Roster e inventario')
  const dispatch = useAppDispatch()
  const { characters, rules, failure, retry } = useRosterData()

  // Only the inventory needs the materials: if they fail, its panel says so
  const loadMaterials = useCallback(() => void dispatch(fetchMaterials()), [dispatch])

  useEffect(() => {
    loadMaterials()
  }, [loadMaterials])

  const retryAll = () => {
    loadMaterials()
    retry()
  }

  return (
    <section>
      <h1>Roster e inventario</h1>
      {failure !== null && <ErrorState message={failure} onRetry={retryAll} />}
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
              { id: 'inventory', label: 'Inventario', panel: <InventoryPanel /> },
            ]}
          />
        </>
      )}
    </section>
  )
}

export default RosterPage
