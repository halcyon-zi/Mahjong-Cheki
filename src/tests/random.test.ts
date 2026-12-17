import { it, expect } from 'vitest'
import { weighted, seededRandom, createPool, proposeDraw } from '@/core/random'
import { createDefaultConfig } from '@/config/defaults'
const c = createDefaultConfig(),
  p = { playerId: 'A', completed: 0, hasYakuman: false }
it('renormalizes, excludes zeros and handles interval boundaries', () => {
  const choices = [0, 1, 99, 3].map((weight) => ({ weight }))
  for (const [u, w] of [
    [0, 1],
    [0.249, 1],
    [0.25, 3],
    [0.999, 3],
  ] as const)
    expect(
      weighted(
        choices,
        () => u,
        (x) => x.weight < 10,
      ).weight,
    ).toBe(w)
  expect(() => weighted([], Math.random)).toThrow()
  expect(() => weighted(choices, () => 1)).toThrow()
})
it('gives each remaining yakuman an equal interval through refill by default', () => {
  const last = { ...p, completed: c.settings.rounds - 1 }
  let pool = createPool(c)
  expect(pool.remaining).toHaveLength(6)
  for (let size = 6; size > 0; size--) {
    expect(pool.remaining).toHaveLength(size)
    for (const [index, id] of pool.remaining.entries()) {
      for (const offset of [0, 0.999]) {
        const rng = seededRandom(42)
        let first = true
        const result = proposeDraw(c, pool, last, () => {
          if (!first) return rng()
          first = false
          return (index + offset) / size
        })
        expect(result.draw.yakuId).toBe(id)
      }
    }
    pool = proposeDraw(c, pool, last, () => 0).pool
  }
  expect(pool).toEqual(createPool(c, 2))
})
it('replays seeds and stops after N draws', () => {
  const run = () => proposeDraw(c, createPool(c), p, seededRandom(42))
  expect(run()).toEqual(run())
  const last = { ...p, completed: c.settings.rounds - 1 }
  const { progress } = proposeDraw(c, createPool(c), last, seededRandom(42))
  expect(progress.completed).toBe(c.settings.rounds)
  expect(() => proposeDraw(c, createPool(c), progress)).toThrow()
})
it('leaves the input intact on failure inside generation', () => {
  const pool = createPool(c),
    before = structuredClone(pool),
    last = { ...p, completed: c.settings.rounds - 1 }
  let calls = 0
  expect(() =>
    proposeDraw(c, pool, last, () => (++calls === 6 ? NaN : 0)),
  ).toThrow()
  expect(pool).toEqual(before)
  expect(last.completed).toBe(c.settings.rounds - 1)
})
it('allows ordinary repeats and excludes yakuman after a natural win', () => {
  const a = proposeDraw(c, createPool(c), p, () => 0.99)
  expect(a.draw.category).toBe('yakuman')
  expect(a.draw.guaranteed).toBe(false)
  const b = proposeDraw(c, a.pool, a.progress, () => 0)
  const d = proposeDraw(c, b.pool, b.progress, () => 0)
  expect(b.draw.category).toBe('normal')
  expect(d.draw.yakuId).toBe(b.draw.yakuId)
  expect(d.pool).toEqual(a.pool)
})
