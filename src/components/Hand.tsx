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

export default function Hand({
  result,
  revealed,
  reveal,
}: {
  result: DrawResult
  revealed?: ReadonlySet<number>
  reveal?: (index: number) => void
}) {
  const { t } = useTranslation()
  const winning = result.hand.concealed.lastIndexOf(result.context.winningTile)
  function face(tile: MahjongTile, index: number, win = false) {
    const label = tileFace(tile)
    if (reveal && !revealed?.has(index)) {
      return (
        <button
          key={index}
          className="tile back"
          type="button"
          aria-label={t('ui.flipTile', { number: index + 1 })}
          onClick={() => reveal(index)}
        >
          ◆
        </button>
      )
    }
    return (
      <span
        key={index}
        className={`tile face${win ? ' winning' : ''}`}
        aria-label={win ? `${label} · ${t('ui.winning')}` : undefined}
      >
        {label}
        {win && <small>{t('ui.winning')}</small>}
      </span>
    )
  }

  let offset = result.hand.concealed.length
  return (
    <div className="hand" aria-label={t('ui.hand')}>
      <div className="tiles">
        {result.hand.concealed.map((tile, index) =>
          face(tile, index, index === winning),
        )}
        {reveal &&
          result.hand.fixed.map((meld) =>
            meld.tiles.map((tile) => face(tile, offset++)),
          )}
      </div>
      {!reveal &&
        result.hand.fixed.map((meld, group) => (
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
              {meld.tiles.map((tile, index) => face(tile, index))}
            </div>
          </div>
        ))}
    </div>
  )
}
