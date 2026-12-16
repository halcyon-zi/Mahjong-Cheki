import type { Session } from '@/types'
import { advancePool } from '@/core/random'
import { validateHand } from '@/core/mahjong'
import { legalOptions } from '@/core/mahjong/options'
import { scoreDraw } from '@/core/scoring'
import { freeze, openLobby, playerStats } from './index'

// Rebuild pool and eligibility from committed draws. Never call a random source.
export function restoreSession(value: unknown): Session {
  const s = value as Session
  const { name, config, players } = s
  if (
    typeof s.id !== 'string' ||
    typeof name !== 'string' ||
    !Array.isArray(s.results) ||
    !Array.isArray(players)
  )
    throw Error('Invalid save')
  const initial = openLobby({ name, config, players }, s.id)
  const replay: Session = { ...initial, results: [] }
  for (const d of s.results) {
    const p = playerStats(replay, d.playerId)
    const y = config.yaku.find((y) => y.id === d.yakuId)
    const guaranteed = !p.hasYakuman && p.remaining === 1
    const id = JSON.stringify([s.id, p.playerId, replay.results.length + 1])
    if (
      !y ||
      !y.weight ||
      d.category !== y.category ||
      d.id !== id ||
      !p.remaining ||
      d.round !== p.completed + 1 ||
      guaranteed !== d.guaranteed ||
      (!guaranteed && !config.pools[y.category]) ||
      (guaranteed && y.category !== 'yakuman')
    )
      throw Error('Invalid saved draw')
    if (y.category === 'yakuman') {
      if (p.hasYakuman) throw Error('Duplicate yakuman')
      replay.pool = advancePool(config, replay.pool, y.id)
    }
    const { score, rarity } = scoreDraw(config, y.id, d.states)
    if (
      score !== d.score ||
      rarity !== d.rarity ||
      !Number.isFinite(p.total + score) ||
      !legalOptions(config, y.id).some(
        (o) =>
          o.method === d.context.method &&
          o.states.length === d.states.length &&
          o.states.every((t) => d.states.includes(t)),
      ) ||
      !validateHand(d.hand, d.context, d.states, y.id).valid
    )
      throw Error('Invalid saved result')
    replay.results.push(d)
  }
  const last = s.results.at(-1)
  const complete =
    players.length > 0 &&
    s.results.length === players.length * config.settings.rounds
  if (
    !['active', 'completed', 'endedEarly'].includes(s.status) ||
    complete !== (s.status === 'completed') ||
    typeof s.currentPlayerId !== 'string' ||
    (players.length
      ? !players.some((p) => p.id === s.currentPlayerId)
      : s.currentPlayerId !== '') ||
    JSON.stringify(replay.pool) !== JSON.stringify(s.pool)
  )
    throw Error('Invalid session state')
  if (
    s.pendingId !== null &&
    (!last ||
      s.pendingId !== last.id ||
      s.currentPlayerId !== last.playerId ||
      s.status === 'endedEarly')
  )
    throw Error('Invalid pending draw')
  return freeze(s)
}
