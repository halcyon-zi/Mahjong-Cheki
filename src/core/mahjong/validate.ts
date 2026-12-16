import type { MahjongHand, WinContext, StateId, YakuId } from '@/types'
import { detect, limits } from './yaku'
import { decompose } from './shapes'
import { checkStates } from './context'
export function validateHand(
  hand: MahjongHand,
  context: WinContext,
  states: readonly StateId[],
  target: YakuId,
) {
  const shapes = decompose(hand)
  const interpretations = shapes.map((shape) => ({
    shape,
    yaku: detect(hand, context, shape),
  }))
  const yakuman = limits.filter((id) =>
    interpretations.some((v) => v.yaku.includes(id)),
  )
  const errors: string[] = []
  if (!shapes.length) errors.push('structure')
  if (!checkStates(hand, context, states)) errors.push('context')
  if (!interpretations.some((v) => v.yaku.includes(target)))
    errors.push('target')
  if (yakuman.some((id) => id !== target)) errors.push('unexpected yakuman')
  return { valid: !errors.length, errors, interpretations, yakuman }
}
