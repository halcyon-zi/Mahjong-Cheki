import { get, set, del } from 'idb-keyval'
import { create } from 'zustand'
import type { Pack } from './petPack'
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
void Promise.resolve()
  .then(() => get<Pack>(key))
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
      if (pack) await set(key, pack)
      else await del(key)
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
