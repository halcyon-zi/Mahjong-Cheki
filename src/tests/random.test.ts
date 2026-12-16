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
it('replays seeds and stops after N draws', () => {
  const run = () => proposeDraw(c, createPool(c), p, seededRandom(42))
  expect(run()).toEqual(run())
  expect(() => proposeDraw(c, createPool(c), { ...p, completed: 3 })).toThrow()
})
it('leaves the input intact on failure inside generation', () => {
  const pool = createPool(c),
    before = structuredClone(pool),
    last = { ...p, completed: 2 }
  let calls = 0
  expect(() =>
    proposeDraw(c, pool, last, () => (++calls === 6 ? NaN : 0)),
  ).toThrow()
  expect(pool).toEqual(before)
  expect(last.completed).toBe(2)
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
