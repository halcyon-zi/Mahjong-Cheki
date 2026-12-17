import type { DrawResult } from '@/types'

import { usePets } from '@/services/pets'
export type Mood = 'default' | 'happy' | 'expect' | 'excited' | 'proud'
const frames = {
  default: 0,
  happy: 1,
  expect: 2,
  excited: 3,
  proud: 4,
} as const
export function usePortrait(
  name: string,
  mood: Mood = 'default',
  face = false,
  pet = false,
) {
  const { pack, entries } = usePets()
  if (pet && !pack?.enabled) return
  return portrait(
    entries.find((c) => c.nicknames.includes(name.trim())),
    mood,
    face,
  )
}
export function portrait(
  character: { url: string; centers: number[] } | undefined,
  mood: Mood = 'default',
  face = false,
) {
  if (!character) return
  const width = face ? 350 : 416
  const center = character.centers[frames[mood]]
  if (center === undefined) return
  return {
    backgroundImage: 'url(' + character.url + ')',
    backgroundPosition: ((center - width / 2) / (2172 - width)) * 100 + '% top',
    backgroundSize: (2172 / width) * 100 + '% auto',
  }
}
export function resultMood(result: DrawResult): Mood {
  return result.category === 'yakuman' || result.rarity === 'UR'
    ? 'excited'
    : 'happy'
}
