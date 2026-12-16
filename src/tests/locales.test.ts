import { it, expect } from 'vitest'
import i18n from '@/locales'
import zh from '@/locales/zh-CN/translation.json'
import ja from '@/locales/ja-JP/translation.json'
it('keeps locale keys aligned', () =>
  expect(Object.keys(zh).sort()).toEqual(Object.keys(ja).sort()))
it('switches languages in both directions', async () => {
  await i18n.changeLanguage('ja-JP')
  expect(i18n.t('settings')).toBe('設定')
  await i18n.changeLanguage('zh-CN')
  expect(i18n.t('settings')).toBe('设置')
})
