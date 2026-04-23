import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchInteractions, deleteInteraction } from '../features/interactions/interactionSlice'
import InteractionForm from '../components/InteractionForm'

function SentimentBadge({ sentiment }) {
  const cls = sentiment === 'Positive' ? 'badge-positive' : sentiment === 'Negative' ? 'badge-negative' : 'badge-neutral'
  const icon = sentiment === 'Positive' ? '😊' : sentiment === 'Negative' ? '😟' : '😐'
  return <span className={`badge ${cls}`}>{icon} {sentiment}</span>
}

function InteractionRow({ item, onEdit, onDelete, onView }) {
  const hcpName = item.hcp?.name || `HCP #${item.hcp_id}`
  const date = new Date(item.interaction_date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
  const time = new Date(item.interaction_date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })

  return (
    <tr style={{ borderBottom: '1px solid var(--border)', cursor: 'pointer' }} onClick={() => onView(item)}>
      <td style={{ padding: '12px 16px' }}>
        <span style={{ fontSize: '12px', color: 'var(--text-muted)', background: 'var(--bg)', padding: '2px 8px', borderRadius: '99px', fontWeight: 600 }}>
          #{item.id}
        </span>
      </td>
      <td style={{ padding: '12px 16px' }}>
        <div style={{ fontWeight: 600, fontSize: '13px' }}>{hcpName}</div>
        <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{item.hcp?.specialty}</div>
      </td>
      <td style={{ padding: '12px 16px' }}>
        <div style={{ fontSize: '13px' }}>{item.interaction_type}</div>
      </td>
      <td style={{ padding: '12px 16px' }}>
        <div style={{ fontSize: '13px' }}>{date}</div>
        <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{time}</div>
      </td>
      <td style={{ padding: '12px 16px', maxWidth: '220px' }}>
        <div style={{ fontSize: '13px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {item.topics_discussed || <span style={{ color: 'var(--text-muted)' }}>—</span>}
        </div>
      </td>
      <td style={{ padding: '12px 16px' }}>
        <SentimentBadge sentiment={item.sentiment} />
      </td>
      <td style={{ padding: '12px 16px' }}>
        <div style={{ display: 'flex', gap: '6px' }} onClick={e => e.stopPropagation()}>
          <button className="btn btn-secondary btn-sm" onClick={() => onEdit(item)}>Edit</button>
          <button className="btn btn-danger btn-sm" onClick={() => onDelete(item.id)}>Delete</button>
        </div>
      </td>
    </tr>
  )
}

function DetailModal({ item, onClose, onEdit }) {
  if (!item) return null
  const date = new Date(item.interaction_date).toLocaleString()

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 1000, padding: '24px',
    }} onClick={onClose}>
      <div className="card" style={{ width: '100%', maxWidth: '600px', maxHeight: '80vh', overflowY: 'auto', padding: '28px' }}
        onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
          <div>
            <h2 style={{ fontSize: '17px', fontWeight: 700 }}>{item.hcp?.name || `HCP #${item.hcp_id}`}</h2>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>{item.hcp?.specialty} · {item.hcp?.institution}</div>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button className="btn btn-secondary btn-sm" onClick={() => { onClose(); onEdit(item) }}>Edit</button>
            <button className="btn btn-secondary btn-sm" onClick={onClose}>✕ Close</button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <Field label="Type" value={item.interaction_type} />
          <Field label="Date" value={date} />
          <Field label="Sentiment" value={<SentimentBadge sentiment={item.sentiment} />} />
          <Field label="Attendees" value={item.attendees || '—'} />
        </div>

        <Field label="Topics Discussed" value={item.topics_discussed || '—'} mt />
        <Field label="Outcomes" value={item.outcomes || '—'} mt />
        <Field label="Follow-up Actions" value={item.follow_up_actions || '—'} mt />

        {item.materials?.length > 0 && (
          <div style={{ marginTop: '16px' }}>
            <div className="form-label" style={{ marginBottom: '8px' }}>Materials Shared</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {item.materials.map(m => (
                <span key={m.id} className="badge badge-neutral">{m.material?.name} ({m.material?.type})</span>
              ))}
            </div>
          </div>
        )}

        {item.samples?.length > 0 && (
          <div style={{ marginTop: '16px' }}>
            <div className="form-label" style={{ marginBottom: '8px' }}>Samples Distributed</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {item.samples.map(s => (
                <div key={s.id} style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                  {s.product_name} × {s.quantity} {s.lot_number ? `(Lot: ${s.lot_number})` : ''}
                </div>
              ))}
            </div>
          </div>
        )}

        {item.raw_chat_input && (
          <div style={{ marginTop: '16px', padding: '12px', background: 'var(--accent-light)', borderRadius: 'var(--radius)', fontSize: '12px', color: '#1e40af' }}>
            <strong>Original chat input:</strong> {item.raw_chat_input}
          </div>
        )}
      </div>
    </div>
  )
}

