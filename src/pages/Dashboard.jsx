import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  getStartDate, getDayLog, updateDayLog,
  getDailyLogs, getWorkoutSessions, getDayNumber,
} from '../lib/storage'

const WORKOUT_BY_DAY = {
  0: { label: 'Active Day', sub: 'Easy run or walk', type: 'active' },
  1: { label: 'Upper Body + Cardio', sub: 'Bench · Row · OHP · Curls · Tris', type: 'upper' },
  2: { label: 'Lower Body + Cardio', sub: 'Squat · RDL · Leg press · Lunges', type: 'lower' },
  3: { label: 'Active Day', sub: 'Run, bike, swim, or hike', type: 'active' },
  4: { label: 'Push + Cardio', sub: 'Incline press · Laterals · Tris', type: 'push' },
  5: { label: 'Pull + Cardio', sub: 'Deadlift · Pull-ups · Rows · Curls', type: 'pull' },
  6: { label: 'Legs + Cardio', sub: 'Front squat · Split squat · Extensions', type: 'legs' },
}

const TODAY = new Date()
const TODAY_STR = TODAY.toISOString().split('T')[0]
const DOW = TODAY.getDay()

function isActiveDay() {
  return DOW === 0 || DOW === 3
}

function getChecklist(log) {
  const active = isActiveDay()
  return [
    {
      key: active ? 'active_done' : 'lifted',
      label: active ? 'Active session done' : 'Lifted',
      color: '#c8f55a',
    },
    { key: 'ate_clean', label: 'Ate clean + hit protein', color: '#f5a85a' },
    { key: 'drank_water', label: 'Drank 1 gallon of water', color: '#5af5e8' },
    { key: 'code_session', label: 'Claude Code session (30+ min)', color: '#b05af5' },
  ]
}

