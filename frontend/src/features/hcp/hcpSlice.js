import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../app/api'

export const fetchHCPs = createAsyncThunk('hcp/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/hcps/')
    return res.data
  } catch (e) {
    return rejectWithValue(e.response?.data?.detail || 'Failed to fetch HCPs')
  }
})

export const searchHCPs = createAsyncThunk('hcp/search', async (query, { rejectWithValue }) => {
  try {
    const res = await api.get('/hcps/search', { params: { q: query } })
    return res.data
  } catch (e) {
    return rejectWithValue(e.response?.data?.detail || 'Search failed')
  }
})

export const createHCP = createAsyncThunk('hcp/create', async (data, { rejectWithValue }) => {
  try {
    const res = await api.post('/hcps/', data)
    return res.data
  } catch (e) {
    return rejectWithValue(e.response?.data?.detail || 'Failed to create HCP')
  }
})

const hcpSlice = createSlice({
  name: 'hcp',
  initialState: {
    list: [],
    searchResults: [],
    loading: false,
    searchLoading: false,
    error: null,
  },
  reducers: {
    clearSearchResults(state) {
      state.searchResults = []
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchHCPs.pending, (state) => { state.loading = true; state.error = null })
      .addCase(fetchHCPs.fulfilled, (state, action) => { state.loading = false; state.list = action.payload })
      .addCase(fetchHCPs.rejected, (state, action) => { state.loading = false; state.error = action.payload })

      .addCase(searchHCPs.pending, (state) => { state.searchLoading = true })
      .addCase(searchHCPs.fulfilled, (state, action) => { state.searchLoading = false; state.searchResults = action.payload })
      .addCase(searchHCPs.rejected, (state) => { state.searchLoading = false })

      .addCase(createHCP.fulfilled, (state, action) => { state.list.unshift(action.payload) })
  },
})

export const { clearSearchResults } = hcpSlice.actions
export default hcpSlice.reducer