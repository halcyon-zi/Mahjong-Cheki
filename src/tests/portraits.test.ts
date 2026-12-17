import { expect, it } from 'vitest'
import { existsSync } from 'node:fs'
import { portrait } from '@/components/portraits'
it('matches registered names and resolves five distinct frames', () => {
  const files = new Set<string>()
  for (const name of ['布丁', '草莓', '酱酱', '小埋', '小羊驼', '小右']) {
    const image = portrait(name)!.backgroundImage
    expect(existsSync('public' + image.slice(4, -1))).toBe(true)
    files.add(image)
    expect(portrait(' ' + name + ' ')).toEqual(portrait(name))
    const moods = ['default', 'happy', 'expect', 'excited', 'proud'] as const
    expect(
      new Set(moods.map((m) => portrait(name, m)?.backgroundPosition)).size,
    ).toBe(5)
  }
  expect(files.size).toBe(6)
  for (const unknown of ['', '布丁酱', '小羊', 'constructor'])
    expect(portrait(unknown)).toBeUndefined()
})
