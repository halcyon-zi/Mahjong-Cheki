import { useEffect } from 'react'
import { BrowserRouter } from 'react-router'
import i18n from '@/locales'
import { usePreferences } from '@/stores/preferences'
import Router from './router'
export default function App() {
  const language = usePreferences((s) => s.language)
  useEffect(() => {
    document.documentElement.lang = language
    void i18n.changeLanguage(language)
  }, [language])
  return (
    <BrowserRouter>
      <main className="grid min-h-dvh place-items-center p-6 text-center">
        <Router />
      </main>
    </BrowserRouter>
  )
}
