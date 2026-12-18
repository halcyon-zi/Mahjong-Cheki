import { scoreDraw } from '@/core/scoring'
import zh from '@/locales/zh-CN/translation.json'
import ja from '@/locales/ja-JP/translation.json'
import type { YakuCategory } from '@/types'
import { createDefaultConfig } from '@/config/defaults'
import { generateHand } from '@/core/mahjong'
import { seededRandom } from '@/core/random'

export const catalogConfig = createDefaultConfig()
export const catalog = catalogConfig.yaku.map(({ id, category }, index) => ({
  id,
  number: String(index + 1).padStart(2, '0'),
  category,
  grade: scoreDraw(catalogConfig, id, []).rarity,
  example: generateHand(id, [], { random: seededRandom(index + 1) }),
}))

const entries = [
  ...catalog,
  ...catalogConfig.states.map(({ id, points }, index) => ({
    id,
    points,
    category: 'lucky' as const,
    number: String(catalog.length + index + 1),
  })),
]
export function searchCatalog(
  query: string,
  filter: YakuCategory | 'all' | 'lucky',
) {
  const key = query.normalize('NFKC').trim().toLowerCase()
  return entries.filter(({ id, category, number }) => {
    if (filter !== 'all' && filter !== category) return false
    if (/^\d+$/.test(key)) return Number(number) === Number(key)
    return [
      id,
      ...[zh, ja].flatMap((lang) =>
        category === 'lucky'
          ? [lang.state[id], lang.luck.time, lang.decoration[id]]
          : [lang.yaku[id], lang.nickname[id]],
      ),
    ].some((name) => name.normalize('NFKC').toLowerCase().includes(key))
  })
}
