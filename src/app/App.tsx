import CafeIcon from '@/components/CafeIcon'
import SoundToggle from '@/components/SoundToggle'
import CafeMotifs from '@/components/CafeMotifs'
import { useGame } from '@/stores/game'
import { Component, useEffect, type ReactNode } from 'react'
import { BrowserRouter, HashRouter, Link, useLocation } from 'react-router'
import { useTranslation } from 'react-i18next'
import i18n from '@/locales'
import { usePreferences } from '@/stores/preferences'
import Router from './router'

const SiteRouter = import.meta.env.BASE_URL === '/' ? BrowserRouter : HashRouter

class PageBoundary extends Component<
  { children: ReactNode; message: string },
  { failed: boolean }
> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? (
      <p role="alert">{this.props.message}</p>
    ) : (
      this.props.children
    )
  }
}

function Navigation() {
  const { t } = useTranslation()
  const { pathname, state } = useLocation()
  const { current, history, paused } = useGame((s) => s)
  const id =
    pathname.split('/')[1] === 'ranking' ? pathname.split('/')[2] : undefined
  const target = id || current?.id || history[0]?.id || paused[0]?.id
  return (
    <nav>
      <Link
        aria-current={pathname === '/' ? 'page' : undefined}
        className="go-home"
        state={state}
        to="/"
        aria-label={t('home')}
      >
        <CafeIcon name="home" />
        <span>{t('ui.homeShort')}</span>
      </Link>
      <Link
        aria-current={pathname === '/catalog' ? 'page' : undefined}
        className="book"
        state={state}
        to="/catalog"
        aria-label={t('catalog.title')}
      >
        <CafeIcon name="book" />
        <span>{t('catalog.title')}</span>
      </Link>
      <Link
        aria-current={
          pathname.startsWith('/ranking') || pathname === '/history'
            ? 'page'
            : undefined
        }
        className="cup"
        to={target ? '/ranking/' + target : '/history'}
        state={state}
        aria-label={t('ui.ranking')}
      >
        <CafeIcon name="cup" />
        <span>{t('ui.ranking')}</span>
      </Link>
      <a
        href="https://github.com/halcyon-zi/Mahjong-Cheki"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="GitHub · Mahjong Cheki"
        title="GitHub · Mahjong Cheki"
      >
        <CafeIcon name="github" />
        <span>GitHub</span>
      </a>
    </nav>
  )
}
export default function App() {
  const { t } = useTranslation()
  const language = usePreferences((s) => s.language)
  const setLanguage = usePreferences((s) => s.setLanguage)
  useEffect(() => {
    document.documentElement.lang = language
    void i18n.changeLanguage(language)
  }, [language])
  return (
    <SiteRouter>
      <div className="sky" aria-hidden="true">
        <CafeMotifs />
        {Array.from({ length: 28 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 37) % 100) + '%',
              animationDelay: -(i * 7.3) + 's',
              top: ((i * 23) % 100) + '%',
              animationDuration: 9 + (i % 7) * 2 + 's',
            }}
          />
        ))}
      </div>
      <header className="site-header">
        <PageBoundary message={t('ui.loadError')}>
          <Navigation />
        </PageBoundary>
        <SoundToggle />
        <div className="actions" role="group" aria-label={t('ui.language')}>
          <button
            lang="zh-CN"
            aria-pressed={language === 'zh-CN'}
            onClick={() => setLanguage('zh-CN')}
          >
            中文
          </button>
          <button
            lang="ja-JP"
            aria-pressed={language === 'ja-JP'}
            onClick={() => setLanguage('ja-JP')}
          >
            日本語
          </button>
        </div>
      </header>
      <main className="shell">
        <PageBoundary message={t('ui.loadError')}>
          <Router />
        </PageBoundary>
      </main>
    </SiteRouter>
  )
}
