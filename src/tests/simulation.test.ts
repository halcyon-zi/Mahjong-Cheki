import { it, expect } from 'vitest'
import { createDefaultConfig } from '@/config/defaults'
import { validateConfig } from '@/config/validate'
import { createPool, proposeDraw, seededRandom } from '@/core/random'
import { validateHand } from '@/core/mahjong'
const scenarios = [
  [1, 1],
  [5, 3],
  [6, 4],
  [8, 2],
  [14, 3],
] as const
const count = (table: Record<string, number>, key: string | number) =>
  (table[key] = (table[key] ?? 0) + 1)
const rates = (table: Record<string, number>, n: number) =>
  Object.fromEntries(
    Object.entries(table).map(([k, v]) => [
      k,
      ((100 * v) / n).toFixed(3) + '%',
    ]),
  )
export function simulate(repeats = 2000, seed = 20261216) {
  const random = seededRandom(seed)
  const yaku: Record<string, number> = {},
    pools: Record<string, number> = {},
    states: Record<string, number> = {},
    rounds: Record<string, number> = {}
  let draws = 0,
    invalid = 0,
    players = 0,
    forced = 0,
    refills = 0
  const breakdown = []
  for (const [size, n] of scenarios) {
    const c = createDefaultConfig()
    c.settings.rounds = n
    if (size === 8) c.pools = { normal: 1, advanced: 3, yakuman: 0 }
    if (size === 14) {
      c.pools = { normal: 10, advanced: 10, yakuman: 80 }
      c.events.haitei = 20
      c.declarations.none = 0
      c.yaku[0]!.weight = 0
    }
    expect(validateConfig(c)).toEqual([])
    let guarantees = 0
    for (let run = 0; run < repeats; run++) {
      let pool = createPool(c)
      const seen = new Set<string>()
      const roster = Array.from({ length: size }, (_, i) => ({
        playerId: String(i),
        completed: 0,
        hasYakuman: false,
      }))
      const wins = roster.map(() => 0)
      const active = roster.map((_, i) => i)
      for (let turn = 0; turn < size * n; turn++) {
        const i =
          run % 3 === 0
            ? turn % size
            : run % 3 === 1
              ? Math.floor(turn / n)
              : active[Math.floor(random() * active.length)]!
        const p = roster[i]!
        const next = proposeDraw(c, pool, p, random)
        const d = next.draw
        draws++
        count(yaku, d.yakuId)
        count(pools, d.category)
        for (const s of d.states) count(states, s)
        if (!validateHand(d.hand, d.context, d.states, d.yakuId).valid)
          invalid++
        const win = d.category === 'yakuman'
        const rule = c.yaku.find((y) => y.id === d.yakuId)!
        if (
          !rule.weight ||
          rule.category !== d.category ||
          d.round !== p.completed + 1 ||
          d.playerId !== p.playerId ||
          d.guaranteed !== (wins[i] === 0 && d.round === n) ||
          (!d.guaranteed && !c.pools[d.category])
        )
          throw Error('Eligibility or weight violation')
        if (d.guaranteed) {
          guarantees++
          forced++
          if (!win) throw Error('Missed guarantee')
        }
        if (win) {
          wins[i]!++
          if (seen.has(d.yakuId) || wins[i] !== 1)
            throw Error('Duplicate yakuman')
          seen.add(d.yakuId)
          count(rounds, d.round)
          if (seen.size === 6) {
            seen.clear()
            refills++
          }
        }
        pool = next.pool
        if (
          pool.remaining.length !== 6 - seen.size ||
          pool.remaining.some((id) => seen.has(id))
        )
          throw Error('Pool drift')
        roster[i] = next.progress
        if (d.round === n) active.splice(active.indexOf(i), 1)
      }
      if (
        wins.some((x) => x !== 1) ||
        roster.some((p) => p.completed !== n || !p.hasYakuman) ||
        pool.cycle !== 1 + Math.floor(size / 6)
      )
        throw Error('Incomplete session')
      players += size
    }
    breakdown.push({ size, n, guarantees, rate: guarantees / (repeats * size) })
  }
  return {
    seed,
    sessions: scenarios.length * repeats,
    players,
    draws,
    invalid,
    refills,
    forced,
    forcedRate: forced / players,
    yaku,
    pools,
    poolRates: rates(pools, draws),
    rounds,
    states,
    stateRates: rates(states, draws),
    breakdown,
  }
}
it('simulates 10000 complete sessions', () => {
  const stats = simulate()
  console.log(JSON.stringify(stats))
  expect(stats.invalid).toBe(0)
  expect(stats.pools.yakuman).toBe(stats.players)
  expect(Object.keys(stats.yaku)).toHaveLength(16)
  expect(Object.keys(stats.states)).toHaveLength(6)
}, 180000)
