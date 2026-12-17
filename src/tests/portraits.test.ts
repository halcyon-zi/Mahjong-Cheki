import { expect, it } from 'vitest'
import { portrait } from '@/components/portraits'
import { readPack, validateNames } from '@/services/petPack'
import { zipSync, strToU8 } from 'fflate'
it('uses five distinct frames and falls back without a match', () => {
  const c = { url: 'blob:test', centers: [220, 650, 1080, 1510, 1940] }
  const moods = ['default', 'happy', 'expect', 'excited', 'proud'] as const
  expect(
    new Set(moods.map((m) => portrait(c, m)?.backgroundPosition)).size,
  ).toBe(5)
  expect(portrait(undefined)).toBeUndefined()
})
it('rejects blank or ambiguous aliases', () => {
  for (const nicknames of [[], [' '], ['A', ' A ']])
    expect(() => validateNames([{ nicknames }])).toThrow()
  expect(() =>
    validateNames([{ nicknames: ['A'] }, { nicknames: ['A'] }]),
  ).toThrow()
  validateNames([{ nicknames: ['A', 'B'] }])
})
it('rejects malformed archives and missing sheets', async () => {
  for (const files of [
    {},
    {
      'config.json': strToU8(
        JSON.stringify({
          version: 1,
          name: 'test',
          characters: [
            {
              id: 'a',
              image: 'characters/a.png',
              nicknames: ['A'],
              centers: [220, 650, 1080, 1510, 1940],
            },
          ],
        }),
      ),
    },
  ] as Record<string, Uint8Array>[])
    await expect(
      readPack(new Blob([new Uint8Array(zipSync(files))])),
    ).rejects.toThrow()
})
