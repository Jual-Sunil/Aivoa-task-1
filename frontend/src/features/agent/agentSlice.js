import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../app/api'

export const sendAgentMessage = createAsyncThunk('agent/sendMessage', async (payload, { rejectWithValue, getState }) => {
  try {
    const { auth } = getState()
    const res = await api.post('/agent/chat', {
      ...payload,
      logged_by: auth.user?.id ?? null,
    })
    return res.data
  } catch (e) {
    return rejectWithValue(e.response?.data?.detail || 'Agent error')
  }
})

const agentSlice = createSlice({
  name: 'agent',
  initialState: {
    messages: [], // { role: 'user'|'assistant', content: string }
    loading: false,
    lastFormData: null,
    lastInteractionId: null,
    lastActionTaken: null,
    error: null,
  },
  reducers: {
    addUserMessage(state, action) {
      state.messages.push({ role: 'user', content: action.payload })
    },
    clearConversation(state) {
      state.messages = []
      state.lastFormData = null
      state.lastInteractionId = null
      state.lastActionTaken = null
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(sendAgentMessage.pending, (state) => { state.loading = true; state.error = null })
      .addCase(sendAgentMessage.fulfilled, (state, action) => {
        state.loading = false
        state.messages.push({ role: 'assistant', content: action.payload.reply })
        state.lastFormData = action.payload.form_data
        state.lastInteractionId = action.payload.interaction_id
        state.lastActionTaken = action.payload.action_taken
      })
      .addCase(sendAgentMessage.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
        state.messages.push({ role: 'assistant', content: `Error: ${action.payload}` })
      })
  },
})

export const { addUserMessage, clearConversation } = agentSlice.actions
export default agentSlice.reducer