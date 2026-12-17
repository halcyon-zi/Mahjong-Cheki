import type { GameConfig, DrawingAsset } from '@/types'
const asset = (id: string): DrawingAsset => ({ id, path: null })
export function createDefaultConfig(): GameConfig {
  const yaku: GameConfig['yaku'] = [
    { id: 'yakuhai', category: 'normal', points: 100, weight: 20 },
    { id: 'iipeikou', category: 'normal', points: 235, weight: 19 },
    { id: 'chiitoitsu', category: 'normal', points: 380, weight: 18 },
    { id: 'toitoi', category: 'normal', points: 540, weight: 16 },
    { id: 'sanshoku', category: 'normal', points: 715, weight: 15 },
    { id: 'ittsuu', category: 'normal', points: 900, weight: 12 },
    { id: 'honitsu', category: 'advanced', points: 1100, weight: 32 },
    { id: 'shousangen', category: 'advanced', points: 1280, weight: 27 },
    { id: 'ryanpeikou', category: 'advanced', points: 1470, weight: 23 },
    { id: 'chinitsu', category: 'advanced', points: 1680, weight: 18 },
    { id: 'kokushi', category: 'yakuman', points: 1900, weight: 1 },
    { id: 'daisangen', category: 'yakuman', points: 1900, weight: 1 },
    { id: 'tsuuiisou', category: 'yakuman', points: 2010, weight: 1 },
    { id: 'ryuuiisou', category: 'yakuman', points: 2010, weight: 1 },
    { id: 'chuuren', category: 'yakuman', points: 2120, weight: 1 },
    { id: 'daisuushii', category: 'yakuman', points: 2230, weight: 1 },
  ]
  return {
    version: 1,
    yaku,
    states: [
      { id: 'riichi', points: 20 },
      { id: 'menzenTsumo', points: 15 },
      { id: 'ippatsu', points: 25 },
      { id: 'rinshan', points: 65 },
      { id: 'haitei', points: 40 },
      { id: 'houtei', points: 50 },
    ],
    pools: { normal: 59, advanced: 29, yakuman: 12 },
    events: { ron: 37, tsumo: 36, rinshan: 7, haitei: 10, houtei: 10 },
    declarations: { none: 45, riichi: 38, ippatsu: 17 },
    thresholds: { C: 100, B: 540, A: 1100, SSR: 1900, UR: 2120 },
    themes: yaku.map(({ id }) => ({ yakuId: id, asset: asset('theme-' + id) })),
    decorations: {
      riichi: asset('effect-riichi'),
      menzenTsumo: asset('effect-menzenTsumo'),
      ippatsu: asset('effect-ippatsu'),
      rinshan: asset('effect-rinshan'),
      haitei: asset('effect-haitei'),
      houtei: asset('effect-houtei'),
    },
    template: asset('template'),
    settings: { rounds: 5, language: 'zh-CN', sound: false },
  }
}
