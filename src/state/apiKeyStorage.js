const OPENAI_KEY = 'issue-brief.openai-api-key'
const GEMINI_KEY = 'issue-brief.gemini-api-key'

export const emptyApiKeys = { openai: '', gemini: '' }

export function hasNonAscii(value) {
  return /[^\x00-\x7F]/.test(value)
}

export function loadSessionApiKeys() {
  if (typeof window === 'undefined') return emptyApiKeys
  return {
    openai: window.sessionStorage.getItem(OPENAI_KEY) || '',
    gemini: window.sessionStorage.getItem(GEMINI_KEY) || '',
  }
}

export function saveSessionApiKeys(apiKeys) {
  window.sessionStorage.setItem(OPENAI_KEY, apiKeys.openai)
  window.sessionStorage.setItem(GEMINI_KEY, apiKeys.gemini)
}

export function clearSessionApiKeys() {
  window.sessionStorage.removeItem(OPENAI_KEY)
  window.sessionStorage.removeItem(GEMINI_KEY)
}
