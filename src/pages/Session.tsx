import { playSound } from '@/services/audio'
import Pet from '@/components/Pet'
import Avatar from '@/components/Avatar'
import { useRef, useState, type FormEvent } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import {
  addPlayer,
  createSession,
  playerStats,
  nextDrawId,
} from '@/core/session'
import { loadConfig } from '@/services/config'
import { useGame } from '@/stores/game'
import { usePreferences } from '@/stores/preferences'

export function PausedSessions() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { paused, resume } = useGame((s) => s)
  const [error, setError] = useState(false)
  if (!paused.length) return null
  return (
    <details>
      <summary>{t('ui.paused')}</summary>
      <div className="stack">
        {paused.map((session) => (
          <button
            key={session.id}
            className="player room"
            onClick={() => {
              try {
                resume(session.id)
                navigate('/players')
              } catch {
                setError(true)
              }
            }}
          >
            <strong>
              {session.name || t('ui.unnamed') + ' · ' + session.id.slice(0, 5)}
            </strong>
            <span>
              {session.pendingId
                ? t('ui.reveal')
                : session.status === 'completed'
                  ? t('ui.allDone')
                  : t('ui.resume')}{' '}
              →
            </span>
            <small>
              {t('ui.people', { count: session.players.length })} ·{' '}
              {t('ui.drawCount', { count: session.results.length })}{' '}
              {session.players
                .slice(0, 4)
                .map((p) => p.nickname)
                .join(' · ')}
            </small>
          </button>
        ))}
        {error && <p role="alert">{t('ui.actionError')}</p>}
      </div>
    </details>
  )
}
function LobbyBanner({
  title,
  subtitle,
  petName,
}: {
  title: string
  petName?: string
  subtitle?: string
}) {
  return (
    <div className="lobby-banner">
      <Pet name={petName} />
      <img src={import.meta.env.BASE_URL + 'lucky.svg'} alt="" />
      <div>
        <small aria-hidden="true">— MAHJONG CHEKI —</small>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
    </div>
  )
}
export function NewSession() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const start = useGame((s) => s.createLobby)
  const language = usePreferences((s) => s.language)
  const [config] = useState(loadConfig)
  const rounds = useRef<HTMLInputElement>(null)
  const [names, setNames] = useState<{ id: number; value: string }[]>([])
  const [nextId, setNextId] = useState(1)
  const [error, setError] = useState(false)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    try {
      const draft = names.reduce(
        (currentDraft, player) => addPlayer(currentDraft, player.value),
        createSession(String(data.get('name')).trim(), config),
      )
      draft.config.settings.rounds = Number(data.get('rounds'))
      draft.config.settings.language = language
      start(draft)
      navigate('/players', { replace: true })
    } catch {
      setError(true)
    }
  }

  return (
    <section className="party lobby">
      <LobbyBanner title={t('ui.new')} />
      <form className="stack" onSubmit={submit}>
        <label className="party-title">
          <span aria-hidden="true">✎</span>
          <input
            name="name"
            aria-label={t('ui.sessionName')}
            placeholder={t('ui.sessionName')}
          />
        </label>
        <div className="counter">
          <label htmlFor="rounds">{t('ui.rounds')}</label>
          <button type="button" onClick={() => rounds.current?.stepDown()}>
            −
          </button>
          <input
            ref={rounds}
            id="rounds"
            name="rounds"
            type="number"
            required
            min="1"
            defaultValue={config.settings.rounds}
          />
          <button type="button" onClick={() => rounds.current?.stepUp()}>
            ＋
          </button>
        </div>
        <fieldset className="stack">
          <legend>
            {t('ui.players')} <b>{names.length}</b>
          </legend>
          {names.map((player, index) => (
            <div className="actions roster" key={player.id}>
              <label>
                <span aria-hidden="true">
                  <Avatar name={player.value} index={index} />
                </span>
                <input
                  aria-label={t('ui.nickname', { count: index + 1 })}
                  placeholder={t('ui.nickname', { count: index + 1 })}
                  required
                  value={player.value}
                  onChange={(event) => {
                    const value = event.currentTarget.value
                    setNames((previous) =>
                      previous.map((item) =>
                        item.id === player.id ? { ...item, value } : item,
                      ),
                    )
                  }}
                />
              </label>
              {names.length > 0 && (
                <button
                  type="button"
                  aria-label={t('ui.removeNumber', { number: index + 1 })}
                  onClick={() =>
                    setNames((previous) =>
                      previous.filter((item) => item.id !== player.id),
                    )
                  }
                >
                  ×
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={() => {
              setNames((previous) => [...previous, { id: nextId, value: '' }])
              setNextId(nextId + 1)
            }}
          >
            ＋ {t('ui.add')}
          </button>
        </fieldset>
        {error && <p role="alert">{t('ui.startError')}</p>}
        <button className="primary" type="submit">
          {t('ui.new')}
        </button>
      </form>
    </section>
  )
}

export function Players() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { current, draw, finish } = useGame((s) => s)
  const [error, setError] = useState(false)
  if (!current) return <Navigate to="/" replace />
  if (current.pendingId) return <Navigate to="/draw" replace />
  const session = current
  const rankingPage = `/ranking/${session.id}`
  if (session.status === 'endedEarly')
    return <Navigate to={rankingPage} replace />

  return (
    <section className="stack lobby seats">
      <LobbyBanner
        petName={
          session.players.find((p) => p.id === session.currentPlayerId)
            ?.nickname
        }
        title={t(
          !session.players.length
            ? 'ui.add'
            : session.status === 'completed'
              ? 'ui.allDone'
              : 'ui.queue',
        )}
        subtitle={session.name || t('ui.unnamed')}
      />
      {session.players.map((player, index) => {
        const { completed, remaining, total } = playerStats(session, player.id)
        const turn = remaining > 0 && session.currentPlayerId === player.id
        return (
          <button
            key={player.id}
            disabled={remaining > 0 && !turn}
            aria-label={
              !remaining ? player.nickname + ' · ' + t('ui.summary') : undefined
            }
            className={turn ? 'player current' : 'player'}
            onClick={() => {
              try {
                if (!remaining) {
                  navigate('/player/' + player.id)
                  return
                }
                draw(nextDrawId(session))
                playSound('draw')
                navigate('/draw')
              } catch {
                setError(true)
              }
            }}
          >
            <Avatar name={player.nickname} index={index} />
            <strong>{player.nickname}</strong>
            <b>
              {t(turn ? 'ui.play' : remaining ? 'ui.waiting' : 'ui.summary')}{' '}
              {turn ? '▶' : remaining ? '…' : '✓'}
            </b>
            <small>
              {t('ui.progress', {
                done: completed,
                rounds: session.config.settings.rounds,
              })}{' '}
              · {t('ui.points', { score: total })}
            </small>
            <progress
              aria-hidden="true"
              value={completed}
              max={session.config.settings.rounds}
            />
          </button>
        )
      })}
      <JoinPlayer key={session.players.length} count={session.players.length} />
      {error && <p role="alert">{t('ui.actionError')}</p>}
      <div className="actions">
        <button
          onClick={() => {
            if (
              session.status === 'active' &&
              !window.confirm(t('ui.confirmEnd'))
            )
              return
            try {
              finish()
              navigate(rankingPage, { replace: true })
            } catch {
              setError(true)
            }
          }}
        >
          {t(session.status === 'active' ? 'ui.end' : 'ui.finish')}
        </button>
      </div>
    </section>
  )
}

export function JoinPlayer({ count }: { count: number }) {
  const { t } = useTranslation()
  const [query] = useSearchParams()
  const join = useGame((s) => s.join)
  const navigate = useNavigate()
  const [error, setError] = useState(false)
  const [draft, setDraft] = useState('')
  const nickname = t('ui.nickname', { count: count + 1 })
  return (
    <form
      key={count}
      className="join"
      onSubmit={(event) => {
        event.preventDefault()
        try {
          join(String(new FormData(event.currentTarget).get('nickname')))
          setError(false)
          navigate('/players', { replace: true })
        } catch {
          setError(true)
        }
      }}
    >
      <Avatar name={draft} index={count} />
      <input
        autoFocus={query.has('add')}
        name="nickname"
        onChange={(e) => setDraft(e.currentTarget.value)}
        required
        pattern=".*\S.*"
        aria-label={nickname}
        placeholder={nickname}
      />
      <button>＋ {t('ui.add')}</button>
      {error && <p role="alert">{t('ui.actionError')}</p>}
    </form>
  )
}
