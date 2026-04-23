import { NavLink, Outlet } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { logout } from '../features/auth/authSlice'

const navItems = [
  { to: '/', label: 'Log Interaction', icon: '✏️', end: true },
  { to: '/history', label: 'Interaction History', icon: '📋' },
  { to: '/hcps', label: 'HCP Directory', icon: '👥' },
]

export default function Layout() {
  const dispatch = useDispatch()
  const user = useSelector(s => s.auth.user)

  return (
    <div style={{ display: 'flex', minHeight: '100vh', width: '100%' }}>
      <aside style={{
        width: '220px', minWidth: '220px', background: '#1e293b',
        color: '#e2e8f0', display: 'flex', flexDirection: 'column',
        padding: '0', position: 'sticky', top: 0, height: '100vh',
      }}>
        <div style={{ padding: '24px 20px 20px', borderBottom: '1px solid #334155' }}>
          <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.12em', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '4px' }}>
            HCP CRM
          </div>
          <div style={{ fontSize: '15px', fontWeight: 600, color: '#f1f5f9' }}>
            Field Rep Portal
          </div>
        </div>

        <nav style={{ flex: 1, padding: '16px 12px' }}>
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: '10px',
                padding: '9px 12px', borderRadius: '6px', textDecoration: 'none',
                fontSize: '13px', fontWeight: 500, marginBottom: '4px',
                color: isActive ? '#fff' : '#94a3b8',
                background: isActive ? '#2563eb' : 'transparent',
                transition: 'all 0.15s',
              })}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div style={{ padding: '16px 20px', borderTop: '1px solid #334155' }}>
          <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '10px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            👤 {user?.name}
          </div>
          <button
            onClick={() => dispatch(logout())}
            style={{
              width: '100%', padding: '7px', background: '#334155', border: 'none',
              borderRadius: '6px', color: '#94a3b8', fontSize: '12px',
              cursor: 'pointer', fontFamily: 'inherit',
            }}
          >
            Sign out
          </button>
          <div style={{ fontSize: '11px', color: '#475569', marginTop: '10px' }}>
            AI-powered by Groq · LangGraph
          </div>
        </div>
      </aside>

      <main style={{ flex: 1, overflow: 'auto', background: 'var(--bg)' }}>
        <Outlet />
      </main>
    </div>
  )
}