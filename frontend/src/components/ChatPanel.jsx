import { useState, useRef, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { sendAgentMessage, addUserMessage, clearConversation } from '../features/agent/agentSlice'
import { fetchInteractions } from '../features/interactions/interactionSlice'

export default function ChatPanel({ onInteractionLogged }) {
  const dispatch = useDispatch()
  const { messages, loading, lastInteractionId, lastActionTaken, error } = useSelector(s => s.agent)
  const [input, setInput] = useState('')
  const bottomRef = useRef()

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  // When a new interaction is logged via agent, refresh the list
  useEffect(() => {
    if (lastInteractionId && (lastActionTaken === 'logged' || lastActionTaken === 'updated')) {
      dispatch(fetchInteractions())
      onInteractionLogged?.()
    }
  }, [lastInteractionId, lastActionTaken])

  const handleSend = () => {
    const trimmed = input.trim()
    if (!trimmed || loading) return

    dispatch(addUserMessage(trimmed))

    const history = messages.map(m => ({ role: m.role, content: m.content }))

    dispatch(sendAgentMessage({
      message: trimmed,
      conversation_history: history,
    }))

    setInput('')
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', height: '100%',
      background: 'var(--surface)', border: '1px solid var(--border)',
      borderRadius: 'var(--radius)', overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{
        padding: '14px 16px', borderBottom: '1px solid var(--border)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        background: '#f8fafc',
      }}>
        <div>
          <div style={{ fontWeight: 600, fontSize: '13px', display: 'flex', alignItems: 'center', gap: '7px' }}>
            <span>🤖</span> AI Assistant
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '1px' }}>
            Log interaction details via chat
          </div>
        </div>
        <button
          className="btn btn-secondary btn-sm"
          onClick={() => dispatch(clearConversation())}
          title="Clear conversation"
        >
          Clear
        </button>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {messages.length === 0 && (
          <div style={{
            background: 'var(--accent-light)', border: '1px solid #bfdbfe',
            borderRadius: 'var(--radius)', padding: '12px 14px',
            fontSize: '13px', color: '#1e40af', lineHeight: 1.6,
          }}>
            Log interaction details here (e.g., "Met Dr. Smith, discussed Prodo-X efficacy, positive sentiment, shared brochure") or ask for help.
          </div>
        )}

        {messages.map((msg, idx) => (
          <div key={idx} style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start',
          }}>
            <div style={{
              maxWidth: '88%',
              padding: '10px 14px',
              borderRadius: msg.role === 'user' ? '12px 12px 4px 12px' : '12px 12px 12px 4px',
              background: msg.role === 'user' ? 'var(--accent)' : '#f1f5f9',
              color: msg.role === 'user' ? '#fff' : 'var(--text-primary)',
              fontSize: '13px',
              lineHeight: 1.6,
              border: msg.role === 'assistant' ? '1px solid var(--border)' : 'none',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
            }}>
              {msg.content}
            </div>
            {/* Show success chip when interaction logged */}
            {msg.role === 'assistant' && idx === messages.length - 1 && lastInteractionId && (
              <div style={{
                marginTop: '6px', fontSize: '11px', color: 'var(--success)',
                background: 'var(--success-light)', padding: '3px 10px',
                borderRadius: '99px', border: '1px solid #bbf7d0',
              }}>
                ✓ Interaction #{lastInteractionId} {lastActionTaken}
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', fontSize: '13px' }}>
            <div className="spinner spinner-dark" style={{ width: '14px', height: '14px' }} />
            Agent is thinking...
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{ padding: '12px', borderTop: '1px solid var(--border)', background: '#f8fafc' }}>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-end' }}>
          <textarea
            className="form-textarea"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Describe interaction..."
            rows={2}
            style={{ flex: 1, minHeight: '44px', maxHeight: '100px', resize: 'none', fontSize: '13px' }}
            disabled={loading}
          />
          <button
            className="btn btn-primary"
            onClick={handleSend}
            disabled={loading || !input.trim()}
            style={{ height: '44px', minWidth: '60px' }}
          >
            {loading ? <span className="spinner" style={{ width: '14px', height: '14px' }} /> : 'Log'}
          </button>
        </div>
        <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '6px' }}>
          Press Enter to send · Shift+Enter for new line
        </div>
      </div>
    </div>
  )
}