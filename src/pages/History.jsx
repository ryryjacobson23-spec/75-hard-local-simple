import { useState } from 'react'
import { getWorkoutSessions } from '../lib/storage'

const TYPE_COLORS = {
  upper: '#e8f55a',
  lower: '#c8f55a',
  push: '#f5a85a',
  pull: '#5af5e8',
  legs: '#b05af5',
  active: '#5af5e8',
}

const TYPE_LABELS = {
  upper: 'Upper',
  lower: 'Lower',
  push: 'Push',
  pull: 'Pull',
  legs: 'Legs',
  active: 'Active',
}

function formatDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}

export default function History() {
  const sessions = getWorkoutSessions().slice().reverse()
  const [expanded, setExpanded] = useState(null)

  if (sessions.length === 0) {
    return (
      <div style={{ padding: '40px 20px', textAlign: 'center', maxWidth: '480px', margin: '0 auto' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>📋</div>
        <div style={{ fontSize: '18px', fontWeight: 600, color: '#fff', marginBottom: '8px' }}>No workouts yet</div>
        <div style={{ color: '#6b6960', fontSize: '14px' }}>
          Log your first session using the Log tab.
        </div>
      </div>
    )
  }

  return (
    <div style={{ padding: '20px', maxWidth: '480px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '22px', fontWeight: 600, marginBottom: '20px', color: '#fff' }}>
        History
      </h1>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {sessions.map(session => (
          <SessionCard
            key={session.id}
            session={session}
            isOpen={expanded === session.id}
            onToggle={() => setExpanded(expanded === session.id ? null : session.id)}
          />
        ))}
      </div>
    </div>
  )
}

function SessionCard({ session, isOpen, onToggle }) {
  const color = TYPE_COLORS[session.workout_type] || '#e8f55a'
  const label = TYPE_LABELS[session.workout_type] || session.workout_type

  return (
    <div style={{
      background: '#161614',
      border: '1px solid #282826',
      borderRadius: '14px',
      overflow: 'hidden',
    }}>
      <button
        onClick={onToggle}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '14px 16px',
          width: '100%',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          textAlign: 'left',
        }}
      >
        {/* Type badge */}
        <div style={{
          background: color + '20',
          color: color,
          borderRadius: '8px',
          padding: '6px 10px',
          fontSize: '12px',
          fontWeight: 600,
          flexShrink: 0,
          minWidth: '52px',
          textAlign: 'center',
          fontFamily: 'DM Sans, sans-serif',
        }}>
          {label}
        </div>

        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '14px', fontWeight: 600, color: '#fff' }}>
            {formatDate(session.date)}
          </div>
          <div style={{ fontSize: '12px', color: '#6b6960', marginTop: '2px' }}>
            {session.workout_type === 'active'
              ? (session.duration_minutes ? `${session.duration_minutes} min` : 'Active session')
              : `${session.exercises?.length || 0} exercises`
            }
            {session.duration_minutes && session.workout_type !== 'active' ? ` · ${session.duration_minutes} min` : ''}
          </div>
        </div>

        <svg
          width="16" height="16" viewBox="0 0 24 24" fill="none"
          stroke="#6b6960" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0)', transition: 'transform 0.2s', flexShrink: 0 }}
        >
          <polyline points="6 9 12 15 18 9"/>
        </svg>
      </button>

      {isOpen && (
        <div style={{ padding: '0 16px 16px' }}>
          <div style={{ height: '1px', background: '#282826', marginBottom: '12px' }} />

          {session.exercises && session.exercises.length > 0 && (
            <div style={{ marginBottom: '12px' }}>
              {session.exercises.map((ex, i) => (
                <div key={i} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '8px 0',
                  borderBottom: i < session.exercises.length - 1 ? '1px solid #282826' : 'none',
                }}>
                  <div style={{ fontSize: '14px', color: '#fff' }}>{ex.name}</div>
                  <div style={{ fontSize: '13px', color: '#6b6960', textAlign: 'right' }}>
                    {ex.sets && ex.reps ? `${ex.sets}×${ex.reps}` : ''}
                    {ex.weight_lbs ? <span style={{ color: '#e8f55a', marginLeft: '6px' }}>{ex.weight_lbs} lbs</span> : ''}
                  </div>
                </div>
              ))}
            </div>
          )}

          {session.notes && (
            <div style={{
              background: '#0c0c0b',
              borderRadius: '8px',
              padding: '10px 12px',
              fontSize: '13px',
              color: '#9d9b94',
              lineHeight: 1.5,
            }}>
              {session.notes}
            </div>
          )}

          {!session.exercises?.length && !session.notes && (
            <div style={{ color: '#6b6960', fontSize: '13px' }}>No details logged.</div>
          )}
        </div>
      )}
    </div>
  )
}
