import type {
  GameConfig,
  YakuCategory,
  YakumanPool,
  YakumanId,
  YakuId,
} from '@/types'
import { generateHand, validateHand } from '@/core/mahjong'
import { legalOptions } from '@/core/mahjong/options'
import { weighted, type RandomSource } from './weighted'
export { weighted, seededRandom, type RandomSource } from './weighted'

export function createPool(config: GameConfig, cycle = 1): YakumanPool {
  return {
    cycle,
    remaining: config.yaku
      .filter((y) => y.category === 'yakuman')
      .map((y) => y.id as YakumanId),
  }
}
export interface Progress {
  playerId: string
  completed: number
  hasYakuman: boolean
}
export function advancePool(
  c: GameConfig,
  pool: YakumanPool,
  id: YakuId,
): YakumanPool {
  if (!pool.remaining.some((v) => v === id)) throw Error('Yakuman unavailable')
  const remaining = pool.remaining.filter((v) => v !== id)
  return remaining.length
    ? { cycle: pool.cycle, remaining }
    : createPool(c, pool.cycle + 1)
}
// Pure proposal: no state is committed here, even if generation fails.
export function proposeDraw(
  c: GameConfig,
  pool: YakumanPool,
  p: Progress,
  source: RandomSource = Math.random,
) {
  const rounds = c.settings.rounds
  if (
    !p.playerId ||
    !Number.isSafeInteger(p.completed) ||
    p.completed < 0 ||
    p.completed >= rounds ||
    (!p.completed && p.hasYakuman)
  )
    throw Error('Ineligible player')
  const random = () => {
    const u = source()
    if (!(u >= 0 && u < 1)) throw Error('Invalid random sample')
    return u
  }
  const round = p.completed + 1
  const guaranteed = !p.hasYakuman && round === rounds
  const categories = (Object.keys(c.pools) as YakuCategory[]).map(
    (category) => ({ category, weight: c.pools[category] }),
  )
  const category = guaranteed
    ? 'yakuman'
    : weighted(
        categories,
        random,
        (x) => !p.hasYakuman || x.category !== 'yakuman',
      ).category
  const { id: yakuId } = weighted(
    c.yaku,
    random,
    (y) =>
      y.category === category &&
      (category !== 'yakuman' || pool.remaining.some((id) => id === y.id)),
  )
  const { method, states } = weighted(legalOptions(c, yakuId), random)
  const { hand, context } = generateHand(yakuId, states, { random, method })
  if (!validateHand(hand, context, states, yakuId).valid)
    throw Error('Invalid generated hand')
  const won = category === 'yakuman'
  return {
    draw: {
      playerId: p.playerId,
      round,
      yakuId,
      states,
      hand,
      context,
      guaranteed,
      category,
    },
    pool: won
      ? advancePool(c, pool, yakuId)
      : { ...pool, remaining: [...pool.remaining] },
    progress: {
      playerId: p.playerId,
      completed: round,
      hasYakuman: p.hasYakuman || won,
    },
  }
}
