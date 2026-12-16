import type { GameConfig, DrawingAsset } from '@/types'
const asset = (id: string): DrawingAsset => ({ id, path: null })
export function createDefaultConfig(): GameConfig {
  const yaku: GameConfig['yaku'] = [
    { id: 'yakuhai', category: 'normal', points: 100, weight: 25 },
    { id: 'iipeikou', category: 'normal', points: 140, weight: 20 },
    { id: 'chiitoitsu', category: 'normal', points: 180, weight: 18 },
    { id: 'toitoi', category: 'normal', points: 220, weight: 15 },
    { id: 'sanshoku', category: 'normal', points: 260, weight: 12 },
    { id: 'ittsuu', category: 'normal', points: 300, weight: 10 },
    { id: 'honitsu', category: 'advanced', points: 400, weight: 40 },
    { id: 'shousangen', category: 'advanced', points: 440, weight: 27 },
    { id: 'ryanpeikou', category: 'advanced', points: 480, weight: 20 },
    { id: 'chinitsu', category: 'advanced', points: 520, weight: 13 },
    { id: 'kokushi', category: 'yakuman', points: 650, weight: 30 },
    { id: 'daisangen', category: 'yakuman', points: 650, weight: 30 },
    { id: 'tsuuiisou', category: 'yakuman', points: 700, weight: 13 },
    { id: 'ryuuiisou', category: 'yakuman', points: 700, weight: 13 },
    { id: 'chuuren', category: 'yakuman', points: 750, weight: 8 },
    { id: 'daisuushii', category: 'yakuman', points: 800, weight: 6 },
  ]
  return {
    version: 1,
    yaku,
    states: [
      { id: 'riichi', points: 5 },
      { id: 'menzenTsumo', points: 5 },
      { id: 'ippatsu', points: 10 },
      { id: 'rinshan', points: 15 },
      { id: 'haitei', points: 10 },
      { id: 'houtei', points: 10 },
    ],
    pools: { normal: 65, advanced: 25, yakuman: 10 },
    events: { ron: 45, tsumo: 40, rinshan: 5, haitei: 5, houtei: 5 },
    declarations: { none: 55, riichi: 35, ippatsu: 10 },
    thresholds: { C: 100, B: 220, A: 400, SSR: 650, UR: 750 },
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
    settings: { rounds: 3, language: 'zh-CN', sound: false },
  }
}
