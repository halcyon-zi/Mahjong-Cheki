import type { MahjongHand, WinContext, StateId } from '@/types'
import { decompose, isClosed, tiles } from './shapes'
// A post-riichi concealed quad must leave every wait and its triplet interpretation intact.
function unchanged(h: MahjongHand, c: WinContext, index: number) {
  const quad = h.fixed[index]!
  const rest = h.concealed.slice()
  rest.splice(rest.indexOf(c.winningTile), 1)
  const fixed = h.fixed.filter((_, i) => i !== index)
  for (const tile of tiles) {
    const before = decompose({
      fixed,
      concealed: [...rest, ...quad.tiles.slice(0, 3), tile],
    })
    const after = decompose({ fixed: h.fixed, concealed: [...rest, tile] })
    if (
      Boolean(before.length) !== Boolean(after.length) ||
      before.some(
        (s) =>
          s.kind !== 'standard' ||
          !s.melds.some(
            (m) => m.kind === 'triplet' && m.tiles[0] === quad.tiles[0],
          ),
      )
    )
      return false
  }
  return true
}
export function checkStates(
  h: MahjongHand,
  c: WinContext,
  states: readonly StateId[],
): boolean {
  const closed = isClosed(h),
    self = c.method === 'tsumo',
    kan = c.source === 'replacement'
  if (
    !h.concealed.includes(c.winningTile) ||
    ![c.seat, c.round].every((w) => /^[1-4]z$/.test(w))
  )
    return false
  if (
    typeof c.last !== 'boolean' ||
    !['tsumo', 'ron'].includes(c.method) ||
    !['live', 'discard', 'replacement'].includes(c.source) ||
    self === (c.source === 'discard')
  )
    return false
  if (!self && c.furiten) return false
  if (c.firstDraw && (c.riichi || h.fixed.length || !self || c.last))
    return false
  const required = new Set<StateId>()
  if (c.riichi) {
    const r = c.riichi
    if (
      !closed ||
      r.tenpai !== true ||
      typeof r.uninterruptedFirstTurn !== 'boolean' ||
      !Number.isInteger(r.tilesLeft) ||
      r.tilesLeft < 4 ||
      r.tilesLeft > 69
    )
      return false
    required.add('riichi')
    if (r.uninterruptedFirstTurn) {
      // With four tiles required at declaration the next uninterrupted
      // last draw can only be the declarer's own fourth draw.
      if (
        kan ||
        (c.last && (!self || r.tilesLeft !== 4)) ||
        (self && !c.last && r.tilesLeft === 4)
      )
        return false
      required.add('ippatsu')
    }
  }
  if (kan) {
    const i = c.replacementQuad
    if (
      c.last ||
      i === undefined ||
      !Number.isInteger(i) ||
      h.fixed[i]?.kind !== 'quad' ||
      i !== h.fixed.length - 1
    )
      return false
    if (c.riichi && !unchanged(h, c, i)) return false
    required.add('rinshan')
  } else if (c.replacementQuad !== undefined) return false
  if (c.last) required.add(self ? 'haitei' : 'houtei')
  if (self && closed) required.add('menzenTsumo')
  return (
    states.length === required.size &&
    new Set(states).size === states.length &&
    states.every((s) => required.has(s))
  )
}
