import { configureStore } from '@reduxjs/toolkit'
import hcpReducer from '../features/hcp/hcpSlice'
import interactionReducer from '../features/interactions/interactionSlice'
import agentReducer from '../features/agent/agentSlice'
import authReducer from '../features/auth/authSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    hcp: hcpReducer,
    interactions: interactionReducer,
    agent: agentReducer,
  },
})