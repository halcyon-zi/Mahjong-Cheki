import { useTranslation } from 'react-i18next'
import type { DrawResult, Session, StateId, YakumanId } from '@/types'

const symbols: Record<StateId, string> = {
  riichi: '●',
  menzenTsumo: '✋',
  ippatsu: 'ϟ',
  rinshan: '✿',
  haitei: '☾',
  houtei: '🐟',
}
const crests: Record<YakumanId, string> = {
  kokushi: '✦'.repeat(13),
  daisangen: '白發中',
  tsuuiisou: '東南西北白發中',
  ryuuiisou: '❧❧❧❧❧',
  chuuren: '✿'.repeat(9),
  daisuushii: '東南西北',
}

export function Crest({ id }: { id: DrawResult['yakuId'] }) {
  if (!(id in crests)) return null
  const letters = Array.from(crests[id as YakumanId])
  return (
    <div aria-hidden="true" className="crest" data-kind={id}>
      {letters.map((letter, i) => (
        <i
          key={i}
          style={{
            animationDelay: 1410 + i * 48 + 'ms',
            rotate:
              id === 'kokushi' ? (i * 360) / letters.length + 'deg' : undefined,
          }}
        >
          {letter}
        </i>
      ))}
    </div>
  )
}

export function LuckyTime({
  states,
  config,
  live = false,
}: {
  states: StateId[]
  config: Session['config']
  live?: boolean
}) {
  const { t } = useTranslation()
  if (!states.length) return null
  return (
    <div className="lucky" data-playing={live}>
      <strong>✦ {t('luck.time')} ✦</strong>
      <ul>
        {states.map((id, index) => (
          <li
            key={id}
            data-event={id}
            style={{ animationDelay: 2230 + index * 360 + 'ms' }}
          >
            <i aria-hidden="true">{symbols[id]}</i>
            <span>
              <b>{t('state.' + id)}</b>
              <small>{t('bonus.' + id)}</small>
            </span>
            <strong>+{config.states.find((s) => s.id === id)!.points}</strong>
          </li>
        ))}
      </ul>
    </div>
  )
}
