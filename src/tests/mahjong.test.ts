import { expect, it } from 'vitest'
import {
  generateHand,
  validateHand,
  tiles,
  physicalTiles,
  decompose,
  isClosed,
  checkStates,
} from '@/core/mahjong'
import type {
  MahjongTile as Tile,
  WinContext,
  YakuId,
  StateId,
  MahjongHand,
} from '@/types'
import { createDefaultConfig } from '@/config/defaults'
function seeded(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
const hands: Record<YakuId, string> = {
  yakuhai: '777z 234s 456m 222p 11z',
  iipeikou: '345345s 234m 789p 11z',
  chiitoitsu: '113355m 2244p 6677z',
  toitoi: '222333s 555p 777m 22z',
  sanshoku: '234m 234s 234p 999m 33z',
  ittsuu: '123456789p 444s 11z',
  honitsu: '111234678m 22255z',
  shousangen: '66677755z 345s 222m',
  ryanpeikou: '123123m 234234p 44z',
  chinitsu: '11123445678966p',
  kokushi: '119m 19p 19s 1234567z',
  daisangen: '555666777z 234m 22s',
  tsuuiisou: '11223344556677z',
  ryuuiisou: '234234666888s 66z',
  chuuren: '11123455678999s',
  daisuushii: '111222333444z 55p',
}
function fixture(raw: string) {
  const concealed = raw
    .split(' ')
    .flatMap((group) =>
      [...group.slice(0, -1)].map((n) => (n + group.slice(-1)) as Tile),
    )
  const hand: MahjongHand = { concealed, fixed: [] }
  const context: WinContext = {
    winningTile: concealed[0]!,
    method: 'ron',
    seat: '2z',
    round: '1z',
    source: 'discard',
    last: false,
    riichi: null,
  }
  return { hand, context }
}
const config = createDefaultConfig()
it('rejects furiten ron and checks the declaration window', () => {
  const { hand, context } = fixture(hands.yakuhai)
  expect(checkStates(hand, { ...context, furiten: true }, [])).toBe(false)
  const riichi = { tenpai: true, uninterruptedFirstTurn: true, tilesLeft: 4 }
  const states: StateId[] = ['riichi', 'ippatsu']
  expect(checkStates(hand, { ...context, riichi }, states)).toBe(true)
  expect(
    checkStates(hand, { ...context, riichi, last: true }, [
      ...states,
      'houtei',
    ]),
  ).toBe(false)
  expect(
    checkStates(
      hand,
      { ...context, riichi: { ...riichi, tilesLeft: 3 } },
      states,
    ),
  ).toBe(false)
  expect(
    checkStates(
      hand,
      { ...context, riichi: { ...riichi, tenpai: false } },
      states,
    ),
  ).toBe(false)
  expect(
    checkStates(
      hand,
      { ...context, riichi: { ...riichi, uninterruptedFirstTurn: false } },
      states,
    ),
  ).toBe(false)
})
it('detects first draw limits, four quads and disallows a fifth copy', () => {
  const { hand, context } = fixture(hands.chiitoitsu)
  for (const seat of ['1z', '2z'] as const) {
    const first = validateHand(
      hand,
      { ...context, seat, method: 'tsumo', source: 'live', firstDraw: true },
      ['menzenTsumo'],
      'chiitoitsu',
    )
    expect(first.valid).toBe(false)
    expect(first.yakuman).toEqual([seat === '1z' ? 'tenhou' : 'chiihou'])
  }
  const four: MahjongHand = {
    concealed: ['3z', '3z'],
    fixed: (['2s', '3m', '4p', '5z'] as const).map((t) => ({
      kind: 'quad',
      open: true,
      tiles: [t, t, t, t],
    })),
  }
  const r = validateHand(four, { ...context, winningTile: '3z' }, [], 'toitoi')
  expect(r.yakuman).toEqual(['suukantsu'])
  expect(r.valid).toBe(false)
  four.concealed = ['2s', '2s']
  expect(decompose(four)).toEqual([])
})
it('keeps closed quad waits stable after riichi', () => {
  const { hand, context, states } = generateHand(
    'yakuhai',
    ['riichi', 'menzenTsumo', 'rinshan'],
    { random: seeded(5) },
  )
  hand.fixed = [{ kind: 'quad', open: false, tiles: ['1m', '1m', '1m', '1m'] }]
  hand.concealed = fixture('234m 555z 678s 99p').hand.concealed
  context.winningTile = '4m'
  expect(decompose(hand).length).toBeGreaterThan(0)
  expect(checkStates(hand, context, states)).toBe(false)
})
it('allows open ordinary self draw without menzen tsumo', () => {
  const { hand, context } = generateHand('ittsuu', [], {
    method: 'tsumo',
    random: seeded(4),
  })
  expect(isClosed(hand)).toBe(false)
  expect(checkStates(hand, context, [])).toBe(true)
  expect(checkStates(hand, context, ['menzenTsumo'])).toBe(false)
  expect(
    checkStates(
      hand,
      {
        ...context,
        riichi: { tenpai: true, tilesLeft: 20, uninterruptedFirstTurn: false },
      },
      ['riichi'],
    ),
  ).toBe(false)
})
for (const { id, category } of config.yaku) {
  it(id + ' independent example', () => {
    const { hand, context } = fixture(hands[id])
    expect(validateHand(hand, context, [], id).errors).toEqual([])
  })
  it(id + ' rejects a different complete hand', () => {
    const { hand, context } = fixture(
      hands[id === 'yakuhai' ? 'chiitoitsu' : 'yakuhai'],
    )
    expect(validateHand(hand, context, [], id).errors).toContain('target')
  })
  it(id + ' 1000 reproducible hands', () => {
    const random = seeded(12345)
    const varieties = new Set<string>()
    const groups: StateId[][] = [
      [],
      ['riichi'],
      ['riichi', 'ippatsu'],
      ['houtei'],
      ['riichi', 'houtei'],
    ]
    if (id !== 'toitoi' && id !== 'daisuushii')
      groups.push(
        ['menzenTsumo'],
        ['riichi', 'ippatsu', 'haitei', 'menzenTsumo'],
      )
    if (
      !['iipeikou', 'ryanpeikou', 'chiitoitsu', 'kokushi', 'chuuren'].includes(
        id,
      )
    )
      groups.push(['rinshan'], ['haitei'])
    if (id === 'iipeikou') groups.push(['rinshan', 'menzenTsumo'])
    for (let i = 0; i < 1000; i++) {
      const states = groups[i % groups.length]!
      const { hand, context } = generateHand(id, states, { random })
      const result = validateHand(hand, context, states, id)
      const physical = physicalTiles(hand)
      varieties.add(physical.sort().join())
      if (
        !result.valid ||
        !result.interpretations.some((v) => v.yaku.includes(id)) ||
        result.yakuman.length !== (category === 'yakuman' ? 1 : 0) ||
        physical.some((t) => physical.filter((x) => x === t).length > 4) ||
        physical.length !==
          14 + hand.fixed.filter((m) => m.kind === 'quad').length ||
        !checkStates(hand, context, states)
      )
        throw Error(id + ' #' + i + JSON.stringify(result))
    }
    expect(varieties.size).toBeGreaterThan(1)
  })
}
it('handles tile limits and ambiguous interpretations', () => {
  expect(new Set(tiles).size).toBe(34)
  expect(decompose(fixture('11111s 234m 456p 789m').hand)).toEqual([])
  expect(
    decompose(fixture('1111s 2233445566m').hand).some(
      (s) => s.kind === 'sevenPairs',
    ),
  ).toBe(false)
  const { hand, context } = fixture(hands.ryanpeikou)
  expect(validateHand(hand, context, [], 'chiitoitsu').valid).toBe(true)
  expect(validateHand(hand, context, [], 'iipeikou').valid).toBe(false)
})
it('checks winds and rejects an open identical sequence', () => {
  const { hand, context } = fixture('333z 123m 123m 456s 77p')
  expect(validateHand(hand, context, [], 'yakuhai').valid).toBe(false)
  for (const field of ['seat', 'round'])
    expect(
      validateHand(hand, { ...context, [field]: '3z' }, [], 'yakuhai').valid,
    ).toBe(true)
  hand.concealed.splice(3, 3)
  hand.fixed.push({ kind: 'sequence', open: true, tiles: ['1m', '2m', '3m'] })
  expect(validateHand(hand, context, [], 'iipeikou').valid).toBe(false)
  hand.fixed[0]!.tiles[0] = '1p'
  expect(decompose(hand)).toEqual([])
})
it('detects forbidden limits and compound yakuman', () => {
  for (const [raw, id] of [
    ['111999m 111p 999s 11s', 'chinroutou'],
    ['11122233344z 123s', 'shousuushii'],
  ] as const) {
    const { hand, context } = fixture(raw)
    expect(validateHand(hand, context, [], 'yakuhai').yakuman).toContain(id)
  }
  const { hand, context } = fixture(hands.daisuushii)
  context.winningTile = '5p'
  expect(validateHand(hand, context, [], 'daisuushii').yakuman).toEqual([
    'daisuushii',
    'suuankou',
  ])
  expect(validateHand(hand, context, [], 'daisuushii').valid).toBe(false)
})
it('distinguishes closed quad, open quad, replacement and ippatsu', () => {
  const { hand, context, states } = generateHand(
    'yakuhai',
    ['menzenTsumo', 'rinshan', 'riichi'],
    { random: seeded(1) },
  )
  expect(isClosed(hand)).toBe(true)
  expect(checkStates(hand, context, states)).toBe(true)
  expect(checkStates(hand, { ...context, last: true }, states)).toBe(false)
  expect(checkStates(hand, { ...context, source: 'live' }, states)).toBe(false)
  context.riichi!.uninterruptedFirstTurn = true
  expect(checkStates(hand, context, [...states, 'ippatsu'])).toBe(false)
  hand.fixed[0]!.open = true
  expect(checkStates(hand, context, states)).toBe(false)
  context.riichi = null
  expect(checkStates(hand, context, ['rinshan'])).toBe(true)
  expect(checkStates(hand, context, ['menzenTsumo', 'rinshan'])).toBe(false)
})
it('requires exact event, method and winning tile evidence', () => {
  const { hand, context } = fixture(hands.chiitoitsu)
  expect(checkStates(hand, context, ['ippatsu'])).toBe(false)
  expect(checkStates(hand, { ...context, winningTile: '9p' }, [])).toBe(false)
  expect(checkStates(hand, { ...context, last: true }, ['houtei'])).toBe(true)
  expect(checkStates(hand, { ...context, last: true }, ['haitei'])).toBe(false)
  const self: WinContext = {
    ...context,
    method: 'tsumo',
    source: 'live',
    last: true,
  }
  expect(checkStates(hand, self, ['haitei'])).toBe(false)
  expect(checkStates(hand, self, ['menzenTsumo', 'haitei'])).toBe(true)
  expect(checkStates(hand, self, ['menzenTsumo', 'haitei', 'houtei'])).toBe(
    false,
  )
  expect(
    checkStates(
      hand,
      { ...self, source: 'replacement', last: false, replacementQuad: 0 },
      ['rinshan', 'menzenTsumo'],
    ),
  ).toBe(false)
})
it('rejects impossible requests without changing targets', () => {
  for (const id of ['chiitoitsu', 'kokushi', 'chuuren', 'ryanpeikou'] as const)
    expect(() => generateHand(id, ['rinshan'])).toThrow()
  expect(() =>
    generateHand('toitoi', ['menzenTsumo'], { random: () => 0 }),
  ).toThrow()
})
