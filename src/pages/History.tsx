import { Link, Navigate, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { ranking } from '@/core/scoring'
import { finishedSessions, useGame } from '@/stores/game'
import { RoundSummary } from './Result'

export function History() {
  const { t } = useTranslation()
  const sessions = finishedSessions(useGame((s) => s)).filter(
    (s) => !s.pendingId,
  )
  return (
    <section className="stack">
      <h1>{t('ui.history')}</h1>
      {!sessions.length && <p>{t('ui.empty')}</p>}
      {sessions.map((session) => (
        <Link
          className="button player"
          to={`/ranking/${session.id}`}
          key={session.id}
        >
          <strong>{session.name || t('ui.unnamed')}</strong>
          <span>
            {t(`ui.${session.status}`)} ·{' '}
            {t('ui.drawCount', { count: session.results.length })}
          </span>
        </Link>
      ))}
      <Link to="/">{t('home')}</Link>
    </section>
  )
}

export function Ranking() {
  const { t } = useTranslation()
  const { id } = useParams()
  const { current, history } = useGame((s) => s)
  const session =
    current?.id === id ? current : history.find((record) => record.id === id)
  if (!session) return <Navigate to="/history" replace />
  if (session.pendingId) return <Navigate to="/draw" replace />
  return (
    <section className="stack">
      <h1>{t('ui.ranking')}</h1>
      <p>
        {session.name || t('ui.unnamed')} · {t(`ui.${session.status}`)}
      </p>
      {ranking(session).map((player) => (
        <details key={player.playerId}>
          <summary>
            <strong>
              #{player.rank} {player.nickname}
            </strong>{' '}
            · {t('ui.points', { score: player.total })} ·{' '}
            {t('ui.drawCount', { count: player.drawCount })}
            {player.yakuman && <span> · {t(`yaku.${player.yakuman}`)}</span>}
          </summary>
          <div className="stack">
            <p>{t('ui.highest', { score: player.highest })}</p>
            {player.history.map((result) => {
              const url = `/ranking/${session.id}/round/${session.results.indexOf(result)}`
              return (
                <article className="round-card" key={result.id}>
                  <RoundSummary result={result} session={session} />
                  <div className="actions">
                    <Link to={url}>{t('ui.result')}</Link>
                    <Link to={`${url}/theme`}>{t('ui.viewTheme')}</Link>
                  </div>
                </article>
              )
            })}
          </div>
        </details>
      ))}
      <div className="actions">
        {session.status === 'active' && (
          <Link className="button" to="/players">
            {t('ui.select')}
          </Link>
        )}
        <Link className="button" to="/history">
          {t('ui.history')}
        </Link>
        <Link className="button" to="/">
          {t('home')}
        </Link>
      </div>
    </section>
  )
}
