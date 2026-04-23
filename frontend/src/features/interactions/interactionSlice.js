import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../app/api'

export const fetchInteractions = createAsyncThunk('interactions/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/interactions/')
    return res.data
  } catch (e) {
    return rejectWithValue(e.response?.data?.detail || 'Failed to fetch interactions')
  }
})

export const fetchHCPInteractions = createAsyncThunk('interactions/fetchByHCP', async (hcpId, { rejectWithValue }) => {
  try {
    const res = await api.get(`/interactions/hcp/${hcpId}`)
    return res.data
  } catch (e) {
    return rejectWithValue(e.response?.data?.detail || 'Failed to fetch HCP interactions')
  }
})

export const createInteraction = createAsyncThunk('interactions/create', async (data, { rejectWithValue }) => {
  try {
    const res = await api.post('/interactions/', data)
    return res.data
  } catch (e) {
    return rejectWithValue(e.response?.data?.detail || 'Failed to create interaction')
  }
})

export const updateInteraction = createAsyncThunk('interactions/update', async ({ id, data }, { rejectWithValue }) => {
  try {
    const res = await api.patch(`/interactions/${id}`, data)
    return res.data
  } catch (e) {
    return rejectWithValue(e.response?.data?.detail || 'Failed to update interaction')
  }
})

export const deleteInteraction = createAsyncThunk('interactions/delete', async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/interactions/${id}`)
    return id
  } catch (e) {
    return rejectWithValue(e.response?.data?.detail || 'Failed to delete interaction')
  }
})

export const fetchMaterials = createAsyncThunk('interactions/fetchMaterials', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/materials/')
    return res.data
  } catch (e) {
    return rejectWithValue(e.response?.data?.detail || 'Failed to fetch materials')
  }
})

const interactionSlice = createSlice({
  name: 'interactions',
  initialState: {
    list: [],
    hcpInteractions: [],
    materials: [],
    loading: false,
    submitting: false,
    error: null,
    successMessage: null,
  },
  reducers: {
    clearMessages(state) {
      state.error = null
      state.successMessage = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchInteractions.pending, (state) => { state.loading = true; state.error = null })
      .addCase(fetchInteractions.fulfilled, (state, action) => { state.loading = false; state.list = action.payload })
      .addCase(fetchInteractions.rejected, (state, action) => { state.loading = false; state.error = action.payload })

      .addCase(fetchHCPInteractions.fulfilled, (state, action) => { state.hcpInteractions = action.payload })

      .addCase(createInteraction.pending, (state) => { state.submitting = true; state.error = null; state.successMessage = null })
      .addCase(createInteraction.fulfilled, (state, action) => {
        state.submitting = false
        state.list.unshift(action.payload)
        state.successMessage = 'Interaction logged successfully!'
      })
      .addCase(createInteraction.rejected, (state, action) => { state.submitting = false; state.error = action.payload })

      .addCase(updateInteraction.pending, (state) => { state.submitting = true; state.error = null })
      .addCase(updateInteraction.fulfilled, (state, action) => {
        state.submitting = false
        const idx = state.list.findIndex(i => i.id === action.payload.id)
        if (idx !== -1) state.list[idx] = action.payload
        state.successMessage = 'Interaction updated successfully!'
      })
      .addCase(updateInteraction.rejected, (state, action) => { state.submitting = false; state.error = action.payload })

      .addCase(deleteInteraction.fulfilled, (state, action) => {
        state.list = state.list.filter(i => i.id !== action.payload)
      })

      .addCase(fetchMaterials.fulfilled, (state, action) => { state.materials = action.payload })
  },
})

export const { clearMessages } = interactionSlice.actions
export default interactionSlice.reducer