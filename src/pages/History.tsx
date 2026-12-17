import { GradeArt } from '@/components/GradeArt'
import { useRef } from 'react'
import Pet from '@/components/Pet'
import Avatar from '@/components/Avatar'
import { Link, Navigate, useParams, useLocation } from 'react-router'
import { useTranslation } from 'react-i18next'
import { ranking } from '@/core/scoring'
import { finishedSessions, useGame } from '@/stores/game'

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
    </section>
  )
}

export function Ranking() {
  const { t } = useTranslation()
  const board = useRef<HTMLElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  function toTop() {
    title.current?.focus({ preventScroll: true })
    window.scrollTo({ top: 0 })
  }
  const { id } = useParams()
  const { state } = useLocation()
  const { current, history, paused } = useGame((s) => s)
  const session =
    current?.id === id
      ? current
      : [...history, ...paused].find((record) => record.id === id)
  if (!session) return <Navigate to="/history" replace />
  const hidden = !!session.pendingId && state?.revealedId !== session.pendingId
  const rows = ranking(session, hidden)
  const leader = rows.find((p) => p.rank === 1 && p.drawCount > 0)
  return (
    <section ref={board} className="stack standings">
      <h1 ref={title} tabIndex={-1}>
        <span aria-hidden="true">🏆 </span>
        {t('ui.ranking')}
      </h1>
      <p>
        {session.name || t('ui.unnamed')} · {t(`ui.${session.status}`)}
      </p>
      {hidden && <p>{t('ui.hidden')}</p>}
      <Pet name={leader?.nickname} mood="proud" />
      <div className="rank-tools">
        <button
          onClick={() => {
            board.current
              ?.querySelectorAll<HTMLDetailsElement>(':scope > details[open]')
              .forEach((row) => {
                row.open = false
              })
            toTop()
          }}
        >
          {t('feedback.fold')}
        </button>
        <button onClick={toTop}>↑ {t('feedback.top')}</button>
      </div>
      {rows.map((player) => (
        <details key={player.playerId}>
          <summary>
            <strong>
              {player.rank <= 3 ? (
                <span aria-hidden="true">
                  {['🥇', '🥈', '🥉'][player.rank - 1]}{' '}
                </span>
              ) : null}
              #{player.rank}{' '}
              <Avatar
                name={player.nickname}
                mood={
                  player.rank === 1 && player.drawCount ? 'proud' : 'default'
                }
                index={session.players.findIndex(
                  (p) => p.id === player.playerId,
                )}
              />{' '}
              {player.nickname}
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
                  <div className="round-line">
                    <span>{t('ui.round', { number: result.round })}</span>
                    <strong>{t('yaku.' + result.yakuId)}</strong>
                    <b>
                      <GradeArt grade={result.rarity} /> ·{' '}
                      {t('ui.points', { score: result.score })}
                    </b>
                  </div>
                  {result.states.length > 0 && (
                    <small>
                      {result.states.map((id) => t('state.' + id)).join(' · ')}
                    </small>
                  )}
                  <div className="actions">
                    <Link state={state} to={url}>
                      {t('ui.result')}
                    </Link>
                    <Link state={state} to={`${url}/theme`}>
                      {t('ui.viewTheme')}
                    </Link>
                  </div>
                </article>
              )
            })}
          </div>
        </details>
      ))}
      <div className="actions">
        {session === current && (
          <Link
            className="button"
            state={state}
            to={session.pendingId && !hidden ? '/result' : '/players'}
          >
            {t('ui.resume')}
          </Link>
        )}
        <Link className="button" to="/history">
          {t('ui.history')}
        </Link>
      </div>
    </section>
  )
}
