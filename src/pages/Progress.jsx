import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts'
import { getDailyLogs, getWorkoutSessions, getBodyStats, getStartDate } from '../lib/storage'

const HEATMAP_COLORS = {
  full: '#c8f55a',
  partial: '#6b6960',
  empty: '#1e1e1c',
}

const LIFTS = [
  { name: 'Bench press', match: /bench/i },
  { name: 'Squat', match: /squat|back squat/i },
  { name: 'Deadlift', match: /deadlift/i },
  { name: 'Overhead press', match: /overhead press|ohp/i },
]

function getHeatmapData() {
  const logs = getDailyLogs()
  const startDate = getStartDate()
  if (!startDate) return []

  const start = new Date(startDate)
  start.setHours(0, 0, 0, 0)
  const days = []
  for (let i = 0; i < 75; i++) {
    const d = new Date(start)
    d.setDate(d.getDate() + i)
    const key = d.toISOString().split('T')[0]
    const log = logs[key]
    let status = 'empty'
    if (log) {
      const count = [log.lifted, log.active_done, log.ate_clean, log.drank_water, log.code_session]
        .filter(Boolean).length
      if (count === 5) status = 'full'
      else if (count > 0) status = 'partial'
      else status = 'empty'
    }
    const future = d > new Date()
    days.push({ date: key, status: future ? 'future' : status, dayNum: i + 1 })
  }
  return days
}

function getLiftData(matchRegex) {
  const sessions = getWorkoutSessions()
  const points = []
  sessions.forEach(s => {
    if (!s.exercises) return
    s.exercises.forEach(ex => {
      if (matchRegex.test(ex.name) && ex.weight_lbs > 0) {
        points.push({ date: s.date, weight: ex.weight_lbs })
      }
    })
  })
  // Dedupe by date — take max weight per day
  const byDate = {}
  points.forEach(p => {
    if (!byDate[p.date] || p.weight > byDate[p.date]) byDate[p.date] = p.weight
  })
  return Object.entries(byDate)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, weight]) => ({ date: date.slice(5), weight }))
}

function formatDateLabel(str) {
  // str is MM-DD
  const [m, d] = str.split('-')
  return `${parseInt(m)}/${parseInt(d)}`
}

export default function Progress() {
  const startDate = getStartDate()
  const heatmap = getHeatmapData()
  const bodyStats = getBodyStats().map(s => ({ date: s.date.slice(5), weight: s.weight_lbs }))

  return (
    <div style={{ padding: '20px', maxWidth: '480px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '22px', fontWeight: 600, marginBottom: '24px', color: '#fff' }}>Progress</h1>

      {/* Heatmap */}
      <Section title="75-Day Heatmap">
        {!startDate ? (
          <EmptyState icon="📅" message="Set your start date in Settings to see the heatmap." />
        ) : (
          <>
            <HeatmapGrid days={heatmap} />
            <div style={{ display: 'flex', gap: '16px', marginTop: '12px' }}>
              <LegendItem color={HEATMAP_COLORS.full} label="All done" />
              <LegendItem color={HEATMAP_COLORS.partial} label="Partial" />
              <LegendItem color={HEATMAP_COLORS.empty} label="Not logged" />
            </div>
          </>
        )}
      </Section>

      {/* Lift charts */}
      {LIFTS.map(lift => {
        const data = getLiftData(lift.match)
        return (
          <Section key={lift.name} title={lift.name}>
            {data.length < 2 ? (
              <EmptyState icon="🏋️" message="No data yet — log your first session" />
            ) : (
              <LiftChart data={data} color="#e8f55a" />
            )}
          </Section>
        )
      })}

      {/* Bodyweight chart */}
      <Section title="Bodyweight">
        {bodyStats.length < 2 ? (
          <EmptyState icon="⚖️" message="Log your weight in Settings to track it here" />
        ) : (
          <LiftChart data={bodyStats} color="#5af5e8" unit="lbs" />
        )}
      </Section>
    </div>
  )
}

function Section({ title, children }) {
  return (
    <div style={{
      background: '#161614',
      border: '1px solid #282826',
      borderRadius: '14px',
      padding: '18px',
      marginBottom: '14px',
    }}>
      <div style={{ fontSize: '14px', fontWeight: 600, color: '#fff', marginBottom: '14px' }}>
        {title}
      </div>
      {children}
    </div>
  )
}

function EmptyState({ icon, message }) {
  return (
    <div style={{ textAlign: 'center', padding: '16px 0' }}>
      <div style={{ fontSize: '28px', marginBottom: '8px' }}>{icon}</div>
      <div style={{ color: '#6b6960', fontSize: '13px' }}>{message}</div>
    </div>
  )
}

function HeatmapGrid({ days }) {
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(15, 1fr)',
      gap: '4px',
    }}>
      {days.map(day => (
        <div
          key={day.date}
          title={`Day ${day.dayNum}: ${day.date}`}
          style={{
            aspectRatio: '1',
            borderRadius: '3px',
            background: day.status === 'full'
              ? HEATMAP_COLORS.full
              : day.status === 'partial'
              ? HEATMAP_COLORS.partial
              : day.status === 'future'
              ? '#1a1a18'
              : HEATMAP_COLORS.empty,
            opacity: day.status === 'future' ? 0.4 : 1,
          }}
        />
      ))}
    </div>
  )
}

function LiftChart({ data, color, unit = 'lbs' }) {
  return (
    <ResponsiveContainer width="100%" height={160}>
      <LineChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
        <CartesianGrid stroke="#282826" vertical={false} />
        <XAxis
          dataKey="date"
          tickFormatter={formatDateLabel}
          tick={{ fill: '#6b6960', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          interval="preserveStartEnd"
        />
        <YAxis
          tick={{ fill: '#6b6960', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          domain={['auto', 'auto']}
        />
        <Tooltip
          contentStyle={{
            background: '#1e1e1c',
            border: '1px solid #282826',
            borderRadius: '8px',
            fontSize: '13px',
            color: '#fff',
          }}
          formatter={(val) => [`${val} ${unit}`, '']}
          labelFormatter={(l) => formatDateLabel(l)}
        />
        <Line
          type="monotone"
          dataKey="weight"
          stroke={color}
          strokeWidth={2}
          dot={{ fill: color, r: 3, strokeWidth: 0 }}
          activeDot={{ r: 5, fill: color, strokeWidth: 0 }}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}

function LegendItem({ color, label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
      <div style={{ width: '10px', height: '10px', borderRadius: '2px', background: color, flexShrink: 0 }} />
      <span style={{ fontSize: '11px', color: '#6b6960' }}>{label}</span>
    </div>
  )
}
