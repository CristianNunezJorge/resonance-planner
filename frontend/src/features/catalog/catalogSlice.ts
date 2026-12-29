import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { ApiError } from '../../api/client'
import type { RootState } from '../../app/store'
import { getCharacters, getEchoes, getGameRules, getMaterials, getSonatas, getWeapons } from './catalogApi'
import type { CharacterSummary, EchoSummary, GameRules, MaterialSummary, Sonata, WeaponSummary } from './types'

// Catalog data shared by several pages (presentation, guided setup, roster): loaded once, kept in the store

export type LoadStatus = 'idle' | 'loading' | 'succeeded' | 'failed'

interface CatalogState {
  characters: CharacterSummary[]
  charactersStatus: LoadStatus
  charactersError: string | null
  // The rules of the game (levels of the ascension, limits of the Waveplate, play time options)
  rules: GameRules | null
  rulesStatus: LoadStatus
  rulesError: string | null
  // The materials, for the inventory of the roster page
  materials: MaterialSummary[]
  materialsStatus: LoadStatus
  materialsError: string | null
  // The weapons, for the roster and the page of a character (D149)
  weapons: WeaponSummary[]
  weaponsStatus: LoadStatus
  weaponsError: string | null
  // The echoes and their sets, for the public catalog (D149)
  echoes: EchoSummary[]
  echoesStatus: LoadStatus
  echoesError: string | null
  sonatas: Sonata[]
  sonatasStatus: LoadStatus
  sonatasError: string | null
}

const initialState: CatalogState = {
  characters: [],
  charactersStatus: 'idle',
  charactersError: null,
  rules: null,
  rulesStatus: 'idle',
  rulesError: null,
  materials: [],
  materialsStatus: 'idle',
  materialsError: null,
  weapons: [],
  weaponsStatus: 'idle',
  weaponsError: null,
  echoes: [],
  echoesStatus: 'idle',
  echoesError: null,
  sonatas: [],
  sonatasStatus: 'idle',
  sonatasError: null,
}

const UNEXPECTED_ERROR_MESSAGE = 'Si è verificato un errore imprevisto. Riprova più tardi.'

export const fetchCharacters = createAsyncThunk<
  CharacterSummary[],
  void,
  { state: RootState; rejectValue: string }
>(
  'catalog/fetchCharacters',
  async (_, { rejectWithValue }) => {
    try {
      return await getCharacters()
    } catch (error) {
      return rejectWithValue(error instanceof ApiError ? error.message : UNEXPECTED_ERROR_MESSAGE)
    }
  },
  {
    // No second request while one is running or after the data has arrived
    condition: (_, { getState }) => {
      const status = getState().catalog.charactersStatus
      return status !== 'loading' && status !== 'succeeded'
    },
  },
)

export const fetchRules = createAsyncThunk<GameRules, void, { state: RootState; rejectValue: string }>(
  'catalog/fetchRules',
  async (_, { rejectWithValue }) => {
    try {
      return await getGameRules()
    } catch (error) {
      return rejectWithValue(error instanceof ApiError ? error.message : UNEXPECTED_ERROR_MESSAGE)
    }
  },
  {
    // No second request while one is running or after the data has arrived
    condition: (_, { getState }) => {
      const status = getState().catalog.rulesStatus
      return status !== 'loading' && status !== 'succeeded'
    },
  },
)

export const fetchMaterials = createAsyncThunk<MaterialSummary[], void, { state: RootState; rejectValue: string }>(
  'catalog/fetchMaterials',
  async (_, { rejectWithValue }) => {
    try {
      return await getMaterials()
    } catch (error) {
      return rejectWithValue(error instanceof ApiError ? error.message : UNEXPECTED_ERROR_MESSAGE)
    }
  },
  {
    condition: (_, { getState }) => {
      const status = getState().catalog.materialsStatus
      return status !== 'loading' && status !== 'succeeded'
    },
  },
)

export const fetchWeapons = createAsyncThunk<WeaponSummary[], void, { state: RootState; rejectValue: string }>(
  'catalog/fetchWeapons',
  async (_, { rejectWithValue }) => {
    try {
      return await getWeapons()
    } catch (error) {
      return rejectWithValue(error instanceof ApiError ? error.message : UNEXPECTED_ERROR_MESSAGE)
    }
  },
  {
    condition: (_, { getState }) => {
      const status = getState().catalog.weaponsStatus
      return status !== 'loading' && status !== 'succeeded'
    },
  },
)

