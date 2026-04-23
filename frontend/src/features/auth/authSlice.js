import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../app/api'

export const loginUser = createAsyncThunk('auth/login', async (data, { rejectWithValue }) => {
  try {
    const res = await api.post('/auth/login', data)
    return res.data
  } catch (e) {
    return rejectWithValue(e.response?.data?.detail || 'Login failed')
  }
})

export const registerUser = createAsyncThunk('auth/register', async (data, { rejectWithValue }) => {
  try {
    const res = await api.post('/auth/register', data)
    return res.data
  } catch (e) {
    return rejectWithValue(e.response?.data?.detail || 'Registration failed')
  }
})

const stored = localStorage.getItem('crm_user')

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: stored ? JSON.parse(stored) : null,
    loading: false,
    error: null,
  },
  reducers: {
    logout(state) {
      state.user = null
      localStorage.removeItem('crm_user')
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => { state.loading = true; state.error = null })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false
        state.user = action.payload
        localStorage.setItem('crm_user', JSON.stringify(action.payload))
      })
      .addCase(loginUser.rejected, (state, action) => { state.loading = false; state.error = action.payload })

      .addCase(registerUser.pending, (state) => { state.loading = true; state.error = null })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false
        state.user = action.payload
        localStorage.setItem('crm_user', JSON.stringify(action.payload))
      })
      .addCase(registerUser.rejected, (state, action) => { state.loading = false; state.error = action.payload })
  },
})

export const { logout } = authSlice.actions
export default authSlice.reducer