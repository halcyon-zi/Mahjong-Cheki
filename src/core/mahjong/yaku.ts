import type {
  MahjongHand,
  WinContext,
  HandShape,
  YakuId,
  MahjongTile as Tile,
} from '@/types'
import { physicalTiles, isClosed } from './shapes'
export type Detected =
  | YakuId
  | 'suuankou'
  | 'suukantsu'
  | 'shousuushii'
  | 'chinroutou'
  | 'tenhou'
  | 'chiihou'
export const limits: readonly Detected[] = [
  'kokushi',
  'daisangen',
  'tsuuiisou',
  'ryuuiisou',
  'chuuren',
  'daisuushii',
  'suuankou',
  'suukantsu',
  'shousuushii',
  'chinroutou',
  'tenhou',
  'chiihou',
]
const dragons: Tile[] = ['5z', '6z', '7z']
const winds: Tile[] = ['1z', '2z', '3z', '4z']
export function detect(h: MahjongHand, c: WinContext, shape: HandShape) {
  const found = new Set<Detected>()
  const all = physicalTiles(h),
    closed = isClosed(h)
  const suits = new Set(all.map((t) => t[1]))
  if (c.firstDraw) found.add(c.seat === '1z' ? 'tenhou' : 'chiihou')
  if (all.every((t) => ['2s', '3s', '4s', '6s', '8s', '6z'].includes(t)))
    found.add('ryuuiisou')
  if (all.every((t) => t[1] !== 'z' && ['1', '9'].includes(t.charAt(0))))
    found.add('chinroutou')
  if (suits.size === 1 && suits.has('z')) found.add('tsuuiisou')
  if (suits.size === 2 && suits.has('z')) found.add('honitsu')
  if (suits.size === 1 && !suits.has('z')) {
    found.add('chinitsu')
    if (
      !h.fixed.length &&
      [...'123456789'].every(
        (r) =>
          all.filter((t) => t[0] === r).length >= ('19'.includes(r) ? 3 : 1),
      )
    )
      found.add('chuuren')
  }
  if (shape.kind === 'orphans') found.add('kokushi')
  if (shape.kind === 'sevenPairs') found.add('chiitoitsu')
  if (shape.kind !== 'standard') return [...found]
  const sets = shape.melds
    .filter((m) => m.kind !== 'sequence')
    .map((m) => m.tiles[0])
  const seq = shape.melds
    .filter((m) => m.kind === 'sequence')
    .map((m) => [...m.tiles].sort()[0]!)
  if (sets.some((t) => dragons.includes(t) || t === c.round || t === c.seat))
    found.add('yakuhai')
  if (sets.length === 4) {
    found.add('toitoi')
    if (closed && (c.method === 'tsumo' || shape.pair === c.winningTile))
      found.add('suuankou')
    if (shape.melds.every((m) => m.kind === 'quad')) found.add('suukantsu')
  }
  const d = sets.filter((t) => dragons.includes(t)).length,
    w = sets.filter((t) => winds.includes(t)).length
  if (d === 3) found.add('daisangen')
  if (d === 2 && dragons.includes(shape.pair)) found.add('shousangen')
  if (w === 4) found.add('daisuushii')
  if (w === 3 && winds.includes(shape.pair)) found.add('shousuushii')
  if (closed) {
    let pairs = 0
    for (const start of new Set(seq))
      pairs += Math.floor(seq.filter((s) => s === start).length / 2)
    if (pairs) found.add(pairs === 2 ? 'ryanpeikou' : 'iipeikou')
  }
  if (
    seq.some((t) =>
      ['m', 'p', 's'].every((s) =>
        seq.some((v) => v[0] === t[0] && v[1] === s),
      ),
    )
  )
    found.add('sanshoku')
  if (
    seq.some((t) =>
      ['1', '4', '7'].every((r) =>
        seq.some((v) => v[0] === r && v[1] === t[1]),
      ),
    )
  )
    found.add('ittsuu')
  return [...found]
}
