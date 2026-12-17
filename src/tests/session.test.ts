import { it, expect } from 'vitest'
import { createDefaultConfig } from '@/config/defaults'
import {
  joinSession,
  createSession,
  addPlayer,
  startSession,
  playerStats,
  draw,
  acknowledge,
  endEarly,
  nextDrawId,
  pendingResult,
} from '@/core/session'
import { scoreDraw, ranking } from '@/core/scoring'
import { seededRandom } from '@/core/random'
import { createGameStore, finishedSessions } from '@/stores/game'
import type { Session } from '@/types'
function memory() {
  return {
    raw: null as string | null,
    blocked: false,
    getItem() {
      return this.raw
    },
    setItem(_key: string, value: string) {
      if (this.blocked) throw Error('Quota')
      this.raw = value
    },
  }
}
function setup(size = 2, n = 3) {
  let d = createSession('Cheki')
  d.config.settings.rounds = n
  for (let i = 0; i < size; i++) d = addPlayer(d, 'Player ' + i, 'p' + i)
  return d
}
it('locks the roster, rounds and independent configuration snapshots', () => {
  const c = createDefaultConfig()
  const d = createSession('A', c)
  const draft = addPlayer(d, 'Akira')
  const a = startSession(draft),
    b = startSession(draft)
  expect(a.id).not.toBe(b.id)
  expect(a.pool).not.toBe(b.pool)
  expect(a.config).not.toBe(b.config)
  expect(() => startSession(d)).toThrow()
  expect(() => addPlayer(draft, 'B', draft.players[0]!.id)).toThrow()
  expect(() => addPlayer(a, 'B')).toThrow()
  expect(() => {
    a.players[0]!.nickname = 'modified'
  }).toThrow()
  expect(() => {
    a.config.settings.rounds = 1
  }).toThrow()
  expect(a.config.settings.rounds).toBe(5)
  c.settings.rounds = 3
  draft.config.settings.rounds = 9
  draft.config.yaku[0]!.points = 101
  const next = draw(a, nextDrawId(a), () => 0)
  expect(next.results[0]!.score).toBe(100)
  expect(playerStats(next).remaining).toBe(4)
  expect(playerStats(b).completed).toBe(0)
  expect(next.config).toBe(a.config)
})
it('runs 14 consecutive players across two refills with exact totals and history', () => {
  const storage = memory(),
    rng = seededRandom(3)
  const store = createGameStore(storage, rng)
  store.getState().start(setup(14, 4))
  const current = () => store.getState().current!
  for (let j = 0; j < 14; j++) {
    for (let round = 1; round <= 4; round++) {
      const id = 'p' + j
      const before = current()
      expect(before.currentPlayerId).toBe(id)
      const token = nextDrawId(before)
      store.getState().draw(token)
      const after = current()
      const result = pendingResult(after)!
      expect(result.round).toBe(round)
      expect(result.playerId).toBe(id)
      for (const p of before.players)
        if (p.id !== id)
          expect(playerStats(after, p.id)).toEqual(playerStats(before, p.id))
      expect(() => store.getState().draw(token)).toThrow()
      expect(() => store.getState().acknowledge('stale')).toThrow()
      store.getState().acknowledge(token)
      expect(() => store.getState().draw(token)).toThrow()
    }
  }
  const s = current()
  expect(s.status).toBe('completed')
  expect(new Set(s.results.map((x) => x.id)).size).toBe(56)
  const wins = s.results.filter((r) => r.category === 'yakuman')
  expect(wins).toHaveLength(14)
  for (let i = 0; i < wins.length; i += 6) {
    const cycle = wins.slice(i, i + 6)
    expect(new Set(cycle.map((d) => d.yakuId)).size).toBe(cycle.length)
  }
  expect(s.pool.cycle).toBe(3)
  const board = ranking(s)
  for (const [i, row] of board.entries()) {
    expect(row.rank).toBe(board.findIndex((v) => v.total === row.total) + 1)
    if (i) expect(row.total).toBeLessThanOrEqual(board[i - 1]!.total)
    expect(row.drawCount).toBe(4)
    expect(row.history).toEqual(
      s.results.filter((d) => d.playerId === row.playerId),
    )
    expect(row.categories.yakuman).toBe(1)
    expect(row.yakuman).toBe(
      row.history.find((d) => d.category === 'yakuman')!.yakuId,
    )
    expect(row.highest).toBe(Math.max(...row.history.map((d) => d.score)))
    expect(row.total).toBe(row.history.reduce((sum, d) => sum + d.score, 0))
    expect(playerStats(s, row.playerId).total).toBe(row.total)
    for (const state of s.config.states)
      expect(row.stateCounts[state.id]).toBe(
        row.history.filter((d) => d.states.includes(state.id)).length,
      )
  }
  expect(createGameStore(storage).getState().current).toEqual(s)
  store.getState().start(setup())
  expect(store.getState().history[0]).toEqual(s)
  expect(current().pool.remaining).toHaveLength(6)
  expect(current().results).toHaveLength(0)
  expect(createGameStore(storage).getState().history).toEqual([s])
})
it('restores pending even on the final round and never rerolls it', () => {
  const storage = memory()
  let store = createGameStore(storage, () => 0)
  store.getState().start(setup(1, 2))
  const first = store.getState().current!
  expect(() => store.getState().start(setup())).toThrow()
  for (let i = 0; i < 2; i++) {
    const before = store.getState().current!
    const token = nextDrawId(before)
    store.getState().draw(token)
    const saved = store.getState().current!
    expect(saved.status).toBe(i ? 'completed' : 'active')
    const restored = createGameStore(storage, () => {
      throw Error('Randomness consumed')
    })
    expect(restored.getState().current).toEqual(saved)
    expect(pendingResult(restored.getState().current!)).toEqual(
      saved.results[i],
    )
    expect(() => restored.getState().draw(token)).toThrow(/pending/)
    expect(() => restored.getState().start(setup())).toThrow()
    restored.getState().acknowledge(token)
    store = createGameStore(storage, () => 0)
    expect(store.getState().current!.pendingId).toBeNull()
    expect(store.getState().current!.id).toBe(first.id)
  }
})
it('keeps memory and disk unchanged on storage, generation and stale writer failures', () => {
  const storage = memory(),
    store = createGameStore(storage, () => 0)
  store.getState().start(setup(1, 1))
  const before = store.getState().current!,
    raw = storage.raw,
    id = nextDrawId(before)
  const stale = createGameStore(storage)
  storage.blocked = true
  expect(() => store.getState().draw(id)).toThrow('Quota')
  storage.blocked = false
  expect(() =>
    createGameStore(storage, () => NaN)
      .getState()
      .draw(id),
  ).toThrow()
  expect(store.getState().current).toBe(before)
  expect(storage.raw).toBe(raw)
  store.getState().draw(id)
  const committed = storage.raw
  expect(() => stale.getState().draw(id)).toThrow(/reload/)
  expect(storage.raw).toBe(committed)
})
it('rejects corrupted totals, duplicate records and mismatched pool on load', () => {
  const storage = memory(),
    store = createGameStore(storage)
  store.getState().start(setup(1, 1))
  store.getState().draw(nextDrawId(store.getState().current!))
  const raw = storage.raw!
  for (const change of [
    (s: Session) => s.results[0]!.score++,
    (s: Session) => s.results.push(s.results[0]!),
    (s: Session) => s.pool.cycle++,
  ]) {
    const save = JSON.parse(raw)
    change(save.current)
    storage.raw = JSON.stringify(save)
    expect(() => createGameStore(storage)).toThrow()
  }
})
it('ends early without granting extra wins', () => {
  const storage = memory(),
    store = createGameStore(storage, () => 0)
  store.getState().start(setup())
  const id = nextDrawId(store.getState().current!)
  store.getState().draw(id)
  store.getState().acknowledge(id)
  store.getState().endEarly()
  const s = createGameStore(storage).getState().current!
  expect(s.status).toBe('endedEarly')
  expect(finishedSessions(store.getState())).toEqual([s])
  expect(s.results.length).toBe(1)
  expect(playerStats(s).hasYakuman).toBe(false)
  expect(() => draw(s, nextDrawId(s))).toThrow()
  expect(() => endEarly(s)).toThrow()
})
it('ranks ties 1,1,3 and counts only target plus attached states', () => {
  let s = startSession(setup(3, 1))
  for (const p of s.players.slice(0, 2)) {
    expect(s.currentPlayerId).toBe(p.id)
    const id = nextDrawId(s)
    s = acknowledge(
      draw(s, id, () => 0),
      id,
    )
  }
  expect(ranking(s).map((r) => r.rank)).toEqual([1, 1, 3])
  const c = createDefaultConfig()
  expect(scoreDraw(c, 'shousangen', ['riichi', 'ippatsu'])).toEqual({
    score: 1325,
    rarity: 'A',
  })
  for (const [id, rarity] of [
    ['yakuhai', 'C'],
    ['toitoi', 'B'],
    ['honitsu', 'A'],
    ['kokushi', 'SSR'],
    ['chuuren', 'UR'],
  ] as const)
    expect(scoreDraw(c, id, []).rarity).toBe(rarity)
  c.thresholds.B = 105
  c.states[0]!.points = 6
  expect(scoreDraw(c, 'yakuhai', ['riichi'])).toEqual({
    score: 106,
    rarity: 'B',
  })
  expect(() => scoreDraw(c, 'yakuhai', ['riichi', 'riichi'])).toThrow()
})

