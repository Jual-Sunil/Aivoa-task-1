import { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { createInteraction, updateInteraction, fetchMaterials, clearMessages } from '../features/interactions/interactionSlice'
import HCPSearch from './HCPSearch'

const INTERACTION_TYPES = ['Meeting', 'Call', 'Email', 'Conference', 'Virtual Meeting', 'Other']
const SENTIMENTS = ['Positive', 'Neutral', 'Negative']

const defaultForm = {
  hcp: null,
  interaction_type: 'Meeting',
  interaction_date: new Date().toISOString().split('T')[0],
  interaction_time: new Date().toTimeString().slice(0, 5),
  attendees: '',
  topics_discussed: '',
  sentiment: 'Neutral',
  outcomes: '',
  follow_up_actions: '',
  selectedMaterials: [],
  samples: [],
}

export default function InteractionForm({ editData, onSuccess }) {
  const dispatch = useDispatch()
  const { materials, submitting, error, successMessage } = useSelector(s => s.interactions)
  const [form, setForm] = useState(defaultForm)
  const [newSample, setNewSample] = useState({ product_name: '', quantity: 1, lot_number: '' })

  useEffect(() => {
    dispatch(fetchMaterials())
  }, [])

  // Load edit data if provided
  useEffect(() => {
    if (editData) {
      const hcpName = editData.hcp_name || editData.hcp?.name
      const hcpObject = editData.hcp_id && hcpName
        ? { id: editData.hcp_id, name: hcpName }
        : null

      setForm({
        hcp: hcpObject,
        interaction_type: editData.interaction_type || 'Meeting',
        interaction_date: editData.interaction_date?.split('T')[0] || defaultForm.interaction_date,
        interaction_time: editData.interaction_date?.split('T')[1]?.slice(0, 5) || defaultForm.interaction_time,
        attendees: editData.attendees || '',
        topics_discussed: editData.topics_discussed || '',
        sentiment: editData.sentiment || 'Neutral',
        outcomes: editData.outcomes || '',
        follow_up_actions: editData.follow_up_actions || '',
        selectedMaterials: editData.materials?.map(m => m.material?.id).filter(Boolean) || [],
        samples: editData.samples || [],
      })
    }
  }, [editData])

  // Auto-clear messages
  useEffect(() => {
    if (successMessage || error) {
      const t = setTimeout(() => dispatch(clearMessages()), 4000)
      return () => clearTimeout(t)
    }
  }, [successMessage, error])

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }))

  const toggleMaterial = (id) => {
    setForm(f => ({
      ...f,
      selectedMaterials: f.selectedMaterials.includes(id)
        ? f.selectedMaterials.filter(m => m !== id)
        : [...f.selectedMaterials, id],
    }))
  }

  const addSample = () => {
    if (!newSample.product_name.trim()) return
    setForm(f => ({ ...f, samples: [...f.samples, { ...newSample }] }))
    setNewSample({ product_name: '', quantity: 1, lot_number: '' })
  }

  const removeSample = (idx) => {
    setForm(f => ({ ...f, samples: f.samples.filter((_, i) => i !== idx) }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.hcp) return alert('Please select an HCP')

    const datetimeStr = `${form.interaction_date}T${form.interaction_time}:00`

    const payload = {
      hcp_id: form.hcp.id,
      interaction_type: form.interaction_type,
      interaction_date: datetimeStr,
      attendees: form.attendees,
      topics_discussed: form.topics_discussed,
      sentiment: form.sentiment,
      outcomes: form.outcomes,
      follow_up_actions: form.follow_up_actions,
      materials: form.selectedMaterials.map(id => ({ material_id: id, quantity: 1 })),
      samples: form.samples.map(s => ({
        product_name: s.product_name,
        quantity: Number(s.quantity),
        lot_number: s.lot_number || null,
      })),
    }

    let result
    if (editData) {
      result = await dispatch(updateInteraction({ id: editData.id, data: payload }))
    } else {
      result = await dispatch(createInteraction(payload))
    }

    if (!result.error) {
      if (!editData) setForm(defaultForm)
      onSuccess?.()
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      {successMessage && <div className="alert alert-success">✓ {successMessage}</div>}
      {error && <div className="alert alert-error">⚠ {typeof error === 'string' ? error : JSON.stringify(error)}</div>}

      {/* HCP + Type */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
        <div className="form-group">
          <label className="form-label">HCP Name *</label>
          <HCPSearch value={form.hcp} onChange={hcp => set('hcp', hcp)} />
        </div>
        <div className="form-group">
          <label className="form-label">Interaction Type</label>
          <select className="form-select" value={form.interaction_type} onChange={e => set('interaction_type', e.target.value)}>
            {INTERACTION_TYPES.map(t => <option key={t}>{t}</option>)}
          </select>
        </div>
      </div>

      {/* Date + Time */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
        <div className="form-group">
          <label className="form-label">Date</label>
          <input type="date" className="form-input" value={form.interaction_date} onChange={e => set('interaction_date', e.target.value)} />
        </div>
        <div className="form-group">
          <label className="form-label">Time</label>
          <input type="time" className="form-input" value={form.interaction_time} onChange={e => set('interaction_time', e.target.value)} />
        </div>
      </div>

      {/* Attendees */}
      <div className="form-group">
        <label className="form-label">Attendees</label>
        <input
          className="form-input"
          value={form.attendees}
          onChange={e => set('attendees', e.target.value)}
          placeholder="Enter names or search..."
        />
      </div>

      {/* Topics */}
      <div className="form-group">
        <label className="form-label">Topics Discussed</label>
        <textarea
          className="form-textarea"
          value={form.topics_discussed}
          onChange={e => set('topics_discussed', e.target.value)}
          placeholder="Enter key discussion points..."
          rows={3}
        />
      </div>

      {/* Materials */}
      <div className="form-group">
        <label className="form-label">Materials Shared</label>
        {materials.length === 0 ? (
          <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>No materials available.</div>
        ) : (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '4px' }}>
            {materials.map(m => (
              <label key={m.id} style={{
                display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer',
                padding: '5px 10px', borderRadius: '6px',
                border: `1px solid ${form.selectedMaterials.includes(m.id) ? 'var(--accent)' : 'var(--border)'}`,
                background: form.selectedMaterials.includes(m.id) ? 'var(--accent-light)' : 'var(--surface)',
                fontSize: '12px', transition: 'all 0.15s',
              }}>
                <input
                  type="checkbox"
                  checked={form.selectedMaterials.includes(m.id)}
                  onChange={() => toggleMaterial(m.id)}
                  style={{ margin: 0 }}
                />
                {m.name} <span style={{ color: 'var(--text-muted)' }}>({m.type})</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Samples */}
      <div className="form-group">
        <label className="form-label">Samples Distributed</label>
        {form.samples.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '8px' }}>
            {form.samples.map((s, idx) => (
              <div key={idx} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '7px 12px', background: '#f8fafc', border: '1px solid var(--border)',
                borderRadius: '6px', fontSize: '13px',
              }}>
                <span>{s.product_name} × {s.quantity} {s.lot_number ? `(Lot: ${s.lot_number})` : ''}</span>
                <button type="button" className="btn-icon" onClick={() => removeSample(idx)} style={{ color: 'var(--danger)' }}>✕</button>
              </div>
            ))}
          </div>
        )}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto', gap: '8px', alignItems: 'center' }}>
          <input className="form-input" placeholder="Product name" value={newSample.product_name} onChange={e => setNewSample(s => ({ ...s, product_name: e.target.value }))} />
          <input className="form-input" type="number" min="1" placeholder="Qty" value={newSample.quantity} onChange={e => setNewSample(s => ({ ...s, quantity: e.target.value }))} />
          <input className="form-input" placeholder="Lot # (opt.)" value={newSample.lot_number} onChange={e => setNewSample(s => ({ ...s, lot_number: e.target.value }))} />
          <button type="button" className="btn btn-secondary btn-sm" onClick={addSample}>+ Add</button>
        </div>
      </div>

      {/* Sentiment */}
      <div className="form-group">
        <label className="form-label">HCP Sentiment</label>
        <div style={{ display: 'flex', gap: '12px', marginTop: '4px' }}>
          {SENTIMENTS.map(s => (
            <label key={s} style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontSize: '13px' }}>
              <input
                type="radio"
                name="sentiment"
                value={s}
                checked={form.sentiment === s}
                onChange={() => set('sentiment', s)}
              />
              <span className={`badge badge-${s.toLowerCase()}`}>
                {s === 'Positive' ? '😊' : s === 'Neutral' ? '😐' : '😟'} {s}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Outcomes */}
      <div className="form-group">
        <label className="form-label">Outcomes</label>
        <textarea
          className="form-textarea"
          value={form.outcomes}
          onChange={e => set('outcomes', e.target.value)}
          placeholder="Key outcomes or agreements..."
          rows={2}
        />
      </div>

      {/* Follow-up */}
      <div className="form-group">
        <label className="form-label">Follow-up Actions</label>
        <textarea
          className="form-textarea"
          value={form.follow_up_actions}
          onChange={e => set('follow_up_actions', e.target.value)}
          placeholder="Planned follow-up steps..."
          rows={2}
        />
      </div>

      {/* Submit */}
      <div style={{ paddingTop: '4px' }}>
        <button className="btn btn-primary" type="submit" disabled={submitting} style={{ minWidth: '160px' }}>
          {submitting
            ? <><span className="spinner" style={{ width: '14px', height: '14px' }} /> Saving...</>
            : editData ? 'Update Interaction' : '✓ Log Interaction'}
        </button>
      </div>
    </form>
  )
}