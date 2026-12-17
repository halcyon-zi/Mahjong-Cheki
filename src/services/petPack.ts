import { unzipSync, strFromU8 } from 'fflate'

export type Character = {
  id: string
  nicknames: string[]
  centers: number[]
  image: Blob
}
export type Pack = { name: string; characters: Character[]; enabled: boolean }

function check(ok: unknown): asserts ok {
  if (!ok) throw Error('Invalid pet pack')
}
function label(value: unknown): string {
  check(typeof value === 'string' && value.trim() && value.length <= 80)
  return value.trim()
}
export function validateNames(characters: { nicknames: string[] }[]) {
  const seen = new Set<string>()
  for (const c of characters) {
    check(Array.isArray(c.nicknames) && c.nicknames.length > 0)
    for (const name of c.nicknames) {
      const key = label(name)
      check(!seen.has(key))
      seen.add(key)
    }
  }
}

const limit = 32 * 1024 * 1024
export async function readPack(file: Blob): Promise<Pack> {
  check(file.size <= limit)
  const paths = new Set<string>()
  let total = 0
  const files = unzipSync(new Uint8Array(await file.arrayBuffer()), {
    filter(entry) {
      const path = entry.name.replaceAll('\\', '/')
      if (path.endsWith('/')) return false
      check(
        entry.name === path &&
          !paths.has(path) &&
          (path === 'config.json' || /^characters\/[\w-]+\.png$/.test(path)),
      )
      paths.add(path)
      total += entry.originalSize
      check(
        total <= limit &&
          entry.originalSize <= (path === 'config.json' ? 65536 : 5242880),
      )
      return true
    },
  })
  const json = files['config.json']
  check(json)
  const data: unknown = JSON.parse(strFromU8(json))
  check(
    data &&
      typeof data === 'object' &&
      'version' in data &&
      data.version === 1 &&
      'name' in data &&
      'characters' in data &&
      Array.isArray(data.characters) &&
      data.characters.length &&
      data.characters.length <= 24,
  )
  const characters: Character[] = []
  const ids = new Set<string>()
  for (const item of data.characters as unknown[]) {
    check(
      item &&
        typeof item === 'object' &&
        'id' in item &&
        'image' in item &&
        'centers' in item &&
        'nicknames' in item &&
        Array.isArray(item.nicknames),
    )
    const id = label(item.id)
    check(!ids.has(id))
    ids.add(id)
    const centers: unknown[] = Array.isArray(item.centers) ? item.centers : []
    check(
      centers.length === 5 &&
        centers.every(
          (x, i) =>
            typeof x === 'number' &&
            Number.isInteger(x) &&
            x >= 208 &&
            x <= 1964 &&
            (!i || x > Number(centers[i - 1])),
        ),
    )
    const bytes = files[label(item.image)]
    check(bytes && item.image !== 'config.json' && bytes.length >= 24)
    const header = new DataView(bytes.buffer, bytes.byteOffset, 24)
    check(
      header.getUint32(0) === 0x89504e47 &&
        header.getUint32(16) === 2172 &&
        header.getUint32(20) === 724,
    )
    const image = new Blob([new Uint8Array(bytes)], { type: 'image/png' })
    const bitmap = await createImageBitmap(image)
    bitmap.close()
    characters.push({
      id,
      centers: centers.map(Number),
      nicknames: item.nicknames.map(label),
      image,
    })
  }
  validateNames(characters)
  return { name: label(data.name), characters, enabled: true }
}
