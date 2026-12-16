export type Wind = '1z' | '2z' | '3z' | '4z'
export type MahjongTile =
  | `${1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9}${'m' | 'p' | 's'}`
  | Wind
  | '5z'
  | '6z'
  | '7z'
export type Meld =
  | {
      kind: 'sequence' | 'triplet'
      tiles: [MahjongTile, MahjongTile, MahjongTile]
      open: boolean
    }
  | {
      kind: 'quad'
      tiles: [MahjongTile, MahjongTile, MahjongTile, MahjongTile]
      open: boolean
    }
export type HandShape =
  | { kind: 'standard'; melds: Meld[]; pair: MahjongTile }
  | { kind: 'sevenPairs'; pairs: MahjongTile[] }
  | { kind: 'orphans'; pair: MahjongTile }
// Concealed tiles include the winning tile. Only calls and declared quads are fixed.
export interface MahjongHand {
  concealed: MahjongTile[]
  fixed: Meld[]
}
export type WinEvent = 'ron' | 'tsumo' | 'haitei' | 'houtei' | 'rinshan'
export type Declaration = 'none' | 'riichi' | 'ippatsu'
export interface WinContext {
  winningTile: MahjongTile
  method: 'ron' | 'tsumo'
  seat: Wind
  round: Wind
  source: 'live' | 'discard' | 'replacement'
  last: boolean
  riichi: null | {
    tenpai: boolean
    uninterruptedFirstTurn: boolean
    tilesLeft: number
  }
  replacementQuad?: number
  firstDraw?: boolean
  furiten?: boolean
}
export type YakumanId =
  'kokushi' | 'daisangen' | 'tsuuiisou' | 'ryuuiisou' | 'chuuren' | 'daisuushii'
export type YakuId =
  | 'yakuhai'
  | 'iipeikou'
  | 'chiitoitsu'
  | 'toitoi'
  | 'sanshoku'
  | 'ittsuu'
  | 'honitsu'
  | 'shousangen'
  | 'ryanpeikou'
  | 'chinitsu'
  | YakumanId
export type StateId =
  'riichi' | 'menzenTsumo' | 'ippatsu' | 'rinshan' | 'haitei' | 'houtei'
export type YakuCategory = 'normal' | 'advanced' | 'yakuman'
export type Rarity = 'C' | 'B' | 'A' | 'SSR' | 'UR'
export interface Yaku {
  id: YakuId
  category: YakuCategory
  points: number
  weight: number
}
export interface AdditionalState {
  id: StateId
  points: number
}
export interface DrawingAsset {
  id: string
  path: string | null
}
export interface DrawingTheme {
  yakuId: YakuId
  asset: DrawingAsset
}
export interface GameConfig {
  version: 1
  yaku: Yaku[]
  states: AdditionalState[]
  pools: Record<YakuCategory, number>
  events: Record<WinEvent, number>
  declarations: Record<Declaration, number>
  thresholds: Record<Rarity, number>
  themes: DrawingTheme[]
  decorations: Record<StateId, DrawingAsset>
  template: DrawingAsset
  settings: { rounds: number; language: 'zh-CN' | 'ja-JP'; sound: boolean }
}
export interface Player {
  readonly id: string
  nickname: string
}
export interface YakumanPool {
  cycle: number
  remaining: YakumanId[]
}
export interface DrawResult {
  category: YakuCategory
  guaranteed: boolean
  readonly id: string
  playerId: string
  round: number
  yakuId: YakuId
  states: StateId[]
  hand: MahjongHand
  context: WinContext
  score: number
  rarity: Rarity
}
export interface Session {
  currentPlayerId: string
  pendingId: string | null
  readonly id: string
  name: string
  config: GameConfig
  players: Player[]
  results: DrawResult[]
  pool: YakumanPool
  status: 'active' | 'completed' | 'endedEarly'
}
export interface RankingEntry {
  nickname: string
  history: DrawResult[]
  categories: Record<YakuCategory, number>
  stateCounts: Record<StateId, number>
  highest: number
  playerId: string
  rank: number
  total: number
  drawCount: number
  yakuman?: YakumanId
}
