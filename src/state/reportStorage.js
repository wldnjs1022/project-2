const STORAGE_KEY = 'issue-brief.saved-reports'

function readReports() {
  if (typeof window === 'undefined') return []
  try { return JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]') } catch { return [] }
}

export function saveReport(report) {
  const id = crypto.randomUUID()
  const saved = { id, savedAt: new Date().toISOString(), ...report }
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify([saved, ...readReports()]))
  return id
}

export function getSavedReport(id) {
  return readReports().find((report) => report.id === id) || null
}