function Field({ label, value, mt }) {
  return (
    <div style={{ marginTop: mt ? '16px' : 0 }}>
      <div className="form-label" style={{ marginBottom: '4px' }}>{label}</div>
      <div style={{ fontSize: '13px', color: 'var(--text-primary)' }}>{value}</div>
    </div>
  )
}

export default function InteractionHistory() {
  const dispatch = useDispatch()
  const { list, loading, error } = useSelector(s => s.interactions)
  const [editItem, setEditItem] = useState(null)
  const [viewItem, setViewItem] = useState(null)
  const [search, setSearch] = useState('')
  const [filterSentiment, setFilterSentiment] = useState('')

  useEffect(() => { dispatch(fetchInteractions()) }, [])

  const handleDelete = async (id) => {
    if (!confirm('Delete this interaction?')) return
    dispatch(deleteInteraction(id))
  }

  const filtered = list.filter(i => {
    const q = search.toLowerCase()
    const matchSearch = !q ||
      i.hcp?.name?.toLowerCase().includes(q) ||
      i.topics_discussed?.toLowerCase().includes(q) ||
      i.interaction_type?.toLowerCase().includes(q)
    const matchSentiment = !filterSentiment || i.sentiment === filterSentiment
    return matchSearch && matchSentiment
  })

  if (editItem) {
    return (
      <div style={{ padding: '28px', maxWidth: '900px' }}>
        <div style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button className="btn btn-secondary" onClick={() => setEditItem(null)}>← Back</button>
          <h1 style={{ fontSize: '20px', fontWeight: 700 }}>Edit Interaction</h1>
        </div>
        <div className="card" style={{ padding: '24px' }}>
          <InteractionForm editData={editItem} onSuccess={() => { setEditItem(null); dispatch(fetchInteractions()) }} />
        </div>
      </div>
    )
  }

  return (
    <div style={{ padding: '28px' }}>
      <div style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '22px', fontWeight: 700, marginBottom: '4px' }}>Interaction History</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>{filtered.length} interactions</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <input
            className="form-input"
            style={{ width: '220px' }}
            placeholder="Search HCP, topics..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <select className="form-select" style={{ width: '140px' }} value={filterSentiment} onChange={e => setFilterSentiment(e.target.value)}>
            <option value="">All Sentiments</option>
            <option>Positive</option>
            <option>Neutral</option>
            <option>Negative</option>
          </select>
          <button className="btn btn-secondary" onClick={() => dispatch(fetchInteractions())}>↻ Refresh</button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
            <div className="spinner spinner-dark" style={{ margin: '0 auto 12px' }} />
            Loading interactions...
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '14px' }}>
            No interactions found.
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8fafc', borderBottom: '2px solid var(--border)' }}>
                {['#', 'HCP', 'Type', 'Date', 'Topics', 'Sentiment', 'Actions'].map(h => (
                  <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(item => (
                <InteractionRow
                  key={item.id}
                  item={item}
                  onEdit={setEditItem}
                  onDelete={handleDelete}
                  onView={setViewItem}
                />
              ))}
            </tbody>
          </table>
        )}
      </div>

      <DetailModal item={viewItem} onClose={() => setViewItem(null)} onEdit={setEditItem} />
    </div>
  )
}