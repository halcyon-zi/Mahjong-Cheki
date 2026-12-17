const key = 'mahjong-cheki.quickMode'

export function readQuickMode() {
  try {
    return localStorage.getItem(key) === 'true'
  } catch {
    return false
  }
}

export function saveQuickMode(enabled: boolean) {
  try {
    localStorage.setItem(key, String(enabled))
  } catch {
    // Keep the current round playable when browser storage is unavailable.
  }
}