export const fetchEchoes = createAsyncThunk<EchoSummary[], void, { state: RootState; rejectValue: string }>(
  'catalog/fetchEchoes',
  async (_, { rejectWithValue }) => {
    try {
      return await getEchoes()
    } catch (error) {
      return rejectWithValue(error instanceof ApiError ? error.message : UNEXPECTED_ERROR_MESSAGE)
    }
  },
  {
    condition: (_, { getState }) => {
      const status = getState().catalog.echoesStatus
      return status !== 'loading' && status !== 'succeeded'
    },
  },
)

export const fetchSonatas = createAsyncThunk<Sonata[], void, { state: RootState; rejectValue: string }>(
  'catalog/fetchSonatas',
  async (_, { rejectWithValue }) => {
    try {
      return await getSonatas()
    } catch (error) {
      return rejectWithValue(error instanceof ApiError ? error.message : UNEXPECTED_ERROR_MESSAGE)
    }
  },
  {
    condition: (_, { getState }) => {
      const status = getState().catalog.sonatasStatus
      return status !== 'loading' && status !== 'succeeded'
    },
  },
)

const catalogSlice = createSlice({
  name: 'catalog',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCharacters.pending, (state) => {
        state.charactersStatus = 'loading'
        state.charactersError = null
      })
      .addCase(fetchCharacters.fulfilled, (state, action) => {
        state.charactersStatus = 'succeeded'
        state.characters = action.payload
      })
      .addCase(fetchCharacters.rejected, (state, action) => {
        state.charactersStatus = 'failed'
        state.charactersError = action.payload ?? UNEXPECTED_ERROR_MESSAGE
      })
      .addCase(fetchRules.pending, (state) => {
        state.rulesStatus = 'loading'
        state.rulesError = null
      })
      .addCase(fetchRules.fulfilled, (state, action) => {
        state.rulesStatus = 'succeeded'
        state.rules = action.payload
      })
      .addCase(fetchRules.rejected, (state, action) => {
        state.rulesStatus = 'failed'
        state.rulesError = action.payload ?? UNEXPECTED_ERROR_MESSAGE
      })
      .addCase(fetchMaterials.pending, (state) => {
        state.materialsStatus = 'loading'
        state.materialsError = null
      })
      .addCase(fetchMaterials.fulfilled, (state, action) => {
        state.materialsStatus = 'succeeded'
        state.materials = action.payload
      })
      .addCase(fetchMaterials.rejected, (state, action) => {
        state.materialsStatus = 'failed'
        state.materialsError = action.payload ?? UNEXPECTED_ERROR_MESSAGE
      })
      .addCase(fetchWeapons.pending, (state) => {
        state.weaponsStatus = 'loading'
        state.weaponsError = null
      })
      .addCase(fetchWeapons.fulfilled, (state, action) => {
        state.weaponsStatus = 'succeeded'
        state.weapons = action.payload
      })
      .addCase(fetchWeapons.rejected, (state, action) => {
        state.weaponsStatus = 'failed'
        state.weaponsError = action.payload ?? UNEXPECTED_ERROR_MESSAGE
      })
      .addCase(fetchEchoes.pending, (state) => {
        state.echoesStatus = 'loading'
        state.echoesError = null
      })
      .addCase(fetchEchoes.fulfilled, (state, action) => {
        state.echoesStatus = 'succeeded'
        state.echoes = action.payload
      })
      .addCase(fetchEchoes.rejected, (state, action) => {
        state.echoesStatus = 'failed'
        state.echoesError = action.payload ?? UNEXPECTED_ERROR_MESSAGE
      })
      .addCase(fetchSonatas.pending, (state) => {
        state.sonatasStatus = 'loading'
        state.sonatasError = null
      })
      .addCase(fetchSonatas.fulfilled, (state, action) => {
        state.sonatasStatus = 'succeeded'
        state.sonatas = action.payload
      })
      .addCase(fetchSonatas.rejected, (state, action) => {
        state.sonatasStatus = 'failed'
        state.sonatasError = action.payload ?? UNEXPECTED_ERROR_MESSAGE
      })
  },
})

export default catalogSlice.reducer
