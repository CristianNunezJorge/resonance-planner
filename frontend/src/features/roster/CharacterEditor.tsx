import { useState } from 'react'
import type { RequestFailure } from '../../api/client'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { toastShown } from '../../app/toastSlice'
import CharacterShowcase from '../../components/CharacterShowcase'
import ErrorState from '../../components/ErrorState'
import LoadingState from '../../components/LoadingState'
import Tabs from '../../components/Tabs'
import { formatGameTerm } from '../catalog/format'
import type { CharacterSummary, GameRules } from '../catalog/types'
import { draftOf } from '../progress/levels'
import CharacterNeeds from './CharacterNeeds'
import CharacterWeaponPanel from './CharacterWeaponPanel'
import EchoesPanel from './EchoesPanel'
import { describeGoal } from './format'
import ProgressForm from './ProgressForm'
import { saveBuild, updateCharacter } from './rosterSlice'
import { changesOthers } from './sharedLevels'
import SkillsPanel from './SkillsPanel'
import type { CharacterBuild, RosterEntry } from './types'
import { useCharacterBuild } from './useCharacterBuild'
import WeaponsLoader from './WeaponsLoader'

interface CharacterEditorProps {
  character: CharacterSummary
  entry: RosterEntry
  rules: GameRules
}

const SAVE_FAILED: RequestFailure = { code: 'INTERNAL_ERROR', message: 'Non è stato possibile salvare.', status: 0 }

// The tabs of the character page, with the card and what is missing next to them (under them on a phone). Skills,
// echoes and chain are one request of the API: a tab sends its own values with the saved ones of the other (D149).
function CharacterEditor({ character, entry, rules }: CharacterEditorProps) {
  const dispatch = useAppDispatch()
  const entries = useAppSelector((state) => state.roster.entries)
  const characters = useAppSelector((state) => state.catalog.characters)
  const { loaded, retry, onSaved } = useCharacterBuild(character.id)
  // One save at a time: a second one would send the values from before the first
  const [isSaving, setIsSaving] = useState(false)

  const saveLevels = async ({ characterId, ...progress }: RosterEntry) => {
    const result = await dispatch(updateCharacter({ characterId, progress }))
    if (updateCharacter.rejected.match(result)) {
      return result.payload ?? SAVE_FAILED
    }
    dispatch(toastShown(`${character.name}: livelli aggiornati.`))
    return null
  }

  const save = async (build: CharacterBuild, message: string) => {
    setIsSaving(true)
    const result = await dispatch(saveBuild({ characterId: character.id, build }))
    setIsSaving(false)
    if (saveBuild.rejected.match(result)) {
      // Also a toast: the user may be on another tab, where the message of the form is not visible
      dispatch(toastShown(`${character.name}: modifiche non salvate.`, 'danger'))
      return result.payload ?? SAVE_FAILED
    }
    onSaved(result.payload)
    dispatch(toastShown(`${character.name}: ${message}`))
    return null
  }

  // Everything appears together: on a phone the tabs would push down what is under them (CLS)
  if (loaded === null) {
    return <LoadingState size="page" />
  }

  const levels = (
    <ProgressForm
      idPrefix="levels"
      rules={rules}
      characterId={character.id}
      changesOthers={changesOthers(entries, characters, character.id)}
      current={draftOf(entry.currentLevel, entry.currentRank, rules)}
      target={draftOf(entry.targetLevel, entry.targetRank, rules)}
      submitLabel="Salva"
      onSubmit={saveLevels}
    />
  )

  return (
    <div className="row g-4">
      <div className="col-lg-8">
        {'error' in loaded ? (
          <ErrorState message={loaded.error} onRetry={retry} />
        ) : (
          <Tabs
            label={`Obiettivi di ${character.name}`}
            tabs={[
              { id: 'levels', label: 'Livelli', panel: levels },
              {
                id: 'skills',
                label: 'Abilità',
                panel: (
                  <SkillsPanel
                    detail={loaded.detail}
                    progress={entry}
                    saved={loaded.build.skills}
                    isSaving={isSaving}
                    onSave={(skills) => save({ ...loaded.build, skills }, 'abilità aggiornate.')}
                  />
                ),
              },
              {
                id: 'weapon',
                label: 'Arma',
                panel: (
                  <WeaponsLoader>
                    {(weapons) => <CharacterWeaponPanel character={character} weapons={weapons} rules={rules} />}
                  </WeaponsLoader>
                ),
              },
              {
                id: 'echoes',
                label: 'Eco e catena',
                panel: (
                  <EchoesPanel
                    characterId={character.id}
                    chain={loaded.detail.resonanceChain}
                    rules={rules}
                    savedChainNodes={loaded.build.chainNodes}
                    savedEchoes={loaded.build.echoes}
                    isSaving={isSaving}
                    onSave={(chainNodes, echoes) =>
                      save({ ...loaded.build, chainNodes, echoes }, 'eco e catena aggiornati.')
                    }
                  />
                ),
              },
            ]}
          />
        )}
      </div>
      <div className="col-lg-4">
        <div className="mb-3">
          <CharacterShowcase character={character}>
            <p className="mb-2">{describeGoal(entry, rules)}</p>
            <p className="mb-0">
              <span className={`badge element-${character.element.toLowerCase()}`}>
                {formatGameTerm(character.element)}
              </span>{' '}
              <span className="small text-body-secondary">{formatGameTerm(character.weaponType)}</span>
            </p>
          </CharacterShowcase>
        </div>
        <CharacterNeeds characterId={character.id} />
      </div>
    </div>
  )
}

export default CharacterEditor
