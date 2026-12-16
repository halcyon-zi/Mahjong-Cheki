import type {
  MahjongTile as Tile,
  MahjongHand,
  Meld,
  StateId,
  WinContext,
  YakuId,
  Wind,
} from '@/types'
import { orphans } from './shapes'
import { validateHand } from './validate'

type Options = {
  random?: () => number
  seat?: Wind
  round?: Wind
  open?: boolean
  method?: WinContext['method']
  quad?: boolean
}
export function generateHand(
  target: YakuId,
  states: readonly StateId[] = [],
  options: Options = {},
) {
  const random = options.random ?? Math.random
  function pick<T>(values: readonly T[]): T {
    const value = values[Math.floor(random() * values.length)]
    if (value === undefined)
      throw new Error('Invalid random source or empty selection')
    return value
  }
  const has = (s: StateId) => states.includes(s)
  const kan = has('rinshan'),
    quad = kan || options.quad
  const method =
    options.method ??
    (kan || has('haitei') || has('menzenTsumo') ? 'tsumo' : 'ron')
  const open = options.open ?? (method === 'tsumo' && !has('menzenTsumo'))
  const closedOnly = [
    'iipeikou',
    'chiitoitsu',
    'ryanpeikou',
    'kokushi',
    'chuuren',
  ].includes(target)
  if (
    (open && closedOnly) ||
    (quad &&
      ['chiitoitsu', 'kokushi', 'chuuren', 'ryanpeikou'].includes(target))
  )
    throw new Error('Unsupported shape for ' + target)
  const seat = options.seat ?? pick<Wind>(['1z', '2z', '3z', '4z'])
  const round = options.round ?? pick<Wind>(['1z', '2z', '3z', '4z'])
  for (let attempt = 0; attempt < 24; attempt++) {
    const suits = pick(['mps', 'msp', 'psm', 'pms', 'smp', 'spm'])
    const reverse = random() < 0.5
    const dragons = pick(['567', '576', '657', '675', '756', '765'])
    const start = 1 + Math.floor(random() * 7)
    const run = String(start) + (start + 1) + (start + 2)
    const pair = pick(['1', '4', '7', '9']).repeat(2)
    const templates = {
      yakuhai: '555z 123a 456b 789c ' + pair + 'b',
      iipeikou: '555z ' + run + 'a ' + run + 'a 789b ' + pair + 'c',
      toitoi: '555z 222a 444b 888c ' + pair + 'a',
      sanshoku: '555z ' + run + 'a ' + run + 'b ' + run + 'c 22z',
      ittsuu: '555z 123a 456a 789a ' + pair + 'b',
      honitsu: '555z 123a 345a 789a 22z',
      shousangen: '555z 666z 234a 789b 77z',
      ryanpeikou: run + 'a ' + run + 'a 456b 456b ' + pair + 'c',
      chinitsu: '999a 123a 345a 567a 22a',
      daisangen: '555z 666z 777z ' + run + 'a ' + pair + 'b',
      tsuuiisou: '111z 222z 555z 666z 77z',
      ryuuiisou: pick(['666z 234s 234s 666s 88s', '888s 234s 234s 666s 66z']),
      daisuushii: '111z 222z 333z 444z ' + pair + 'a',
      chiitoitsu: '11a 33a 55b 77b 99c 22z 55z',
      kokushi: '',
      chuuren: '',
    }
    const groups = templates[target].split(' ').map((group) => {
      const suit = group.slice(-1)
      const i = 'abc'.indexOf(suit)
      return [...group.slice(0, -1)].map((d) => {
        if (suit === 'z' && target !== 'ryuuiisou' && Number(d) >= 5)
          return (dragons[Number(d) - 5] + 'z') as Tile
        if (i >= 0)
          return (String(reverse ? 10 - Number(d) : d) + suits[i]) as Tile
        return (d + suit) as Tile
      })
    })
    const hand: MahjongHand = { concealed: [], fixed: [] }
    if (target === 'kokushi') hand.concealed = [...orphans, pick(orphans)]
    else if (target === 'chuuren')
      hand.concealed = [...'1112345678999', pick([...'123456789'])].map(
        (d) => (d + suits[0]) as Tile,
      )
    else if (target === 'tsuuiisou' && !open && method === 'tsumo' && !quad)
      hand.concealed = [...'11223344556677'].map((d) => (d + 'z') as Tile)
    else {
      if (open || quad) {
        const [a, b, c] = groups.shift()!
        if (!a || !b || !c) throw new Error('Invalid template')
        const meld: Meld = quad
          ? { kind: 'quad', tiles: [a, b, c, a], open }
          : { kind: a === b ? 'triplet' : 'sequence', tiles: [a, b, c], open }
        hand.fixed.push(meld)
      }
      hand.concealed = groups.flat()
    }
    const candidates =
      !open &&
      ['toitoi', 'tsuuiisou', 'daisuushii'].includes(target) &&
      method === 'ron'
        ? hand.concealed.slice(0, -2)
        : hand.concealed
    const context: WinContext = {
      seat,
      round,
      method,
      winningTile: pick(candidates),
      source: kan ? 'replacement' : method === 'ron' ? 'discard' : 'live',
      last: has('haitei') || has('houtei'),
      riichi: has('riichi')
        ? {
            tenpai: true,
            uninterruptedFirstTurn: has('ippatsu'),
            tilesLeft: has('ippatsu') && has('haitei') ? 4 : 24,
          }
        : null,
      ...(kan ? { replacementQuad: 0 } : {}),
    }
    const result = validateHand(hand, context, states, target)
    if (result.valid) return { hand, context, states: [...states], target }
  }
  throw new Error('No compatible hand within 24 attempts: ' + target)
}
