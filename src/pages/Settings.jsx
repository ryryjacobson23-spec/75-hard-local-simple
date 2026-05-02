import { useState, useEffect } from 'react'
import {
  getStartDate, setStartDate,
  getBodyweight, setBodyweight,
  addBodyStat,
  resetAll,
} from '../lib/storage'

const S = {
  page: { padding: '20px', maxWidth: '480px', margin: '0 auto' },
  heading: { fontSize: '22px', fontWeight: 600, marginBottom: '24px', color: '#fff' },
  section: { marginBottom: '28px' },
  label: { display: 'block', fontSize: '13px', color: '#6b6960', marginBottom: '8px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' },
  input: {
    width: '100%', background: '#161614', border: '1px solid #282826',
    borderRadius: '10px', color: '#fff', fontSize: '16px', padding: '14px 16px',
    outline: 'none', fontFamily: 'DM Sans, sans-serif',
  },
  hint: { fontSize: '13px', color: '#6b6960', marginTop: '8px' },
  saveBtn: {
    background: '#e8f55a', color: '#0c0c0b', border: 'none', borderRadius: '10px',
    padding: '14px 24px', fontSize: '15px', fontWeight: 600, cursor: 'pointer',
    fontFamily: 'DM Sans, sans-serif', marginTop: '12px',
  },
  resetBtn: {
    background: 'transparent', color: '#ff5a5a', border: '1px solid #ff5a5a',
    borderRadius: '10px', padding: '14px 24px', fontSize: '15px', fontWeight: 600,
    cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', width: '100%',
  },
  saved: { color: '#c8f55a', fontSize: '13px', marginTop: '8px' },
  divider: { border: 'none', borderTop: '1px solid #282826', margin: '32px 0' },
}

export default function Settings() {
  const [startDate, setStartDateLocal] = useState('')
  const [weight, setWeightLocal] = useState('')
  const [savedDate, setSavedDate] = useState(false)
  const [savedWeight, setSavedWeight] = useState(false)

  useEffect(() => {
    const d = getStartDate()
    if (d) setStartDateLocal(d)
    const w = getBodyweight()
    if (w) setWeightLocal(String(w))
  }, [])

  function handleSaveDate() {
    if (!startDate) return
    setStartDate(startDate)
    setSavedDate(true)
    setTimeout(() => setSavedDate(false), 2000)
  }

  function handleSaveWeight() {
    const val = parseFloat(weight)
    if (!val || val <= 0) return
    setBodyweight(val)
    const today = new Date().toISOString().split('T')[0]
    addBodyStat({ date: today, weight_lbs: val })
    setSavedWeight(true)
    setTimeout(() => setSavedWeight(false), 2000)
  }

  function handleReset() {
    if (window.confirm('Are you sure? This will permanently delete ALL your data — logs, workouts, and settings.')) {
      resetAll()
      setStartDateLocal('')
      setWeightLocal('')
    }
  }

  return (
    <div style={S.page}>
      <h1 style={S.heading}>Settings</h1>

      <div style={S.section}>
        <label style={S.label}>Program Start Date</label>
        <input
          type="date"
          value={startDate}
          onChange={e => setStartDateLocal(e.target.value)}
          style={S.input}
        />
        {startDate && (
          <p style={S.hint}>
            Finishes on{' '}
            <strong style={{ color: '#e8f55a' }}>
              {new Date(new Date(startDate).getTime() + 74 * 24 * 60 * 60 * 1000)
                .toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
            </strong>
          </p>
        )}
        <button onClick={handleSaveDate} style={S.saveBtn}>Save Date</button>
        {savedDate && <p style={S.saved}>Saved!</p>}
      </div>

      <div style={S.section}>
        <label style={S.label}>Bodyweight (lbs)</label>
        <input
          type="number"
          value={weight}
          onChange={e => setWeightLocal(e.target.value)}
          placeholder="e.g. 185"
          style={S.input}
          min="50"
          max="500"
        />
        {weight && parseFloat(weight) > 0 && (
          <p style={S.hint}>
            Daily protein target: <strong style={{ color: '#f5a85a' }}>{Math.round(parseFloat(weight))}g</strong>
            &nbsp;(1g per lb bodyweight)
          </p>
        )}
        <button onClick={handleSaveWeight} style={S.saveBtn}>Save Weight</button>
        {savedWeight && <p style={S.saved}>Saved!</p>}
      </div>

      <hr style={S.divider} />

      <div style={S.section}>
        <label style={S.label}>Danger Zone</label>
        <button onClick={handleReset} style={S.resetBtn}>
          Reset All Data
        </button>
        <p style={{ ...S.hint, marginTop: '10px' }}>
          Deletes everything: start date, logs, workouts, body stats.
        </p>
      </div>
    </div>
  )
}
