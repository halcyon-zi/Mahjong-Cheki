import type { CSSProperties } from 'react'
import TileArt from './TileArt'
import { useTranslation } from 'react-i18next'
import type { DrawResult, MahjongTile } from '@/types'

const digits = '一二三四五六七八九'
const honors = ['東', '南', '西', '北', '白', '發', '中']

export function tileFace(tile: MahjongTile) {
  const value = Number(tile[0])
  switch (tile[1]) {
    case 'm':
      return digits[value - 1] + '萬'
    case 'p':
      return value + '筒'
    case 's':
      return value + '索'
    default:
      return honors[value - 1]!
  }
}

function order(tile: MahjongTile) {
  return 'mpsz'.indexOf(tile[1]!) * 10 + Number(tile[0])
}
export function RevealHand({
  tiles,
  shown,
  onFlip,
}: {
  tiles: MahjongTile[]
  shown: ReadonlySet<number>
  onFlip: (index: number) => void
}) {
  const { t } = useTranslation()
  return (
    <div className="hand">
      <div
        className="tiles balanced"
        style={{ '--cols': Math.ceil(tiles.length / 2) } as CSSProperties}
      >
        {tiles.map((tile, index) => {
          const open = shown.has(index)
          return (
            <button
              type="button"
              key={index}
              className={open ? 'tile flip opened' : 'tile flip'}
              disabled={open}
              aria-label={
                open ? tileFace(tile) : t('ui.flipTile', { number: index + 1 })
              }
              onClick={() => onFlip(index)}
            >
              <span className="tile back">
                <span className="coffee-bean" aria-hidden="true" />
              </span>
              {open && (
                <span className="tile face">
                  <TileArt tile={tile} />
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
export default function Hand({
  result,
}: {
  result: Pick<DrawResult, 'hand' | 'context'>
}) {
  const { t } = useTranslation()
  const sorted = [...result.hand.concealed].sort((a, b) => order(a) - order(b))
  const winning = sorted.lastIndexOf(result.context.winningTile)
  function face(tile: MahjongTile, index: number, win = false) {
    const label = tileFace(tile)
    return (
      <span
        key={index}
        role="img"
        className={win ? 'tile face winning' : 'tile face'}
        aria-label={win ? label + ' · ' + t('ui.winning') : label}
      >
        <TileArt tile={tile} />
        {win && <small>{t('ui.winning')}</small>}
      </span>
    )
  }
  return (
    <div className="hand" aria-label={t('ui.hand')}>
      <div
        className="tiles balanced"
        style={
          {
            '--cols':
              sorted.length <= 7 ? sorted.length : Math.ceil(sorted.length / 2),
          } as CSSProperties
        }
      >
        {sorted.map((tile, index) => face(tile, index, index === winning))}
      </div>
      {result.hand.fixed.map((meld, group) => (
        <div className="meld" key={group}>
          <small>
            {t(
              meld.kind === 'quad'
                ? meld.open
                  ? 'ui.openQuad'
                  : 'ui.closedQuad'
                : 'ui.openMeld',
            )}
          </small>
          <div className="tiles">
            {[...meld.tiles]
              .sort((a, b) => order(a) - order(b))
              .map((tile, index) => face(tile, index))}
          </div>
        </div>
      ))}
    </div>
  )
}
