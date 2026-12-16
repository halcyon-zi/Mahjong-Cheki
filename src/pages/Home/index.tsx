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
  const last = current && current.status !== 'endedEarly' ? current : paused[0]
  return (
    <section className="home">
      <div className="snapshot" aria-hidden="true">
        <img src="/lucky.svg" alt="" />
        Mahjong Cheki ♡
      </div>
      <div className="menu">
        <h1>麻雀チェキ</h1>
        <p>{t('ui.subtitle')}</p>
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
            {t('ui.start')}
            <span aria-hidden="true">→</span>
          </button>
          {error && <p role="alert">{t('ui.actionError')}</p>}
          {last && (
            <Link className="button new-room" to="/new">
              ＋ {t('ui.new')}
            </Link>
          )}

          <Link className="button" to="/history">
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="M3 5v6h6M3 11a9 9 0 1 1 2 7M12 7v5l4 2" />
            </svg>
            {t('ui.history')}
          </Link>
          <Link className="button" to="/settings">
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="M2 7h4m6 0h10M2 17h10m6 0h4" />
              <circle cx="9" cy="7" r="3" />
              <circle cx="15" cy="17" r="3" />
            </svg>
            {t('settings')}
          </Link>
        </div>
      </div>
    </section>
  )
}
