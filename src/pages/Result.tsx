import { useState } from 'react'
import {
  Link,
  Navigate,
  useLocation,
  useParams,
} from 'react-router'
import { useTranslation } from 'react-i18next'
import Hand from '@/components/Hand'
import { validateHand } from '@/core/mahjong'
import { pendingResult, playerStats } from '@/core/session'
import { useGame } from '@/stores/game'
import type { DrawResult, Session, YakuId } from '@/types'

const motifs: Record<YakuId, string> = {
  yakuhai: '東　白　中',
  iipeikou: '♡　♡',
  chiitoitsu: '♡♡　☆☆　◇◇　○○　✿✿　□□　△△',
  toitoi: '♡♡♡　☆☆☆　◇◇◇　○○○',
  sanshoku: '♥　♡　♥',
  ittsuu: '〰　〰　〰',
  honitsu: '●　東',
  shousangen: '白　發　中',
  ryanpeikou: '♡　♡　☆　☆',
  chinitsu: '●　●　●',
  kokushi: '♕　☆',
  daisangen: '白　發　中',
  tsuuiisou: '東　南　西　北',
  ryuuiisou: '♣　♧',
  chuuren: '✿　◇　✿',
  daisuushii: '東　南　西　北',
}

export function RoundSummary({
  result,
  session,
}: {
  result: DrawResult
  session: Session
}) {
  const { t } = useTranslation()
  return (
    <>
      <p>
        {t('ui.round', { number: result.round })} · {t(`ui.${result.category}`)}
      </p>
      <h2>{t(`yaku.${result.yakuId}`)}</h2>
      <p className="score">
        {t('ui.points', { score: result.score })} · {result.rarity}
      </p>
      <p>
        {t('ui.base')}{' '}
        {session.config.yaku.find((y) => y.id === result.yakuId)?.points}
      </p>
      <p>{t('ui.states')}</p>
      {result.states.length ? (
        <ul className="tags">
          {result.states.map((state) => (
            <li key={state}>
              {t(`state.${state}`)} +
              {session.config.states.find((item) => item.id === state)?.points}
            </li>
          ))}
        </ul>
      ) : (
        <p>{t('ui.none')}</p>
      )}
    </>
  )
}

function MahjongDetails({ result }: { result: DrawResult }) {
  const { t } = useTranslation()
  const report = validateHand(
    result.hand,
    result.context,
    result.states,
    result.yakuId,
  )
  const other = new Set(
    report.interpretations
      .flatMap((item) => item.yaku)
      .filter((yaku) => yaku !== result.yakuId),
  )
  return (
    <details>
      <summary>{t('ui.details')}</summary>
      <p>{t(result.context.method === 'ron' ? 'ui.ron' : 'ui.tsumo')}</p>
      <p>
        {t('ui.otherYaku')}{' '}
        {Array.from(other, (id) => t(`yaku.${id}`)).join(' / ') || t('ui.none')}
      </p>
    </details>
  )
}

export default function Result({ theme = false }: { theme?: boolean }) {
  const { t } = useTranslation()
  const { id, index } = useParams()
  const location = useLocation()
  const [error, setError] = useState(false)
  const [destination, setDestination] = useState<string>()
  const { current, history, acknowledge } = useGame((s) => s)
  if (destination) return <Navigate to={destination} replace />
  const live = id === undefined
  const session =
    live || current?.id === id ? current : history.find((s) => s.id === id)
  if (!session) return <Navigate to={live ? '/players' : '/history'} replace />
  if (!live && session.pendingId) return <Navigate to="/draw" replace />
  const result = live ? pendingResult(session) : session.results[Number(index)]
  if (!result)
    return (
      <Navigate to={live ? '/players' : `/ranking/${session.id}`} replace />
    )
  if (live && location.state?.revealedId !== result.id)
    return <Navigate to="/draw" replace />
  const resultPath = live ? '/result' : `/ranking/${session.id}/round/${index}`
  const player = session.players.find((p) => p.id === result.playerId)!
  const done = session.status !== 'active'
  const next = !done && playerStats(session, player.id).remaining > 0
  const ranked = `/ranking/${session.id}`

  function continueGame(path: string) {
    if (!result) return
    try {
      setDestination(path)
      acknowledge(result.id)
    } catch {
      setDestination(undefined)
      setError(true)
    }
  }

  return (
    <section className={`stack${theme ? ' theme' : ''}`}>
      <h1>{t(theme ? 'ui.themeTitle' : 'ui.result')}</h1>
      <p>{player.nickname}</p>
      {theme ? (
        <>
          <h2>
            {t(`yaku.${result.yakuId}`)} · {t(`theme.${result.yakuId}`)}
          </h2>
          <p>{t(`guide.${result.yakuId}`)}</p>
          <figure className="theme-card">
            <div aria-hidden="true">{motifs[result.yakuId]}</div>
            <figcaption>{t(`theme.${result.yakuId}`)}</figcaption>
          </figure>
          {result.states.length > 0 && (
            <ul className="tags">
              {result.states.map((state) => (
                <li key={state}>{t(`decoration.${state}`)}</li>
              ))}
            </ul>
          )}
          <Link className="button" to={resultPath} state={location.state}>
            {t('ui.result')}
          </Link>
        </>
      ) : (
        <>
          <Hand result={result} />
          <RoundSummary result={result} session={session} />
          <MahjongDetails result={result} />
          <Link
            className="button primary"
            to={`${resultPath}/theme`}
            state={location.state}
          >
            {t('ui.viewTheme')}
          </Link>
        </>
      )}
      {error && <p role="alert">{t('ui.actionError')}</p>}
      {live ? (
        <div className="actions">
          {next && (
            <button className="primary" onClick={() => continueGame('/draw')}>
              {t('ui.next')}
            </button>
          )}
          <button onClick={() => continueGame(done ? ranked : '/players')}>
            {t(done ? 'ui.ranking' : 'ui.switch')}
          </button>
        </div>
      ) : (
        <Link to={ranked}>{t('ui.ranking')}</Link>
      )}
    </section>
  )
}