it('appends a player without resetting the session and persists another turn after completion', () => {
  const storage = memory()
  const game = createGameStore(storage, seededRandom(22))
  game.getState().start(setup(1, 1))
  const current = () => game.getState().current!
  const join = game.getState().join
  expect(() => join(' ')).toThrow()
  expect(() => joinSession(current(), 'B', 'p0')).toThrow()
  expect(() => joinSession(endEarly(current()), 'B')).toThrow()
  expect(joinSession(current(), 'B').players).toHaveLength(2)
  game.getState().draw(nextDrawId(current()))
  expect(() => join('B')).toThrow()
  game.getState().acknowledge(current().pendingId!)
  const before = current()
  expect(before.status).toBe('completed')
  storage.blocked = true
  expect(() => join('B')).toThrow()
  expect(current()).toBe(before)
  storage.blocked = false
  join(' B ')
  expect(current().pool).toBe(before.pool)
  expect(current().results).toBe(before.results)
  expect(current().config).toBe(before.config)
  expect(playerStats(current())).toMatchObject({
    remaining: 1,
    total: 0,
    hasYakuman: false,
  })
  expect(current().status).toBe('active')
  expect(createGameStore(storage).getState().current).toEqual(current())
  game.getState().draw(nextDrawId(current()))
  expect(current().status).toBe('completed')
  expect(createGameStore(storage).getState().current).toEqual(current())
})

