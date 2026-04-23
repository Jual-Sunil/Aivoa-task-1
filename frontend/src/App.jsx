import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { useSelector } from 'react-redux'
import Layout from './components/Layout'
import LogInteraction from './pages/LogInteraction'
import InteractionHistory from './pages/InteractionHistory'
import HCPList from './pages/HCPList'
import AuthPage from './pages/AuthPage'

export default function App() {
  const user = useSelector(s => s.auth.user)

  if (!user) return <AuthPage />

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<LogInteraction />} />
          <Route path="history" element={<InteractionHistory />} />
          <Route path="hcps" element={<HCPList />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}