export default function Dashboard() {
  const [log, setLog] = useState(getDayLog(TODAY_STR))
  const [dayNum, setDayNum] = useState(getDayNumber())
  const navigate = useNavigate()

  useEffect(() => {
    setDayNum(getDayNumber())
  }, [])

  function toggle(key) {
    const updated = updateDayLog(TODAY_STR, { [key]: !log[key] })
    setLog({ ...updated })
  }

  const checklist = getChecklist(log)
  const allDone = checklist.every(item => log[item.key])
  const doneCount = checklist.filter(item => log[item.key]).length

  // Stats
  const logs = getDailyLogs()
  const completedDays = Object.values(logs).filter(
    l => (l.lifted || l.active_done) && l.ate_clean && l.drank_water && l.code_session
  ).length

  let streak = 0
  for (let i = 0; i < 75; i++) {
    const d = new Date(TODAY)
    d.setDate(d.getDate() - i)
    const k = d.toISOString().split('T')[0]
    const l = logs[k]
    const done = l && (l.lifted || l.active_done) && l.ate_clean && l.drank_water && l.code_session
    if (done) streak++
    else if (i > 0) break
  }

  const workoutsLogged = getWorkoutSessions().length
  const workout = WORKOUT_BY_DAY[DOW]
  const progress = dayNum ? Math.min((dayNum / 75) * 100, 100) : 0

  const startDate = getStartDate()
  const endDate = startDate
    ? new Date(new Date(startDate).getTime() + 74 * 24 * 60 * 60 * 1000)
    : null
  const isFuture = startDate && new Date(startDate).setHours(0,0,0,0) > TODAY.setHours(0,0,0,0)

  return (
    <div style={{ padding: '20px', maxWidth: '480px', margin: '0 auto' }}>
      {/* Day counter */}
      <div style={{
        background: '#161614',
        border: '1px solid #282826',
        borderRadius: '16px',
        padding: '28px 24px',
        marginBottom: '16px',
        textAlign: 'center',
      }}>
        {dayNum ? (
          <>
            <div style={{ fontSize: '13px', color: '#6b6960', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '8px' }}>
              75 Hard
            </div>
            <div style={{ fontSize: '72px', fontWeight: 600, color: '#e8f55a', lineHeight: 1, marginBottom: '4px' }}>
              Day {dayNum}
            </div>
            <div style={{ fontSize: '16px', color: '#6b6960' }}>of 75</div>

            {/* Progress bar */}
            <div style={{ marginTop: '20px', background: '#282826', borderRadius: '100px', height: '6px', overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                width: `${progress}%`,
                background: '#e8f55a',
                borderRadius: '100px',
                transition: 'width 0.5s ease',
              }} />
            </div>
            <div style={{ fontSize: '12px', color: '#6b6960', marginTop: '6px' }}>
              {Math.round(progress)}% complete · Done{' '}
              <span style={{ color: '#e8f55a' }}>
                {endDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </span>
            </div>
          </>
        ) : isFuture ? (
          <div>
            <div style={{ fontSize: '36px', marginBottom: '12px' }}>⏳</div>
            <div style={{ color: '#6b6960', fontSize: '15px', lineHeight: 1.6 }}>
              Starting{' '}
              <span style={{ color: '#e8f55a', fontWeight: 600 }}>
                {new Date(startDate + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
              </span>
            </div>
            <div style={{ color: '#6b6960', fontSize: '13px', marginTop: '6px' }}>
              Done by{' '}
              <span style={{ color: '#c8f55a' }}>
                {endDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
              </span>
            </div>
          </div>
        ) : (
          <div>
            <div style={{ fontSize: '36px', marginBottom: '12px' }}>🏁</div>
            <div style={{ color: '#6b6960', fontSize: '15px', lineHeight: 1.5 }}>
              Set your start date in{' '}
              <button
                onClick={() => navigate('/settings')}
                style={{ background: 'none', border: 'none', color: '#e8f55a', cursor: 'pointer', fontFamily: 'inherit', fontSize: 'inherit', padding: 0 }}
              >
                Settings
              </button>{' '}
              to begin tracking.
            </div>
          </div>
        )}
      </div>

      {/* Today's workout */}
      <div style={{
        background: '#161614',
        border: '1px solid #282826',
        borderRadius: '16px',
        padding: '16px 20px',
        marginBottom: '16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <div>
          <div style={{ fontSize: '12px', color: '#6b6960', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '4px' }}>
            Today
          </div>
          <div style={{ fontSize: '16px', fontWeight: 600, color: '#fff', marginBottom: '2px' }}>
            {workout.label}
          </div>
          <div style={{ fontSize: '13px', color: '#6b6960' }}>{workout.sub}</div>
        </div>
        <button
          onClick={() => navigate('/log', { state: { type: workout.type } })}
          style={{
            background: '#e8f55a', color: '#0c0c0b', border: 'none', borderRadius: '10px',
            padding: '10px 16px', fontSize: '13px', fontWeight: 600, cursor: 'pointer',
            fontFamily: 'DM Sans, sans-serif', whiteSpace: 'nowrap',
          }}
        >
          Log
        </button>
      </div>

      {/* Quick stats */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginBottom: '16px' }}>
        {[
          { label: 'Completed', value: completedDays },
          { label: 'Streak', value: streak },
          { label: 'Workouts', value: workoutsLogged },
        ].map(stat => (
          <div key={stat.label} style={{
            background: '#161614',
            border: '1px solid #282826',
            borderRadius: '12px',
            padding: '14px 12px',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: '26px', fontWeight: 600, color: '#e8f55a' }}>{stat.value}</div>
            <div style={{ fontSize: '11px', color: '#6b6960', marginTop: '2px' }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Today's checklist */}
      <div style={{
        background: '#161614',
        border: '1px solid #282826',
        borderRadius: '16px',
        padding: '20px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <div style={{ fontSize: '15px', fontWeight: 600, color: '#fff' }}>Today's Rules</div>
          <div style={{ fontSize: '13px', color: allDone ? '#c8f55a' : '#6b6960' }}>
            {doneCount}/{checklist.length}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {checklist.map(item => (
            <CheckItem
              key={item.key}
              label={item.label}
              checked={!!log[item.key]}
              color={item.color}
              onToggle={() => toggle(item.key)}
            />
          ))}
        </div>

        {allDone && (
          <div style={{
            marginTop: '16px',
            padding: '12px',
            background: 'rgba(200, 245, 90, 0.1)',
            borderRadius: '10px',
            textAlign: 'center',
            color: '#c8f55a',
            fontSize: '14px',
            fontWeight: 600,
          }}>
            Day complete! 🔥
          </div>
        )}
      </div>
    </div>
  )
}

function CheckItem({ label, checked, color, onToggle }) {
  return (
    <button
      onClick={onToggle}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '14px',
        padding: '12px 0',
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        width: '100%',
        textAlign: 'left',
        borderBottom: '1px solid #282826',
        transition: 'opacity 0.1s',
      }}
    >
      {/* Checkbox */}
      <div style={{
        width: '24px',
        height: '24px',
        borderRadius: '6px',
        border: `2px solid ${checked ? color : '#282826'}`,
        background: checked ? color : 'transparent',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        transition: 'all 0.15s ease',
      }}>
        {checked && (
          <svg width="13" height="10" viewBox="0 0 13 10" fill="none">
            <path d="M1 5L4.5 8.5L12 1" stroke="#0c0c0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        )}
      </div>
      <span style={{
        fontSize: '15px',
        color: checked ? '#fff' : '#9d9b94',
        textDecoration: checked ? 'none' : 'none',
        transition: 'color 0.15s',
        fontFamily: 'DM Sans, sans-serif',
      }}>
        {label}
      </span>
    </button>
  )
}
