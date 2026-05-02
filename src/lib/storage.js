const KEYS = {
  START_DATE: 'program_start_date',
  BODYWEIGHT: 'bodyweight',
  DAILY_LOGS: 'daily_logs',
  WORKOUT_SESSIONS: 'workout_sessions',
  BODY_STATS: 'body_stats',
}

function get(key) {
  try {
    const val = localStorage.getItem(key)
    return val ? JSON.parse(val) : null
  } catch {
    return null
  }
}

function set(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

// Program start date
export function getStartDate() {
  return get(KEYS.START_DATE)
}

export function setStartDate(dateStr) {
  set(KEYS.START_DATE, dateStr)
}

// Bodyweight
export function getBodyweight() {
  return get(KEYS.BODYWEIGHT)
}

export function setBodyweight(lbs) {
  set(KEYS.BODYWEIGHT, lbs)
}

// Daily logs
export function getDailyLogs() {
  return get(KEYS.DAILY_LOGS) || {}
}

export function getDayLog(dateStr) {
  const logs = getDailyLogs()
  return logs[dateStr] || {
    lifted: false,
    active_done: false,
    ate_clean: false,
    drank_water: false,
    code_session: false,
  }
}

export function updateDayLog(dateStr, updates) {
  const logs = getDailyLogs()
  logs[dateStr] = { ...getDayLog(dateStr), ...updates }
  set(KEYS.DAILY_LOGS, logs)
  return logs[dateStr]
}

// Workout sessions
export function getWorkoutSessions() {
  return get(KEYS.WORKOUT_SESSIONS) || []
}

export function addWorkoutSession(session) {
  const sessions = getWorkoutSessions()
  const newSession = {
    id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(),
    ...session,
  }
  sessions.push(newSession)
  set(KEYS.WORKOUT_SESSIONS, sessions)
  return newSession
}

export function deleteWorkoutSession(id) {
  const sessions = getWorkoutSessions().filter(s => s.id !== id)
  set(KEYS.WORKOUT_SESSIONS, sessions)
}

// Body stats
export function getBodyStats() {
  return get(KEYS.BODY_STATS) || []
}

export function addBodyStat(stat) {
  const stats = getBodyStats()
  const existing = stats.findIndex(s => s.date === stat.date)
  if (existing >= 0) {
    stats[existing] = stat
  } else {
    stats.push(stat)
  }
  stats.sort((a, b) => a.date.localeCompare(b.date))
  set(KEYS.BODY_STATS, stats)
}

// Reset everything
export function resetAll() {
  Object.values(KEYS).forEach(key => localStorage.removeItem(key))
}

// Utility: calculate day number from start date
export function getDayNumber() {
  const startDate = getStartDate()
  if (!startDate) return null
  const start = new Date(startDate)
  const today = new Date()
  start.setHours(0, 0, 0, 0)
  today.setHours(0, 0, 0, 0)
  const diff = Math.floor((today - start) / (1000 * 60 * 60 * 24)) + 1
  return diff > 0 ? Math.min(diff, 75) : null
}

// Utility: count fully completed days
export function getCompletedDaysCount() {
  const logs = getDailyLogs()
  return Object.values(logs).filter(
    log => log.lifted && log.ate_clean && log.drank_water && log.code_session
  ).length
}

// Utility: current streak
export function getCurrentStreak() {
  const logs = getDailyLogs()
  let streak = 0
  const today = new Date()
  for (let i = 0; i < 75; i++) {
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    const key = d.toISOString().split('T')[0]
    const log = logs[key]
    const complete = log && log.lifted && log.ate_clean && log.drank_water && log.code_session
    if (complete) {
      streak++
    } else if (i > 0) {
      break
    }
  }
  return streak
}
