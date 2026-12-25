import { get, set } from 'idb-keyval'
import { create } from 'zustand'
import { readPack, type Pack } from './petPack'
const key = 'mahjong-cheki-pets-v1'
function display(pack?: Pack) {
  const entries =
    pack?.characters.map((c) => ({
      ...c,
      url: URL.createObjectURL(c.image),
    })) ?? []
  return { pack, entries, busy: false, error: false }
}
export const usePets = create(() => ({ ...display(), busy: true }))
export async function defaultPets() {
  const response = await fetch(
    import.meta.env.BASE_URL + 'assets/default-pets.zip',
  )
  if (!response.ok) throw Error('Missing default pets')
  return readPack(await response.blob())
}

// Missing key means first use. Explicit null preserves removal across reloads.
async function initialPets() {
  const saved = await get<Pack | null>(key)
  return saved === undefined ? defaultPets() : (saved ?? undefined)
}
void initialPets()
  .then((pack) => usePets.setState(display(pack)))
  .catch(() => usePets.setState({ busy: false, error: true }))

export async function savePets(load: () => Promise<Pack | undefined>) {
  const old = usePets.getState()
  if (old.busy) return
  usePets.setState({ busy: true, error: false })
  try {
    const pack = await load()
    const next = display(pack)
    try {
      await set(key, pack ?? null)
    } catch (error) {
      next.entries.forEach((c) => URL.revokeObjectURL(c.url))
      throw error
    }
    usePets.setState(next)
    old.entries.forEach((c) => URL.revokeObjectURL(c.url))
  } catch {
    usePets.setState({ busy: false, error: true })
  }
}
