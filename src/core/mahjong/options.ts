import type { GameConfig, StateId, WinEvent, YakuId } from '@/types'
// Combine independent groups in log space, then rescale only eligible pairs.
export function legalOptions(c: GameConfig, id: YakuId) {
  const options: {
    states: StateId[]
    method: 'ron' | 'tsumo'
    weight: number
  }[] = []
  for (const event of Object.keys(c.events) as WinEvent[]) {
    const w = c.events[event]
    const kan = event === 'rinshan'
    if (
      !w ||
      (kan && ['chiitoitsu', 'kokushi', 'chuuren', 'ryanpeikou'].includes(id))
    )
      continue
    const self = event !== 'ron' && event !== 'houtei'
    const openOnly =
      self &&
      (id === 'toitoi' || id === 'daisuushii' || (kan && id === 'tsuuiisou'))
    for (const [decl, d] of Object.entries(c.declarations)) {
      if (
        !d ||
        ((kan || event === 'houtei') && decl === 'ippatsu') ||
        (openOnly && decl !== 'none')
      )
        continue
      const states: StateId[] = []
      if (decl !== 'none') states.push('riichi')
      if (decl === 'ippatsu') states.push('ippatsu')
      if (self && !openOnly) states.push('menzenTsumo')
      if (event !== 'ron' && event !== 'tsumo') states.push(event)
      options.push({
        states,
        method: self ? 'tsumo' : 'ron',
        weight: Math.log(w) + Math.log(d),
      })
    }
  }
  const max = Math.max(...options.map((o) => o.weight))
  for (const option of options) option.weight = Math.exp(option.weight - max)
  return options
}
