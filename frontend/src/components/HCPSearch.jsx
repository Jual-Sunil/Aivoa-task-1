import { useState, useEffect, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { searchHCPs, clearSearchResults } from '../features/hcp/hcpSlice'

export default function HCPSearch({ value, onChange, placeholder = 'Search or select HCP...' }) {
  const dispatch = useDispatch()
  const { searchResults, searchLoading } = useSelector(s => s.hcp)
  const [inputVal, setInputVal] = useState(value?.name || '')
  const [open, setOpen] = useState(false)
  const ref = useRef()
  const debounceRef = useRef()

  // Sync external value reset
  useEffect(() => {
    if (!value) setInputVal('')
    else setInputVal(value.name)
  }, [value])

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleInput = (e) => {
    const q = e.target.value
    setInputVal(q)
    setOpen(true)
    clearTimeout(debounceRef.current)
    if (q.length >= 1) {
      debounceRef.current = setTimeout(() => dispatch(searchHCPs(q)), 300)
    } else {
      dispatch(clearSearchResults())
    }
  }

  const handleSelect = (hcp) => {
    setInputVal(hcp.name)
    setOpen(false)
    dispatch(clearSearchResults())
    onChange(hcp)
  }

  const handleClear = () => {
    setInputVal('')
    onChange(null)
    dispatch(clearSearchResults())
  }

  return (
    <div ref={ref} style={{ position: 'relative', width: '100%' }}>
      <div style={{ position: 'relative' }}>
        <input
          className="form-input"
          value={inputVal}
          onChange={handleInput}
          onFocus={() => inputVal && setOpen(true)}
          placeholder={placeholder}
          autoComplete="off"
        />
        {inputVal && (
          <button
            type="button"
            onClick={handleClear}
            style={{
              position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)',
              background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: '16px', lineHeight: 1,
            }}
          >×</button>
        )}
      </div>

      {open && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 4px)', left: 0, right: 0,
          background: 'var(--surface)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)', zIndex: 100,
          maxHeight: '220px', overflowY: 'auto',
        }}>
          {searchLoading && (
            <div style={{ padding: '12px 16px', color: 'var(--text-muted)', fontSize: '13px' }}>Searching...</div>
          )}
          {!searchLoading && searchResults.length === 0 && inputVal.length >= 1 && (
            <div style={{ padding: '12px 16px', color: 'var(--text-muted)', fontSize: '13px' }}>No HCPs found</div>
          )}
          {searchResults.map(hcp => (
            <div
              key={hcp.id}
              onMouseDown={() => handleSelect(hcp)}
              style={{
                padding: '10px 16px', cursor: 'pointer', borderBottom: '1px solid var(--border)',
                transition: 'background 0.1s',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--accent-light)'}
              onMouseLeave={e => e.currentTarget.style.background = ''}
            >
              <div style={{ fontWeight: 500, fontSize: '13px' }}>{hcp.name}</div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                {[hcp.specialty, hcp.institution].filter(Boolean).join(' · ')}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}