export type RandomSource = () => number
export function seededRandom(seed: number): RandomSource {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
export function weighted<T extends { weight: number }>(
  items: readonly T[],
  random: RandomSource = Math.random,
  eligible: (item: T) => boolean = () => true,
): T {
  const choices = items.filter((x) => eligible(x) && x.weight !== 0)
  if (
    !choices.length ||
    choices.some((x) => !Number.isFinite(x.weight) || x.weight < 0)
  )
    throw Error('Invalid or empty weighted selection')
  const total = choices.reduce((s, x) => s + x.weight, 0)
  const u = random()
  if (!Number.isFinite(total) || !(u >= 0 && u < 1))
    throw Error('Invalid weight sum or random sample')
  let cutoff = u * total
  for (const x of choices) {
    if (cutoff < x.weight) return x
    cutoff -= x.weight
  }
  return choices[choices.length - 1]!
}
