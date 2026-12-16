import { Component, useEffect, type ReactNode } from 'react'
import { BrowserRouter, Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import i18n from '@/locales'
import { usePreferences } from '@/stores/preferences'
import Router from './router'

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

export default function App() {
  const { t } = useTranslation()
  const language = usePreferences((s) => s.language)
  const setLanguage = usePreferences((s) => s.setLanguage)
  useEffect(() => {
    document.documentElement.lang = language
    void i18n.changeLanguage(language)
  }, [language])
  return (
    <BrowserRouter>
      <div className="shell">
        <header className="site-header">
          <Link to="/">麻雀チェキ</Link>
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
        <main>
          <PageBoundary message={t('ui.loadError')}>
            <Router />
          </PageBoundary>
        </main>
      </div>
    </BrowserRouter>
  )
}
