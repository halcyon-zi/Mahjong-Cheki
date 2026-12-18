import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { createDefaultConfig } from '@/config/defaults'
import zh from '@/locales/zh-CN/translation.json'
import ja from '@/locales/ja-JP/translation.json'

it('ships drawing references and prompts for every yaku and decoration', () => {
  const config = createDefaultConfig()
  for (const { id, category } of config.yaku) {
    const poses = category === 'yakuman'
    const path = 'public/assets/themes/reference/' + id
    const png = readFileSync(path + '.png')
    expect(png.readUInt32BE(0)).toBe(0x89504e47)
    expect(png.readUInt32BE(16) / png.readUInt32BE(20)).toBeCloseTo(
      poses ? 2 : 1.5,
      1,
    )
    for (const locale of [zh, ja]) {
      expect(locale.guide[id]).toBeTruthy()
      expect(locale.theme[id]).toBeTruthy()
    }
  }
  for (const id of Object.keys(config.decorations)) {
    const icon = readFileSync('public/assets/effects/' + id + '.png')
    expect(icon.readUInt32BE(0)).toBe(0x89504e47)
    expect(icon.readUInt32BE(16)).toBe(icon.readUInt32BE(20))
    for (const locale of [zh, ja]) expect(locale.decoration).toHaveProperty(id)
  }
})
