import { createStore } from 'zustand/vanilla'
import { useStore } from 'zustand'
import type { Session } from '@/types'
import {
  openLobby,
  joinSession,
  startSession,
  nextDrawId,
  draw,
  acknowledge,
  endEarly,
  freeze,
  type Draft,
} from '@/core/session'
import { openSave, type Archive, type StoragePort } from '@/services/save'
import type { RandomSource } from '@/core/random'
interface GameStore extends Archive {
  createLobby: (draft: Draft) => void
  resume: (id: string) => void
  finish: (resultId?: string) => void
  clearSessions: () => void
  start: (draft: Draft) => void
  join: (nickname: string) => void
  nextRound: (resultId: string) => void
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
    function commit(
      current: Session | null,
      history = get().history,
      paused = get().paused,
    ) {
      const archive = freeze({ current, history, paused })
      save.write(archive)
      set(archive)
    }
    function activate(next: Session) {
      const { current, paused, history } = get()
      if (current?.id === next.id) return
      const rest = paused.filter((s) => s.id !== next.id)
      if (current?.status === 'endedEarly')
        commit(next, [current, ...history], rest)
      else commit(next, history, current ? [current, ...rest] : rest)
    }
    function active() {
      const s = get().current
      if (!s) throw Error('No session')
      return s
    }
    return {
      ...save.read(),

      createLobby(draft) {
        activate(openLobby(draft))
      },
      resume(id) {
        const { current, paused } = get()
        const target =
          current?.id === id ? current : paused.find((s) => s.id === id)
        if (!target || target.status === 'endedEarly')
          throw Error('Unknown session')
        activate(target)
      },
      finish(resultId) {
        const session =
          resultId === undefined ? active() : acknowledge(active(), resultId)
        if (session.pendingId) throw Error('Reveal pending')
        const ended = session.status === 'active' ? endEarly(session) : session
        commit(null, [ended, ...get().history])
      },
      clearSessions() {
        commit(null, [], [])
      },
      start(draft) {
        const { current, history } = get()
        if (current && (current.status === 'active' || current.pendingId))
          throw Error('Finish current session first')
        commit(startSession(draft), current ? [current, ...history] : history)
      },
      join: (name) => commit(joinSession(active(), name)),
      nextRound(id) {
        const previous = active()
        const next = acknowledge(previous, id)
        if (next.currentPlayerId !== previous.currentPlayerId)
          throw Error('Player finished')
        commit(draw(next, nextDrawId(next), random))
      },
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
