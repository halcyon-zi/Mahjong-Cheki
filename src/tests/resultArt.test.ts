import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { createDefaultConfig } from '@/config/defaults'
import zh from '@/locales/zh-CN/translation.json'
import ja from '@/locales/ja-JP/translation.json'

it('provides a local JPEG and bilingual print title for every yaku', () => {
  for (const { id } of createDefaultConfig().yaku) {
    const bytes = readFileSync('public/assets/themes/' + id + '.jpg')
    expect(bytes.readUInt16BE(0)).toBe(0xffd8)
    expect(bytes.readUInt16BE(bytes.length - 2)).toBe(0xffd9)
    expect(zh.photo[id]).toBeTruthy()
    expect(ja.photo[id]).toBeTruthy()
  }
})
