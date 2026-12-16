import type { MahjongTile as Tile, MahjongHand, Meld, HandShape } from '@/types'
export const tiles: readonly Tile[] = ['m', 'p', 's', 'z'].flatMap((s) =>
  Array.from({ length: s === 'z' ? 7 : 9 }, (_, i) => (i + 1 + s) as Tile),
)
export const orphans = tiles.filter(
  (t) => t.endsWith('z') || '19'.includes(t.charAt(0)),
)
export const physicalTiles = (h: MahjongHand) =>
  h.concealed.concat(h.fixed.flatMap((m) => m.tiles))
export const isClosed = (h: MahjongHand) => h.fixed.every((m) => !m.open)
function validFixed(m: Meld) {
  const [a, b, c] = [...m.tiles].sort()
  if (typeof m.open !== 'boolean' || !a || !b || !c) return false
  if (m.kind === 'quad')
    return m.tiles.length === 4 && m.tiles.every((t) => t === a)
  if (!m.open || m.tiles.length !== 3) return false
  if (m.kind === 'triplet') return a === b && b === c
  return (
    m.kind === 'sequence' &&
    a[1] !== 'z' &&
    a[1] === b[1] &&
    a[1] === c[1] &&
    Number(a[0]) + 1 === Number(b[0]) &&
    Number(b[0]) + 1 === Number(c[0])
  )
}
// Always consume the first remaining tile, branching on triplet vs sequence.
export function decompose(h: MahjongHand): HandShape[] {
  if (h.fixed.length > 4 || h.concealed.length !== 14 - 3 * h.fixed.length)
    return []
  const all = physicalTiles(h)
  if (
    all.some((t) => !tiles.includes(t)) ||
    h.fixed.some((m) => !validFixed(m))
  )
    return []
  const counts = new Map<Tile, number>()
  for (const t of all) {
    const n = (counts.get(t) ?? 0) + 1
    if (n > 4) return []
    counts.set(t, n)
  }
  const result: HandShape[] = []
  if (!h.fixed.length) {
    const pairs = [...counts].filter(([, n]) => n === 2).map(([t]) => t)
    if (pairs.length === 7) result.push({ kind: 'sevenPairs', pairs })
    if (counts.size === 13 && orphans.every((t) => counts.has(t)))
      result.push({ kind: 'orphans', pair: pairs[0]! })
  }
  const n = Array<number>(34).fill(0)
  for (const t of h.concealed) n[tiles.indexOf(t)]!++
  const melds = h.fixed.slice()
  function visit(pair: Tile) {
    const i = n.findIndex((v) => v > 0)
    if (i < 0) {
      result.push({ kind: 'standard', pair, melds: melds.slice() })
      return
    }
    const t = tiles[i]!
    if (n[i]! >= 3) {
      n[i]! -= 3
      melds.push({ kind: 'triplet', tiles: [t, t, t], open: false })
      visit(pair)
      melds.pop()
      n[i]! += 3
    }
    if (i < 27 && i % 9 < 7 && n[i + 1] && n[i + 2]) {
      n[i]!--
      n[i + 1]!--
      n[i + 2]!--
      melds.push({
        kind: 'sequence',
        tiles: [t, tiles[i + 1]!, tiles[i + 2]!],
        open: false,
      })
      visit(pair)
      melds.pop()
      n[i]!++
      n[i + 1]!++
      n[i + 2]!++
    }
  }
  for (let i = 0; i < n.length; i++)
    if (n[i]! >= 2) {
      n[i]! -= 2
      visit(tiles[i]!)
      n[i]! += 2
    }
  return result
}
