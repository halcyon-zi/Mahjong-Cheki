import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { useGame } from '@/stores/game'

export default function Home() {
  const { t } = useTranslation()
  const current = useGame((s) => s.current)
  const playing = current && (current.status === 'active' || current.pendingId)
  return (
    <section className="home">
      <h1>麻雀チェキ</h1>
      <p>{t('ui.subtitle')}</p>
      <div className="stack">
        <Link className="button primary" to={playing ? '/players' : '/new'}>
          {t(playing ? 'ui.resume' : 'ui.new')}
        </Link>
        {current && !playing && (
          <Link className="button" to={`/ranking/${current.id}`}>
            {t('ui.ranking')}
          </Link>
        )}
        <Link className="button" to="/history">
          {t('ui.history')}
        </Link>
        <Link className="button" to="/settings">
          {t('settings')}
        </Link>
      </div>
    </section>
  )
}
