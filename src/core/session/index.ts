import type { GameConfig, Player, Session, DrawResult } from '@/types'
import { validateConfig } from '@/config/validate'
import { createDefaultConfig } from '@/config/defaults'
import { createPool, proposeDraw, type RandomSource } from '@/core/random'
import { scoreDraw } from '@/core/scoring'

export interface Draft {
  name: string
  players: Player[]
  config: GameConfig
}
export function createSession(
  name = '',
  config = createDefaultConfig(),
): Draft {
  return { name, players: [], config: structuredClone(config) }
}
export function addPlayer(
  d: Draft,
  nickname: string,
  id: string = crypto.randomUUID(),
) {
  if (
    'status' in d ||
    !nickname.trim() ||
    !id.trim() ||
    d.players.some((p) => p.id === id)
  )
    throw Error('Invalid player')
  return { ...d, players: [...d.players, { nickname: nickname.trim(), id }] }
}
export function freeze<T>(value: T): T {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    for (const child of Object.values(value)) freeze(child)
    Object.freeze(value)
  }
  return value
}
export function startSession(
  d: Draft,
  id: string = crypto.randomUUID(),
): Session {
  if (!d.players.length) throw Error('Invalid roster')
  return openLobby(d, id)
}
export function openLobby(d: Draft, id: string = crypto.randomUUID()): Session {
  const { name, players, config } = structuredClone(d)
  if (
    'status' in d ||
    !id.trim() ||
    new Set(players.map((p) => p.id)).size !== players.length ||
    players.some((p) => !p.nickname.trim() || !p.id.trim())
  )
    throw Error('Invalid roster')
  const errors = validateConfig(config)
  if (errors.length) throw Error(errors.join(', '))
  return freeze<Session>({
    id,
    name,
    players,
    config,
    status: 'active',
    results: [],
    currentPlayerId: players[0]?.id ?? '',
    pendingId: null,
    pool: createPool(config),
  })
}
export function playerStats(s: Session, playerId = s.currentPlayerId) {
  if (!s.players.some((p) => p.id === playerId)) throw Error('Unknown player')
  const history = s.results.filter((d) => d.playerId === playerId)
  return {
    playerId,
    completed: history.length,
    remaining: s.config.settings.rounds - history.length,
    total: history.reduce((sum, d) => sum + d.score, 0),
    hasYakuman: history.some((d) => d.category === 'yakuman'),
  }
}
function ready(s: Session) {
  if (s.status !== 'active' || s.pendingId !== null)
    throw Error('Session ended or reveal pending')
}
export function nextDrawId(s: Session) {
  return JSON.stringify([s.id, s.currentPlayerId, s.results.length + 1])
}
export function pendingResult(s: Session) {
  return s.results.find((d) => d.id === s.pendingId)
}
export function draw(
  s: Session,
  requestId: string,
  random: RandomSource = Math.random,
): Session {
  ready(s)
  if (requestId !== nextDrawId(s)) throw Error('Stale draw request')
  const p = playerStats(s)
  const { draw: proposal, pool } = proposeDraw(s.config, s.pool, p, random)
  const result: DrawResult = {
    ...proposal,
    id: requestId,
    ...scoreDraw(s.config, proposal.yakuId, proposal.states),
  }
  if (!Number.isFinite(p.total + result.score)) throw Error('Total overflow')
  const results = [...s.results, result]
  const complete =
    results.length === s.players.length * s.config.settings.rounds
  return freeze<Session>({
    ...s,
    results,
    pool,
    pendingId: result.id,
    status: complete ? 'completed' : 'active',
  })
}
export function acknowledge(s: Session, id: string) {
  if (!id || s.pendingId !== id) throw Error('Stale reveal')
  const next =
    s.status === 'active' && !playerStats(s).remaining
      ? s.players.find((p) => playerStats(s, p.id).remaining > 0)?.id
      : undefined
  return freeze({
    ...s,
    currentPlayerId: next ?? s.currentPlayerId,
    pendingId: null,
  })
}
export function endEarly(s: Session): Session {
  ready(s)
  return freeze<Session>({ ...s, status: 'endedEarly' })
}

export function joinSession(
  s: Session,
  nickname: string,
  id: string = crypto.randomUUID(),
): Session {
  if (s.pendingId !== null || s.status === 'endedEarly')
    throw Error('Cannot join')
  const { players } = addPlayer(
    { name: s.name, players: s.players, config: s.config },
    nickname,
    id,
  )
  return freeze<Session>({
    ...s,
    players,
    currentPlayerId:
      s.status === 'active' && s.players.length ? s.currentPlayerId : id,
    status: 'active',
  })
}
