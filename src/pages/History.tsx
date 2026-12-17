import { GradeArt } from '@/components/GradeArt'
import { useLayoutEffect, useRef } from 'react'
import type { Session } from '@/types'
import CafeIcon from '@/components/CafeIcon'
import Pet from '@/components/Pet'
import Avatar from '@/components/Avatar'
import { Link, Navigate, useParams, useLocation } from 'react-router'
import { useTranslation } from 'react-i18next'
import { ranking } from '@/core/scoring'
import { finishedSessions, useGame } from '@/stores/game'

function SessionCard({ session }: { session: Session }) {
  const { t } = useTranslation()
  const leaders = ranking(session).filter(
    (row) => row.rank === 1 && row.drawCount > 0,
  )
  const best = leaders[0]
  const cover = best?.history.find((r) => r.score === best.highest)
  return (
    <Link
      className="session-card"
      to={'/ranking/' + session.id}
      data-status={session.status}
    >
      <span className="session-photo">
        <img
          loading="lazy"
          alt=""
          src={
            cover
              ? import.meta.env.BASE_URL +
                'assets/themes/' +
                cover.yakuId +
                '.jpg'
              : import.meta.env.BASE_URL + 'lucky.svg'
          }
        />
      </span>
      <span className="session-copy">
        <strong>{session.name || t('ui.unnamed')}</strong>
        <span className="session-meta">
          <b>{t('ui.' + session.status)}</b>
          <span>{t('ui.people', { count: session.players.length })}</span>
          <span>{t('ui.drawCount', { count: session.results.length })}</span>
        </span>
        {best && (
          <span className="session-leaders">
            <span className="session-score">
              <CafeIcon name="cup" />
              {t(
                session.status === 'endedEarly'
                  ? 'ui.leading'
                  : leaders.length > 1
                    ? 'ui.sharedWin'
                    : 'ui.winner',
              )}{' '}
              · {t('ui.points', { score: best.total })}
            </span>
            {leaders.map((row) => (
              <span key={row.playerId}>
                <Avatar
                  index={session.players.findIndex(
                    (p) => p.id === row.playerId,
                  )}
                  name={row.nickname}
                  mood="proud"
                />
                {row.nickname}
              </span>
            ))}
          </span>
        )}
      </span>
    </Link>
  )
}
export function History() {
  const { t } = useTranslation()
  const sessions = finishedSessions(useGame((s) => s)).filter(
    (s) => !s.pendingId,
  )
  return (
    <section className="stack archive-page">
      <h1>
        {t('ui.history')}{' '}
        <small>{t('ui.sessionCount', { count: sessions.length })}</small>
      </h1>
      {!sessions.length && <p>{t('ui.empty')}</p>}
      {sessions.map((session) => (
        <SessionCard session={session} key={session.id} />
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
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [id])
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
      <div className="rank-heading">
        <Pet name={leader?.nickname} mood="proud" />
        <div>
          <h1 ref={title} tabIndex={-1}>
            <span aria-hidden="true">🏆 </span>
            {t('ui.ranking')}
          </h1>
          <p>
            {session.name || t('ui.unnamed')} · {t(`ui.${session.status}`)}
          </p>
        </div>
      </div>
      {hidden && <p>{t('ui.hidden')}</p>}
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
        <details
          key={player.playerId}
          data-place={player.drawCount ? player.rank : undefined}
        >
          <summary>
            <span className="place">
              {player.rank === 1 && player.drawCount > 0 && (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 32 22"
                  width="23"
                  fill="currentColor"
                >
                  <path d="M2 5l8 6 6-10 6 10 8-6-4 13H6zM6 20h20v2H6z" />
                </svg>
              )}
              #{player.rank}
            </span>
            <Avatar
              name={player.nickname}
              mood={player.rank === 1 && player.drawCount ? 'proud' : 'default'}
              index={session.players.findIndex((p) => p.id === player.playerId)}
            />
            <span className="rank-person">
              <strong>{player.nickname}</strong>
              <small>{t('ui.drawCount', { count: player.drawCount })}</small>
            </span>
            <span className="rank-score">
              <b>{t('ui.points', { score: player.total })}</b>
              {player.yakuman && <small>{t('yaku.' + player.yakuman)}</small>}
            </span>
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
