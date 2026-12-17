import CafeIcon from '@/components/CafeIcon'
import { playerStats, pendingResult } from '@/core/session'
import { useGame } from '@/stores/game'
import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'

export default function Home() {
  const { t } = useTranslation()
  const { current, paused, resume } = useGame((s) => s)
  const { state } = useLocation()
  const navigate = useNavigate()
  const [error, setError] = useState(false)
  const [showBack, setShowBack] = useState(false)
  const last = current && current.status !== 'endedEarly' ? current : paused[0]
  const player = last?.players.find((p) => p.id === last.currentPlayerId)
  const pending = last && pendingResult(last)
  const stats = last && player ? playerStats(last, player.id) : undefined
  const done = stats
    ? stats.completed - (pending && pending.id !== state?.revealedId ? 1 : 0)
    : 0
  return (
    <section className="home">
      <button
        type="button"
        className="snapshot"
        data-back={showBack}
        aria-label={
          showBack ? `halcyon_zi · ${t('ui.photoFront')}` : t('ui.photoBack')
        }
        onClick={() => setShowBack((back) => !back)}
      >
        <span className="photo-front">
          <span className="photo-print">
            <img src={import.meta.env.BASE_URL + 'lucky.svg'} alt="" />
          </span>
          <span className="photo-glints" />
          Mahjong Cheki
        </span>
        <span className="photo-back" aria-hidden="true">
          <span>halcyon_zi</span>
        </span>
      </button>
      <div className="menu">
        <h1>麻雀チェキ</h1>
        <p>{t('ui.subtitle')}</p>
        {last ? (
          <div className="resume-note">
            <strong>{last.name || t('ui.unnamed')}</strong>
            {player && (
              <span>
                {player.nickname} ·{' '}
                {t('ui.progress', {
                  done,
                  rounds: last.config.settings.rounds,
                })}
              </span>
            )}
            {player && (
              <progress
                value={done}
                max={last.config.settings.rounds}
                aria-label={player.nickname}
              />
            )}
          </div>
        ) : (
          <p>{t('welcome')}</p>
        )}
        <div className="stack">
          <button
            className="primary"
            onClick={() => {
              try {
                if (last && last !== current) resume(last.id)
                navigate(
                  last?.pendingId && last.pendingId === state?.revealedId
                    ? '/result'
                    : last
                      ? '/players'
                      : '/new',
                  { state },
                )
              } catch {
                setError(true)
              }
            }}
          >
            <CafeIcon name="tile" />
            {t(last ? 'ui.resume' : 'ui.start')}
            <span aria-hidden="true">→</span>
          </button>
          {error && <p role="alert">{t('ui.actionError')}</p>}
          <Link className="button" to="/history">
            <CafeIcon name="history" />
            {t('ui.history')}
          </Link>
          <Link className="button" to="/settings">
            <CafeIcon name="settings" />
            {t('settings')}
          </Link>
        </div>
      </div>
      <div className="cafe-counter" aria-hidden="true">
        <div className="latte-art">
          <i />
          <i />
          <i />
        </div>
        <div className="tile-snack" />
      </div>
    </section>
  )
}
