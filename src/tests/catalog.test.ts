import { expect, it } from 'vitest'
import { catalog, searchCatalog } from '@/services/catalog'
import { validateHand } from '@/core/mahjong'
import { createDefaultConfig } from '@/config/defaults'
import zh from '@/locales/zh-CN/translation.json'
import ja from '@/locales/ja-JP/translation.json'

it('lists each configured yaku once with a legal example and bilingual text', () => {
  const ids = catalog.map((item) => item.id)
  expect(new Set(ids).size).toBe(createDefaultConfig().yaku.length)
  for (const { id, example } of catalog) {
    expect(validateHand(example.hand, example.context, [], id).valid).toBe(true)
    for (const locale of [zh, ja]) {
      for (const section of [
        locale.yaku,
        locale.nickname,
        locale.story,
        locale.rules,
      ])
        expect(section[id]).toBeTruthy()
    }
  }
})

it('combines bilingual names, nicknames and stable numbers with category filters', () => {
  for (const query of [
    zh.yaku.kokushi,
    ja.yaku.kokushi,
    ja.nickname.kokushi,
    ' １１ ',
    'KOKUSHI',
  ]) {
    expect(searchCatalog(query, 'yakuman').map((y) => y.id)).toContain(
      'kokushi',
    )
  }
  expect(searchCatalog('11', 'normal')).toEqual([])
  expect(searchCatalog('  ', 'all')).toHaveLength(catalog.length + 6)
  expect(searchCatalog('01', 'all').map((y) => y.id)).toEqual(['yakuhai'])
})

it('indexes every lucky moment in both languages with default points', () => {
  const moments = searchCatalog('', 'lucky')
  expect(moments).toHaveLength(6)
  for (const state of createDefaultConfig().states) {
    const item = moments.find((entry) => entry.id === state.id)
    expect(item).toMatchObject({ id: state.id, points: state.points })
    for (const q of [
      zh.state[state.id],
      ja.state[state.id],
      String(item?.number),
    ])
      expect(searchCatalog(q, 'all')).toContain(item)
  }
  expect(searchCatalog('１７', 'normal')).toEqual([])
})
