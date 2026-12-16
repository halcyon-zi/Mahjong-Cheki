import type { Session } from '@/types'
import { restoreSession } from '@/core/session/restore'
import { freeze } from '@/core/session'
export type StoragePort = Pick<Storage, 'getItem' | 'setItem'>
export interface Archive {
  current: Session | null
  history: Session[]
}
const key = 'mahjong-cheki.sessions.v1'
// One replace per transaction. Refuse stale writers or unrecognized saves.
export function openSave(storage: StoragePort) {
  let previous = storage.getItem(key)
  function read(): Archive {
    if (previous === null) return freeze({ current: null, history: [] })
    const parsed = JSON.parse(previous)
    if (parsed.version !== 1 || !Array.isArray(parsed.history))
      throw Error('Unsupported save')
    const current =
      parsed.current === null ? null : restoreSession(parsed.current)
    const history: Session[] = parsed.history.map(restoreSession)
    const ids = history.map((s) => s.id)
    if (current) ids.push(current.id)
    if (
      new Set(ids).size !== ids.length ||
      history.some((s) => s.status === 'active' || s.pendingId !== null)
    )
      throw Error('Invalid history')
    return freeze({ current, history })
  }
  function write(data: Archive) {
    const next = JSON.stringify({ version: 1, ...data })
    if (storage.getItem(key) !== previous)
      throw Error('Save changed; reload before continuing')
    storage.setItem(key, next)
    previous = next
  }
  return { read, write }
}
