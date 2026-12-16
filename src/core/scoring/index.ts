import type {
  GameConfig,
  Session,
  StateId,
  YakuId,
  Rarity,
  RankingEntry,
} from '@/types'
export function scoreDraw(
  c: GameConfig,
  id: YakuId,
  states: readonly StateId[],
) {
  const y = c.yaku.find((y) => y.id === id)
  if (!y || new Set(states).size !== states.length)
    throw Error('Invalid score input')
  let score = y.points
  for (const key of states) {
    const s = c.states.find((s) => s.id === key)
    if (!s) throw Error('Invalid state')
    score += s.points
  }
  const rarity = (Object.keys(c.thresholds) as Rarity[])
    .sort((a, b) => c.thresholds[b] - c.thresholds[a])
    .find((r) => score >= c.thresholds[r])
  if (!rarity || !Number.isFinite(score)) throw Error('Invalid score')
  return { score, rarity }
}
export function ranking(s: Session, confirmedOnly = false): RankingEntry[] {
  const entries = s.players
    .map(({ id, nickname }): RankingEntry => {
      const history = s.results.filter(
        (d) => d.playerId === id && (!confirmedOnly || d.id !== s.pendingId),
      )
      const entry: RankingEntry = {
        playerId: id,
        nickname,
        history,
        rank: 0,
        total: 0,
        highest: 0,
        drawCount: history.length,
        categories: { normal: 0, advanced: 0, yakuman: 0 },
        stateCounts: Object.fromEntries(
          s.config.states.map((x) => [x.id, 0]),
        ) as Record<StateId, number>,
      }
      for (const d of history) {
        entry.total += d.score
        entry.highest = Math.max(entry.highest, d.score)
        entry.categories[d.category]++
        for (const state of d.states) entry.stateCounts[state]++
        if (d.category === 'yakuman')
          entry.yakuman = d.yakuId as RankingEntry['yakuman']
      }
      return entry
    })
    .sort((a, b) => b.total - a.total)
  entries.forEach((e, i) => {
    const prev = entries[i - 1]
    e.rank = prev && prev.total === e.total ? prev.rank : i + 1
  })
  return entries
}
