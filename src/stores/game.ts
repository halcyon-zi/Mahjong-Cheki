import { createStore } from 'zustand/vanilla'
import { useStore } from 'zustand'
import type { Session } from '@/types'
import {
  startSession,
  selectPlayer,
  draw,
  acknowledge,
  endEarly,
  freeze,
  type Draft,
} from '@/core/session'
import { openSave, type Archive, type StoragePort } from '@/services/save'
import type { RandomSource } from '@/core/random'
interface GameStore extends Archive {
  start: (draft: Draft) => void
  select: (id: string) => void
  draw: (requestId: string) => void
  acknowledge: (resultId: string) => void
  endEarly: () => void
}
export function finishedSessions({
  current,
  history,
}: Archive): readonly Session[] {
  return current && current.status !== 'active'
    ? [current, ...history]
    : history
}
export function createGameStore(
  storage: StoragePort,
  random: RandomSource = Math.random,
) {
  const save = openSave(storage)
  return createStore<GameStore>()((set, get) => {
    function commit(current: Session, history = get().history) {
      const archive = freeze({ current, history })
      save.write(archive)
      set(archive)
    }
    function active() {
      const s = get().current
      if (!s) throw Error('No session')
      return s
    }
    return {
      ...save.read(),
      start(draft) {
        const { current, history } = get()
        if (current && (current.status === 'active' || current.pendingId))
          throw Error('Finish current session first')
        commit(startSession(draft), current ? [current, ...history] : history)
      },
      select: (id) => commit(selectPlayer(active(), id)),
      draw: (id) => commit(draw(active(), id, random)),
      acknowledge: (id) => commit(acknowledge(active(), id)),
      endEarly: () => commit(endEarly(active())),
    }
  })
}
// Lazy access keeps unavailable storage from breaking the initialization page.
let browserStore: ReturnType<typeof createGameStore> | undefined
export function useGame<T>(selector: (s: GameStore) => T) {
  browserStore ??= createGameStore(window.localStorage)
  return useStore(browserStore, selector)
}
