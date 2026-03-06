const STORAGE_KEY = 'svenska-tracker-all'

export function loadTrackerState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { data: {}, words: {}, notes: {} }
    const parsed = JSON.parse(raw)
    return {
      data: parsed.data || {},
      words: parsed.words || {},
      notes: parsed.notes || {}
    }
  } catch {
    return { data: {}, words: {}, notes: {} }
  }
}

export function saveTrackerState(nextState) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      ...nextState,
      lastSaved: new Date().toISOString()
    })
  )
  return true
}

export function clearTrackerState() {
  localStorage.removeItem(STORAGE_KEY)
}
