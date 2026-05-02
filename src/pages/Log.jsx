import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { addWorkoutSession, updateDayLog } from '../lib/storage'

const WORKOUT_TYPES = [
  { id: 'upper', label: 'Upper' },
  { id: 'lower', label: 'Lower' },
  { id: 'push', label: 'Push' },
  { id: 'pull', label: 'Pull' },
  { id: 'legs', label: 'Legs' },
  { id: 'active', label: 'Active' },
]

const EXERCISE_TEMPLATES = {
  upper: [
    'Barbell bench press',
    'Barbell / dumbbell row',
    'Overhead press',
    'Lat pulldown',
    'Incline dumbbell press',
    'Cable face pulls',
    'EZ bar curls',
    'Overhead tricep extension',
  ],
  lower: [
    'Barbell back squat',
    'Romanian deadlift',
    'Leg press',
    'Walking lunges',
    'Leg curl',
    'Standing calf raise',
    'Ab wheel / cable crunch',
  ],
  push: [
    'Incline barbell / dumbbell press',
    'Dumbbell lateral raises',
    'Dumbbell chest fly',
    'Arnold press',
    'Tricep rope pushdowns',
    'Skull crushers',
    'Front raises',
  ],
  pull: [
    'Deadlift',
    'Pull-ups',
    'Seated cable row',
    'Single arm dumbbell row',
    'Rear delt fly',
    'Incline dumbbell curl',
    'Hammer curls',
  ],
  legs: [
    'Front squat / hack squat',
    'Bulgarian split squat',
    'Leg extension',
    'Lying leg curl',
    'Hip thrust',
    'Seated calf raise',
  ],
  active: [],
}

