import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

it('ships all 34 distinct mahjong faces at the same size', () => {
  const faces = new Set<string>()
  for (const suit of 'mpsz') {
    for (let n = 1; n <= (suit === 'z' ? 7 : 9); n++) {
      const png = readFileSync(`public/assets/tiles/faces/${n}${suit}.png`)
      expect(png.readUInt32BE(0)).toBe(0x89504e47)
      expect(png.readUInt32BE(16)).toBe(192)
      expect(png.readUInt32BE(20)).toBe(272)
      faces.add(png.toString('base64'))
    }
  }
  expect(faces.size).toBe(34)
})
