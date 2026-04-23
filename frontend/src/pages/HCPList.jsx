import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchHCPs, createHCP } from '../features/hcp/hcpSlice'
import { fetchHCPInteractions } from '../features/interactions/interactionSlice'

const defaultForm = { name: '', specialty: '', institution: '', email: '', phone: '', territory: '', notes: '' }

function HCPInteractionsPanel({ hcp, onClose }) {
  const dispatch = useDispatch()
  const { hcpInteractions } = useSelector(s => s.interactions)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    dispatch(fetchHCPInteractions(hcp.id)).finally(() => setLoading(false))
  }, [hcp.id])

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 1000, padding: '24px',
    }} onClick={onClose}>
      <div className="card" style={{ width: '100%', maxWidth: '600px', maxHeight: '80vh', overflowY: 'auto', padding: '28px' }}
        onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
          <div>
            <h2 style={{ fontSize: '17px', fontWeight: 700 }}>{hcp.name}</h2>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{hcp.specialty} · {hcp.institution}</div>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={onClose}>✕ Close</button>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)' }}>Loading interactions...</div>
        ) : hcpInteractions.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)', fontSize: '13px' }}>No interactions logged for this HCP.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {hcpInteractions.map(i => (
              <div key={i.id} style={{ padding: '12px', background: '#f8fafc', border: '1px solid var(--border)', borderRadius: 'var(--radius)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ fontWeight: 600, fontSize: '13px' }}>{i.interaction_type}</span>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{new Date(i.interaction_date).toLocaleDateString()}</span>
                </div>
                <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '6px' }}>{i.topics_discussed || '—'}</div>
                <span className={`badge badge-${(i.sentiment || 'neutral').toLowerCase()}`}>{i.sentiment}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default function HCPList() {
  const dispatch = useDispatch()
  const { list, loading, error } = useSelector(s => s.hcp)
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(defaultForm)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState(null)
  const [selectedHCP, setSelectedHCP] = useState(null)

  useEffect(() => { dispatch(fetchHCPs()) }, [])

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) return setFormError('Name is required')
    setSubmitting(true)
    setFormError(null)
    const result = await dispatch(createHCP(form))
    setSubmitting(false)
    if (!result.error) {
      setForm(defaultForm)
      setShowForm(false)
    } else {
      setFormError(result.payload)
    }
  }

  const filtered = list.filter(h => {
    const q = search.toLowerCase()
    return !q || h.name.toLowerCase().includes(q) || h.specialty?.toLowerCase().includes(q) || h.institution?.toLowerCase().includes(q)
  })

  return (
    <div style={{ padding: '28px' }}>
      <div style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '22px', fontWeight: 700, marginBottom: '4px' }}>HCP Directory</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>{filtered.length} healthcare professionals</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <input className="form-input" style={{ width: '220px' }} placeholder="Search HCPs..." value={search} onChange={e => setSearch(e.target.value)} />
          <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? '✕ Cancel' : '+ Add HCP'}
          </button>
        </div>
      </div>

      {/* Add HCP Form */}
      {showForm && (
        <div className="card" style={{ padding: '24px', marginBottom: '24px' }}>
          <h2 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '18px' }}>Add New HCP</h2>
          {formError && <div className="alert alert-error">{formError}</div>}
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px', marginBottom: '14px' }}>
              <div className="form-group">
                <label className="form-label">Name *</label>
                <input className="form-input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="Dr. Jane Smith" />
              </div>
              <div className="form-group">
                <label className="form-label">Specialty</label>
                <input className="form-input" value={form.specialty} onChange={e => set('specialty', e.target.value)} placeholder="Cardiology" />
              </div>
              <div className="form-group">
                <label className="form-label">Institution</label>
                <input className="form-input" value={form.institution} onChange={e => set('institution', e.target.value)} placeholder="City Hospital" />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input className="form-input" type="email" value={form.email} onChange={e => set('email', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input className="form-input" value={form.phone} onChange={e => set('phone', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Territory</label>
                <input className="form-input" value={form.territory} onChange={e => set('territory', e.target.value)} placeholder="North Region" />
              </div>
            </div>
            <div className="form-group" style={{ marginBottom: '18px' }}>
              <label className="form-label">Notes</label>
              <textarea className="form-textarea" value={form.notes} onChange={e => set('notes', e.target.value)} rows={2} />
            </div>
            <button className="btn btn-primary" type="submit" disabled={submitting}>
              {submitting ? 'Saving...' : 'Save HCP'}
            </button>
          </form>
        </div>
      )}

      {error && <div className="alert alert-error">{error}</div>}

      {/* HCP Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
          <div className="spinner spinner-dark" style={{ margin: '0 auto 12px' }} />
          Loading HCPs...
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)', fontSize: '14px' }}>
          No HCPs found. Add your first HCP above.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
          {filtered.map(hcp => (
            <div
              key={hcp.id}
              className="card"
              style={{ padding: '18px', cursor: 'pointer', transition: 'box-shadow 0.15s', borderTop: '3px solid var(--accent)' }}
              onClick={() => setSelectedHCP(hcp)}
              onMouseEnter={e => e.currentTarget.style.boxShadow = 'var(--shadow)'}
              onMouseLeave={e => e.currentTarget.style.boxShadow = 'var(--shadow-sm)'}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                <div style={{
                  width: '40px', height: '40px', borderRadius: '50%', background: 'var(--accent-light)',
                  color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 700, fontSize: '14px', flexShrink: 0,
                }}>
                  {hcp.name.charAt(0).toUpperCase()}
                </div>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', background: 'var(--bg)', padding: '2px 8px', borderRadius: '99px' }}>
                  #{hcp.id}
                </span>
              </div>
              <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: '3px' }}>{hcp.name}</div>
              {hcp.specialty && <div style={{ fontSize: '12px', color: 'var(--accent)', marginBottom: '2px' }}>{hcp.specialty}</div>}
              {hcp.institution && <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '8px' }}>{hcp.institution}</div>}
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '10px', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                {hcp.email && <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>✉ {hcp.email}</div>}
                {hcp.phone && <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>📞 {hcp.phone}</div>}
                {hcp.territory && <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>📍 {hcp.territory}</div>}
              </div>
              <div style={{ marginTop: '10px', fontSize: '11px', color: 'var(--accent)', fontWeight: 500 }}>
                Click to view interactions →
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedHCP && <HCPInteractionsPanel hcp={selectedHCP} onClose={() => setSelectedHCP(null)} />}
    </div>
  )
}