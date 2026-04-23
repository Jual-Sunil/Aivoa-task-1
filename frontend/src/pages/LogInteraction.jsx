import { useState } from 'react'
import InteractionForm from '../components/InteractionForm'
import ChatPanel from '../components/ChatPanel'

export default function LogInteraction() {
  const [tab, setTab] = useState('form') // 'form' | 'chat'
  const [successFlash, setSuccessFlash] = useState(false)

  const handleSuccess = () => {
    setSuccessFlash(true)
    setTimeout(() => setSuccessFlash(false), 3000)
  }

  return (
    <div style={{ padding: '28px', maxWidth: '1400px' }}>
      {/* Page header */}
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>
          Log HCP Interaction
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
          Record a meeting, call, or visit with a Healthcare Professional.
        </p>
      </div>

      {/* Layout: form left, chat right */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '24px', alignItems: 'start' }}>

        {/* Left: Interaction Details */}
        <div className="card" style={{ padding: '24px' }}>
          <div style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h2 style={{ fontSize: '15px', fontWeight: 600 }}>Interaction Details</h2>
            {/* Mode tabs */}
            <div style={{
              display: 'flex', background: 'var(--bg)', border: '1px solid var(--border)',
              borderRadius: '6px', overflow: 'hidden',
            }}>
              {['form', 'chat'].map(t => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  style={{
                    padding: '6px 14px', border: 'none', cursor: 'pointer', fontSize: '12px',
                    fontWeight: 500, textTransform: 'capitalize',
                    background: tab === t ? 'var(--accent)' : 'transparent',
                    color: tab === t ? '#fff' : 'var(--text-secondary)',
                    transition: 'all 0.15s',
                  }}
                >
                  {t === 'form' ? '📝 Form' : '💬 Chat'}
                </button>
              ))}
            </div>
          </div>

          {tab === 'form' ? (
            <InteractionForm onSuccess={handleSuccess} />
          ) : (
            <div style={{ height: '600px' }}>
              <ChatPanel onInteractionLogged={handleSuccess} />
            </div>
          )}
        </div>

        {/* Right: AI Assistant (always visible) */}
        <div style={{ position: 'sticky', top: '28px', height: '600px' }}>
          <ChatPanel onInteractionLogged={handleSuccess} />
        </div>
      </div>
    </div>
  )
}