const S = {
  page: { padding: '20px', maxWidth: '480px', margin: '0 auto' },
  heading: { fontSize: '22px', fontWeight: 600, marginBottom: '20px', color: '#fff' },
  typeRow: { display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '24px' },
  typeBtn: (active) => ({
    padding: '10px 18px', borderRadius: '100px', fontSize: '14px', fontWeight: 600,
    border: active ? 'none' : '1px solid #282826',
    background: active ? '#e8f55a' : '#161614',
    color: active ? '#0c0c0b' : '#9d9b94',
    cursor: 'pointer', fontFamily: 'DM Sans, sans-serif',
    transition: 'all 0.15s',
  }),
  card: {
    background: '#161614', border: '1px solid #282826', borderRadius: '14px',
    padding: '16px', marginBottom: '10px',
  },
  exName: { fontSize: '15px', fontWeight: 600, color: '#fff', marginBottom: '12px' },
  inputRow: { display: 'flex', gap: '8px' },
  inputWrap: { flex: 1 },
  inputLabel: { fontSize: '11px', color: '#6b6960', marginBottom: '4px', display: 'block', textTransform: 'uppercase', letterSpacing: '0.05em' },
  input: {
    width: '100%', background: '#0c0c0b', border: '1px solid #282826',
    borderRadius: '8px', color: '#fff', fontSize: '16px', padding: '10px 12px',
    outline: 'none', fontFamily: 'DM Sans, sans-serif',
  },
  notesInput: {
    width: '100%', background: '#161614', border: '1px solid #282826',
    borderRadius: '10px', color: '#fff', fontSize: '15px', padding: '12px 14px',
    outline: 'none', fontFamily: 'DM Sans, sans-serif', resize: 'none',
    minHeight: '80px',
  },
  addBtn: {
    background: 'transparent', border: '1px dashed #282826', borderRadius: '10px',
    color: '#6b6960', padding: '12px', width: '100%', cursor: 'pointer',
    fontFamily: 'DM Sans, sans-serif', fontSize: '14px', marginBottom: '16px',
  },
  saveBtn: {
    background: '#e8f55a', color: '#0c0c0b', border: 'none', borderRadius: '12px',
    padding: '16px', fontSize: '16px', fontWeight: 600, cursor: 'pointer',
    fontFamily: 'DM Sans, sans-serif', width: '100%', marginTop: '8px',
  },
  section: { marginBottom: '20px' },
  sectionLabel: { fontSize: '13px', color: '#6b6960', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px' },
  durationRow: { display: 'flex', gap: '12px', alignItems: 'flex-end' },
}

function makeExercises(type) {
  return (EXERCISE_TEMPLATES[type] || []).map(name => ({
    name, sets: '', reps: '', weight_lbs: '',
  }))
}

export default function Log() {
  const location = useLocation()
  const initialType = location.state?.type || 'upper'
  const [type, setType] = useState(initialType)
  const [exercises, setExercises] = useState(makeExercises(initialType))
  const [notes, setNotes] = useState('')
  const [duration, setDuration] = useState('')
  const [customName, setCustomName] = useState('')
  const [saved, setSaved] = useState(false)
  const navigate = useNavigate()

  const today = new Date().toISOString().split('T')[0]

  function changeType(t) {
    setType(t)
    setExercises(makeExercises(t))
  }

  function updateEx(idx, field, val) {
    setExercises(prev => prev.map((ex, i) => i === idx ? { ...ex, [field]: val } : ex))
  }

  function addCustom() {
    if (!customName.trim()) return
    setExercises(prev => [...prev, { name: customName.trim(), sets: '', reps: '', weight_lbs: '' }])
    setCustomName('')
  }

  function removeEx(idx) {
    setExercises(prev => prev.filter((_, i) => i !== idx))
  }

  function handleSave() {
    const filledExercises = type === 'active' ? [] : exercises
      .filter(ex => ex.sets || ex.reps || ex.weight_lbs)
      .map(ex => ({
        name: ex.name,
        sets: parseInt(ex.sets) || 0,
        reps: parseInt(ex.reps) || 0,
        weight_lbs: parseFloat(ex.weight_lbs) || 0,
      }))

    addWorkoutSession({
      date: today,
      workout_type: type,
      exercises: filledExercises,
      notes: notes.trim(),
      duration_minutes: parseInt(duration) || null,
    })

    // Mark daily log
    const isActive = type === 'active'
    updateDayLog(today, isActive ? { active_done: true } : { lifted: true })

    setSaved(true)
    setTimeout(() => navigate('/'), 1200)
  }

  if (saved) {
    return (
      <div style={{ ...S.page, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '50vh' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>✅</div>
        <div style={{ fontSize: '20px', fontWeight: 600, color: '#c8f55a' }}>Workout saved!</div>
        <div style={{ color: '#6b6960', marginTop: '8px' }}>Heading back to dashboard…</div>
      </div>
    )
  }

  return (
    <div style={S.page}>
      <h1 style={S.heading}>Log Workout</h1>

      {/* Type selector */}
      <div style={S.section}>
        <div style={S.sectionLabel}>Workout Type</div>
        <div style={S.typeRow}>
          {WORKOUT_TYPES.map(t => (
            <button key={t.id} style={S.typeBtn(type === t.id)} onClick={() => changeType(t.id)}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Duration */}
      <div style={{ ...S.section }}>
        <div style={S.sectionLabel}>Duration (optional)</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <input
            type="number"
            value={duration}
            onChange={e => setDuration(e.target.value)}
            placeholder="60"
            style={{ ...S.input, background: '#161614', width: '100px' }}
            min="1"
          />
          <span style={{ color: '#6b6960' }}>minutes</span>
        </div>
      </div>

      {/* Active day — just notes */}
      {type === 'active' ? (
        <div style={S.section}>
          <div style={S.sectionLabel}>Activity Notes</div>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="What did you do? Distance, pace, route…"
            style={S.notesInput}
          />
        </div>
      ) : (
        <>
          <div style={S.section}>
            <div style={S.sectionLabel}>Exercises</div>
            {exercises.map((ex, idx) => (
              <ExerciseCard
                key={idx}
                exercise={ex}
                onUpdate={(field, val) => updateEx(idx, field, val)}
                onRemove={() => removeEx(idx)}
              />
            ))}

            {/* Add custom */}
            <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
              <input
                type="text"
                value={customName}
                onChange={e => setCustomName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addCustom()}
                placeholder="Add custom exercise…"
                style={{ ...S.input, background: '#161614', flex: 1 }}
              />
              <button
                onClick={addCustom}
                style={{
                  background: '#282826', border: 'none', borderRadius: '8px',
                  color: '#fff', padding: '10px 16px', cursor: 'pointer',
                  fontFamily: 'DM Sans, sans-serif', fontSize: '14px',
                }}
              >
                Add
              </button>
            </div>
          </div>

          <div style={S.section}>
            <div style={S.sectionLabel}>Session Notes</div>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="How did it feel? PRs? Anything to note…"
              style={S.notesInput}
            />
          </div>
        </>
      )}

      <button onClick={handleSave} style={S.saveBtn}>
        Save Workout
      </button>
    </div>
  )
}

function ExerciseCard({ exercise, onUpdate, onRemove }) {
  return (
    <div style={{
      background: '#161614', border: '1px solid #282826', borderRadius: '12px',
      padding: '14px 16px', marginBottom: '8px',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
        <div style={{ fontSize: '14px', fontWeight: 600, color: '#fff' }}>{exercise.name}</div>
        <button
          onClick={onRemove}
          style={{ background: 'none', border: 'none', color: '#6b6960', cursor: 'pointer', fontSize: '18px', lineHeight: 1, padding: '2px 6px' }}
        >
          ×
        </button>
      </div>
      <div style={{ display: 'flex', gap: '8px' }}>
        {[
          { field: 'sets', label: 'Sets', placeholder: '4' },
          { field: 'reps', label: 'Reps', placeholder: '10' },
          { field: 'weight_lbs', label: 'Weight (lbs)', placeholder: '135' },
        ].map(({ field, label, placeholder }) => (
          <div key={field} style={{ flex: 1 }}>
            <label style={{ fontSize: '10px', color: '#6b6960', display: 'block', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              {label}
            </label>
            <input
              type="number"
              value={exercise[field]}
              onChange={e => onUpdate(field, e.target.value)}
              placeholder={placeholder}
              style={{
                width: '100%', background: '#0c0c0b', border: '1px solid #282826',
                borderRadius: '8px', color: '#fff', fontSize: '16px', padding: '8px 10px',
                outline: 'none', fontFamily: 'DM Sans, sans-serif',
              }}
              min="0"
            />
          </div>
        ))}
      </div>
    </div>
  )
}
