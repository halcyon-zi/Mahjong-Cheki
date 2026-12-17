import type { DrawResult } from '@/types'

// Horizontal frame centres in the original 2172 × 724 sheets.
const characters = new Map<
  string,
  { file: string; centers: [number, number, number, number, number] }
>([
  ['布丁', { file: 'pudding', centers: [228, 656, 1087, 1518, 1946] }],
  ['草莓', { file: 'berry', centers: [231, 655, 1080, 1508, 1931] }],
  ['酱酱', { file: 'jiang', centers: [236, 642, 1050, 1457, 1863] }],
  ['小埋', { file: 'mai', centers: [243, 650, 1057, 1464, 1872] }],
  ['小羊驼', { file: 'alpaca', centers: [225, 650, 1077, 1504, 1930] }],
  ['小右', { file: 'you', centers: [231, 659, 1087, 1515, 1943] }],
])
export type Mood = 'default' | 'happy' | 'expect' | 'excited' | 'proud'
const frames = {
  default: 0,
  happy: 1,
  expect: 2,
  excited: 3,
  proud: 4,
} as const
export function portrait(name: string, mood: Mood = 'default', face = false) {
  const character = characters.get(name.trim())
  if (!character) return
  const width = face ? 350 : 416
  const center = character.centers[frames[mood]]
  return {
    backgroundImage: 'url(/assets/characters/' + character.file + '.png)',
    backgroundPosition: ((center - width / 2) / (2172 - width)) * 100 + '% top',
    backgroundSize: (2172 / width) * 100 + '% auto',
  }
}
export function resultMood(result: DrawResult): Mood {
  return result.category === 'yakuman' || result.rarity === 'UR'
    ? 'excited'
    : 'happy'
}