it('commits direct draws exactly once and keeps the previous reveal on save failure', () => {
  const storage = memory()
  const game = createGameStore(storage, seededRandom(31))
  const actions = game.getState()
  actions.start(setup(2, 2))
  actions.draw(nextDrawId(game.getState().current!))
  const first = game.getState().current!
  expect(first.currentPlayerId).toBe('p0')
  expect(first.results).toHaveLength(1)
  expect(() => actions.draw(nextDrawId(first))).toThrow()
  storage.blocked = true
  expect(() => actions.nextRound(first.pendingId!)).toThrow()
  expect(game.getState().current).toBe(first)
  storage.blocked = false
  actions.nextRound(first.pendingId!)
  const second = game.getState().current!
  expect(second.results).toHaveLength(2)
  expect(() => actions.nextRound(first.pendingId!)).toThrow()
  expect(() => actions.nextRound(second.pendingId!)).toThrow()
  expect(createGameStore(storage).getState().current).toEqual(second)
})

it('switches lobbies and restores pending draws until explicit finish or confirmed erase', () => {
  const storage = memory()
  const game = createGameStore(storage, seededRandom(6))
  const state = game.getState
  state().createLobby(createSession('empty'))
  const empty = state().current!
  expect(createGameStore(storage).getState().current).toEqual(empty)
  expect(() => state().draw(nextDrawId(empty))).toThrow()
  state().createLobby(setup(1, 1))
  state().draw(nextDrawId(state().current!))
  const pending = state().current!
  expect(() => state().finish()).toThrow()
  state().resume(empty.id)
  state().join('A')
  expect(state().current!.players).toHaveLength(1)
  const restored = createGameStore(storage).getState
  expect(restored().paused).toEqual([pending])
  restored().resume(pending.id)
  expect(restored().current).toEqual(pending)
  restored().finish(pending.pendingId!)
  expect(restored().history[0]!.status).toBe('completed')
  expect(() => restored().resume(pending.id)).toThrow()
  restored().resume(empty.id)
  restored().finish()
  expect(restored().history[0]!.status).toBe('endedEarly')
  restored().createLobby(createSession())
  restored().createLobby(setup())
  const before = restored()
  storage.blocked = true
  expect(() => restored().clearSessions()).toThrow()
  expect(restored()).toBe(before)
  storage.blocked = false
  expect(() => state().clearSessions()).toThrow()
  restored().clearSessions()
  expect(createGameStore(storage).getState()).toMatchObject({
    current: null,
    paused: [],
    history: [],
  })
})
it('accepts original saves and rejects duplicate paused session IDs', () => {
  const storage = memory()
  const session = startSession(setup())
  storage.raw = JSON.stringify({ version: 1, current: session, history: [] })
  expect(createGameStore(storage).getState().paused).toEqual([])
  storage.raw = JSON.stringify({
    version: 1,
    current: session,
    paused: [session],
    history: [],
  })
  expect(() => createGameStore(storage)).toThrow()
})

it('keeps unrevealed points and yaku off the public leaderboard', () => {
  const s = startSession(setup(1, 1))
  const pending = draw(s, nextDrawId(s), seededRandom(33))
  expect(ranking(pending, true)[0]).toMatchObject({
    total: 0,
    drawCount: 0,
    history: [],
  })
  expect(ranking(acknowledge(pending, pending.pendingId!), true)).toEqual(
    ranking(pending),
  )
})

it('queues newcomers without interrupting the current player', () => {
  const start = startSession(setup(2, 2))
  const first = draw(start, nextDrawId(start), seededRandom(33))
  const queued = joinSession(
    acknowledge(first, first.pendingId!),
    'third',
    'p2',
  )
  expect(queued.currentPlayerId).toBe('p0')
  expect(() => draw(queued, JSON.stringify([queued.id, 'p2', 2]))).toThrow(
    'Stale',
  )
  const last = draw(queued, nextDrawId(queued), seededRandom(34))
  expect(acknowledge(last, last.pendingId!).currentPlayerId).toBe('p1')
})
