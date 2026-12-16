import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { addPlayer, createSession, playerStats } from '@/core/session'
import { loadConfig } from '@/services/config'
import { useGame } from '@/stores/game'
import { usePreferences } from '@/stores/preferences'

export function NewSession() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const start = useGame((s) => s.start)
  const current = useGame((s) => s.current)
  const language = usePreferences((s) => s.language)
  const [config] = useState(loadConfig)
  const [names, setNames] = useState([{ id: 0, value: '' }])
  const [nextId, setNextId] = useState(1)
  const [error, setError] = useState(false)
  if (current && (current.status === 'active' || current.pendingId))
    return <Navigate to="/players" replace />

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
    <section>
      <h1>{t('ui.new')}</h1>
      <form className="stack" onSubmit={submit}>
        <label>
          {t('ui.sessionName')}
          <input name="name" />
        </label>
        <label>
          {t('ui.rounds')}
          <input
            name="rounds"
            type="number"
            required
            min="1"
            defaultValue={config.settings.rounds}
          />
        </label>
        <fieldset className="stack">
          <legend>{t('ui.players')}</legend>
          {names.map((player, index) => (
            <div className="actions roster" key={player.id}>
              <label>
                {t('ui.nickname', { count: index + 1 })}
                <input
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
              {names.length > 1 && (
                <button
                  type="button"
                  aria-label={t('ui.removeNumber', { number: index + 1 })}
                  onClick={() =>
                    setNames((previous) =>
                      previous.filter((item) => item.id !== player.id),
                    )
                  }
                >
                  {t('ui.remove')}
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
            {t('ui.add')}
          </button>
        </fieldset>
        {error && <p role="alert">{t('ui.startError')}</p>}
        <button className="primary" type="submit">
          {t('ui.start')}
        </button>
      </form>
    </section>
  )
}

export function Players() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { current, select, endEarly } = useGame((s) => s)
  const [error, setError] = useState(false)
  if (!current) return <Navigate to="/" replace />
  if (current.pendingId) return <Navigate to="/draw" replace />
  const session = current
  const rankingPage = `/ranking/${session.id}`
  if (session.status !== 'active') return <Navigate to={rankingPage} replace />

  return (
    <section className="stack">
      <h1>{t('ui.select')}</h1>
      <p>{session.name || t('ui.unnamed')}</p>
      {session.players.map((player) => {
        const { completed, remaining, total } = playerStats(session, player.id)
        return (
          <button
            key={player.id}
            disabled={!remaining}
            className="player"
            onClick={() => {
              try {
                select(player.id)
                navigate('/draw')
              } catch {
                setError(true)
              }
            }}
          >
            <strong>{player.nickname}</strong>
            <span>
              {t('ui.progress', {
                done: completed,
                rounds: session.config.settings.rounds,
              })}{' '}
              · {t('ui.points', { score: total })}
            </span>
          </button>
        )
      })}
      {error && <p role="alert">{t('ui.actionError')}</p>}
      <div className="actions">
        <Link className="button" to={rankingPage}>
          {t('ui.ranking')}
        </Link>
        <button
          onClick={() => {
            if (!window.confirm(t('ui.confirmEnd'))) return
            try {
              endEarly()
              navigate(rankingPage, { replace: true })
            } catch {
              setError(true)
            }
          }}
        >
          {t('ui.end')}
        </button>
      </div>
    </section>
  )
}
