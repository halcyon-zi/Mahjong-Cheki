import { GradeArt } from '@/components/GradeArt'
import { playSound } from '@/services/audio'
import Pet from '@/components/Pet'
import { resultMood } from '@/components/portraits'
import Ceremony from './Ceremony'
import type { ReactNode } from 'react'
import Avatar from '@/components/Avatar'
import { useState } from 'react'
import { Navigate, useLocation, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import TileArt from '@/components/TileArt'
import Hand, { tileFace } from '@/components/Hand'
import { validateHand } from '@/core/mahjong'
import { pendingResult, playerStats } from '@/core/session'
import { useGame } from '@/stores/game'
import type { DrawResult, Session, MahjongTile } from '@/types'

import DrawingGuide from '@/components/DrawingGuide'

function MahjongDetails({
  result,
  session,
}: {
  result: DrawResult
  session: Session
}) {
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

  const shape = report.interpretations.find((item) =>
    item.yaku.includes(result.yakuId),
  )?.shape
  function group(kind: string, tiles: MahjongTile[], index: number) {
    return (
      <div key={index} className="example">
        <div>
          {tiles.map((tile, i) => (
            <span key={i} role="img" aria-label={tileFace(tile)}>
              <TileArt tile={tile} />
            </span>
          ))}
        </div>
        {t('rules.' + kind)}
      </div>
    )
  }
  const { method, seat, round } = result.context
  return (
    <details className="lesson">
      <summary>🀄 {t('ui.details')}</summary>
      <div className="stack">
        <article>
          <small>
            ✦ {t('rules.main')} · {t('rules.why')}
          </small>
          <h2>{t('yaku.' + result.yakuId)}</h2>
          <p>
            {t('ui.base')}{' '}
            {session.config.yaku.find((y) => y.id === result.yakuId)?.points}
          </p>
          <p>{t('story.' + result.yakuId)}</p>
          <p>{t('rules.' + result.yakuId)}</p>
          <div className="context">
            <strong>
              {t('ui.' + method)} · {t('rules.' + method)}
            </strong>
            <span>
              {t('rules.wind')} {tileFace(round)} · {t('rules.seat')}{' '}
              {tileFace(seat)}
            </span>
          </div>
        </article>
        {shape && (
          <article>
            <h2>{t('rules.groups')}</h2>
            <div className="examples">
              {shape.kind === 'sevenPairs' ? (
                shape.pairs.map((tile, i) => group('pair', [tile, tile], i))
              ) : (
                <>
                  {shape.kind === 'standard'
                    ? shape.melds.map((meld, i) =>
                        group(meld.kind, [...meld.tiles].sort(), i),
                      )
                    : group(
                        'orphans',
                        result.hand.concealed.filter(
                          (tile) => tile !== shape.pair,
                        ),
                        0,
                      )}
                  {group('pair', [shape.pair, shape.pair], 5)}
                </>
              )}
            </div>
          </article>
        )}
        {result.states.length > 0 && (
          <article>
            <h2>✿ {t('rules.bonus')}</h2>
            {result.states.map((state) => (
              <div key={state} className="reason">
                <strong>{t('state.' + state)}</strong>
                <p>{t('rules.' + state)}</p>
              </div>
            ))}
          </article>
        )}
        {other.size > 0 && (
          <article>
            <h2>{t('ui.otherYaku')}</h2>
            <p>{Array.from(other, (id) => t('yaku.' + id)).join(' · ')}</p>
            <small>{t('rules.extra')}</small>
          </article>
        )}
      </div>
    </details>
  )
}

function RoundBody({
  session,
  result,
  live = false,
  children,
  theme = false,
}: {
  session: Session
  result: DrawResult
  children?: ReactNode
  live?: boolean
  theme?: boolean
}) {
  return (
    <>
      <Ceremony live={live} result={result} config={session.config}>
        <Hand result={result} />
      </Ceremony>
      {children}
      <MahjongDetails result={result} session={session} />
      <DrawingGuide
        key={result.id}
        result={result}
        config={session.config}
        initial={theme}
      />
    </>
  )
}

export function PlayerSummary() {
  const { t } = useTranslation()
  const { playerId } = useParams()
  const { state } = useLocation()
  const { current, acknowledge, finish } = useGame((s) => s)
  const [error, setError] = useState(false)
  const [destination, setDestination] = useState<string>()
  if (destination) return <Navigate to={destination} replace />
  const player = current?.players.find((p) => p.id === playerId)
  if (!current || !player || playerStats(current, player.id).remaining)
    return <Navigate to="/players" replace />
  const session = current
  const pending = pendingResult(session)
  if (
    pending &&
    (pending.playerId !== player.id || pending.id !== state?.revealedId)
  )
    return <Navigate to="/draw" replace />
  const rounds = session.results
    .filter((r) => r.playerId === player.id)
    .reverse()
  function proceed(path: string) {
    const end = path.startsWith('/ranking/')
    if (
      end &&
      session.status === 'active' &&
      !window.confirm(t('ui.confirmEnd'))
    )
      return
    try {
      setDestination(path)
      if (end) finish(pending?.id)
      else if (pending) acknowledge(pending.id)
    } catch {
      setDestination(undefined)
      setError(true)
    }
  }
  return (
    <section className="stack celebration recap">
      <h1>
        <Pet
          name={player.nickname}
          mood={rounds[0] ? resultMood(rounds[0]) : 'default'}
        />
        <Avatar
          name={player.nickname}
          index={session.players.indexOf(player)}
        />{' '}
        {player.nickname}
      </h1>
      {rounds.map((round, i) =>
        i === 0 ? (
          <RoundBody
            key={round.id}
            result={round}
            session={session}
            live={!!pending && !!state?.play}
          >
            {' '}
            {error && <p role="alert">{t('ui.actionError')}</p>}
            <div className="actions">
              {session.status === 'active' ? (
                <button className="primary" onClick={() => proceed('/players')}>
                  {t('ui.nextPlayer')}
                </button>
              ) : (
                <button
                  className="primary"
                  onClick={() => proceed('/players?add')}
                >
                  ＋ {t('ui.addNext')}
                </button>
              )}
              <button onClick={() => proceed('/ranking/' + session.id)}>
                {t(session.status === 'active' ? 'ui.end' : 'ui.finish')}
              </button>
            </div>
          </RoundBody>
        ) : (
          <details key={round.id} className="prior">
            <summary>
              {t('ui.round', { number: round.round })} ·{' '}
              {t('yaku.' + round.yakuId)} · <GradeArt grade={round.rarity} /> ·{' '}
              {t('ui.points', { score: round.score })}
            </summary>
            <div className="stack">
              <RoundBody result={round} session={session} />
            </div>
          </details>
        ),
      )}
    </section>
  )
}
export default function Result({ theme = false }: { theme?: boolean }) {
  const { t } = useTranslation()
  const { id, index } = useParams()
  const location = useLocation()
  const [error, setError] = useState(false)
  const [destination, setDestination] = useState<string>()
  const { current, history, paused, nextRound } = useGame((s) => s)
  if (destination) return <Navigate to={destination} replace />
  const live = id === undefined
  const session =
    live || current?.id === id
      ? current
      : [...history, ...paused].find((s) => s.id === id)
  if (!session) return <Navigate to={live ? '/players' : '/history'} replace />

  const result = live ? pendingResult(session) : session.results[Number(index)]
  if (!result)
    return (
      <Navigate to={live ? '/players' : `/ranking/${session.id}`} replace />
    )
  if (
    (live || session.pendingId === result.id) &&
    location.state?.revealedId !== result.id
  )
    return <Navigate to="/draw" replace />
  const player = session.players.find((p) => p.id === result.playerId)!
  const stats = playerStats(session, player.id)
  if (live && !stats.remaining)
    return (
      <Navigate to={'/player/' + player.id} state={location.state} replace />
    )
  function continueGame() {
    if (!result) return
    try {
      setDestination('/draw')
      nextRound(result.id)
      playSound('draw')
    } catch {
      setDestination(undefined)
      setError(true)
    }
  }

  return (
    <section className="stack celebration">
      <h1>
        <Pet name={player.nickname} mood={resultMood(result)} />
        <Avatar
          name={player.nickname}
          index={session.players.indexOf(player)}
        />{' '}
        {player.nickname}
      </h1>
      <RoundBody
        session={session}
        result={result}
        live={live && !!location.state?.play}
        theme={theme}
      >
        {' '}
        {error && <p role="alert">{t('ui.actionError')}</p>}
        {live && stats.hasYakuman && (
          <p className="score-progress">
            ✦{' '}
            {t('feedback.progress', {
              total: stats.total,
              left: stats.remaining,
            })}
          </p>
        )}
        {live && (
          <div className="actions">
            <button className="primary" onClick={continueGame}>
              {t('ui.next')}
            </button>
          </div>
        )}
      </RoundBody>
    </section>
  )
}
