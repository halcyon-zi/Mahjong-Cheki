import { it, expect } from 'vitest'
import { createDefaultConfig } from '@/config/defaults'
import {
  inspectConfig,
  parseConfig,
  validateConfig,
  maxBonus,
} from '@/config/validate'
import zh from '@/locales/zh-CN/translation.json'
import ja from '@/locales/ja-JP/translation.json'
import type { GameConfig } from '@/types'
it('matches the rules and both dictionaries', () => {
  const c = createDefaultConfig()
  expect(validateConfig(c)).toEqual([])
  expect(c.yaku.map((y) => y.points)).toEqual([
    100, 235, 380, 540, 715, 900, 1100, 1280, 1470, 1680, 1900, 1900, 2010,
    2010, 2120, 2230,
  ])
  expect(c.yaku.map((y) => y.weight)).toEqual([
    20, 19, 18, 16, 15, 12, 32, 27, 23, 18, 1, 1, 1, 1, 1, 1,
  ])
  expect(c.states.map((s) => s.points)).toEqual([20, 15, 25, 65, 40, 50])
  for (const lang of [zh, ja]) {
    for (const y of c.yaku) {
      expect(lang.yaku[y.id]).toBeTruthy()
      expect(lang.theme[y.id]).toBeTruthy()
    }
    for (const s of c.states) expect(lang.state[s.id]).toBeTruthy()
  }
})
it('round trips independently and restores defaults', () => {
  const c = createDefaultConfig()
  c.themes[0]!.asset.path = '/assets/themes/new.svg'
  c.yaku.reverse()
  expect(parseConfig(JSON.stringify(c))).toEqual(c)
  expect(createDefaultConfig().themes[0]!.asset.path).toBeNull()
  expect(() => parseConfig('{}')).toThrow()
})
it('checks compatible bonuses and strict score gaps', () => {
  const c = createDefaultConfig()
  expect(maxBonus(c, 'yakuhai')).toBe(100)
  expect(maxBonus(c, 'toitoi')).toBe(70)
  expect(maxBonus(c, 'daisuushii')).toBe(70)
  expect(maxBonus(c, 'tsuuiisou')).toBe(100)
  c.yaku[0]!.points = 134
  expect(validateConfig(c)).toEqual([])
  c.yaku[0]!.points++
  expect(validateConfig(c).length).toBeGreaterThan(0)
  c.states[3]!.points = 80
  expect(maxBonus(c, 'chiitoitsu')).toBe(100)
  expect(maxBonus(c, 'yakuhai')).toBe(115)
})
const invalid: Record<string, (c: GameConfig) => void> = {
  duplicate: (c) => (c.yaku[0]!.id = 'ittsuu'),
  state: (c) => (c.states[0]!.id = 'ippatsu'),
  missing: (c) => c.yaku.pop(),
  negative: (c) => (c.pools.normal = -1),
  nan: (c) => (c.events.ron = NaN),
  infinite: (c) => (c.yaku[0]!.points = Infinity),
  bonus: (c) => (c.states[0]!.points = -1),
  empty: (c) =>
    c.yaku
      .filter((y) => y.category === 'normal')
      .forEach((y) => (y.weight = 0)),
  post: (c) => (c.pools.normal = c.pools.advanced = 0),
  yakuman: (c) => (c.yaku[10]!.weight = 0),
  kanOnly: (c) =>
    (c.events = { ron: 0, tsumo: 0, haitei: 0, houtei: 0, rinshan: 1 }),
  threshold: (c) => (c.thresholds.A = 220),
  normal: (c) => (c.yaku[5]!.points = 1000),
  advanced: (c) => (c.yaku[9]!.points = 1800),
  inversion: (c) => (c.yaku[1]!.points = 100),
  theme: (c) => (c.themes[1]!.yakuId = 'yakuhai'),
  asset: (c) => (c.themes[0]!.asset.id = 'bad'),
  rounds: (c) => (c.settings.rounds = 0),
}
it.each(Object.keys(invalid))('rejects %s', (key) => {
  const c = createDefaultConfig()
  invalid[key]!(c)
  expect(validateConfig(c)).not.toEqual([])
})

it('locates invalid editable values and clears errors on correction', () => {
  const c = createDefaultConfig()
  c.pools.normal = -1
  c.thresholds.B = c.thresholds.C
  c.yaku[10]!.weight = 0
  expect(inspectConfig(c).fields).toEqual({
    'pools.normal': 'nonnegative',
    'thresholds.B': 'increasing',
    'kokushi.weight': 'positive',
  })
  expect(inspectConfig(createDefaultConfig()).fields).toEqual({})
})
it('marks both conflicting scores and empty groups', () => {
  const c = createDefaultConfig()
  c.yaku[0]!.points = 135
  expect(inspectConfig(c).fields).toMatchObject({
    'yakuhai.points': 'gap',
    'iipeikou.points': 'gap',
  })
  c.declarations = { none: 0, riichi: 0, ippatsu: 0 }
  expect(inspectConfig(c).fields['declarations.none']).toBe('positiveGroup')
})

it('separates every tier and lets one ordinary round overcome the full yakuman spread', () => {
  const c = createDefaultConfig()
  function range(category: GameConfig['yaku'][number]['category']) {
    const entries = c.yaku.filter((y) => y.category === category)
    return {
      low: Math.min(...entries.map((y) => y.points)),
      high: Math.max(...entries.map((y) => y.points + maxBonus(c, y.id))),
    }
  }
  const normal = range('normal')
  const advanced = range('advanced')
  const yakuman = range('yakuman')
  expect(normal.high).toBeLessThan(advanced.low)
  expect(advanced.high).toBeLessThan(yakuman.low)
  expect(yakuman.high + normal.low).toBeLessThan(yakuman.low + normal.high)
})
