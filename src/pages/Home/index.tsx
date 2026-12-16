import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { usePreferences } from '@/stores/preferences'
import { version } from '../../../package.json'
export default function Home() {
  const { t } = useTranslation()
  const { language, setLanguage } = usePreferences()
  return (
    <section>
      <h1 lang="ja" className="font-serif text-5xl tracking-wider sm:text-6xl">
        麻雀チェキ
      </h1>
      <p lang="en" className="mt-3 tracking-[0.22em]">
        Mahjong Cheki
      </p>
      <p className="mt-12 text-lg">{t('ready')}</p>
      <p className="mt-2 text-sm opacity-80">
        {t('version')} V{version}
      </p>
      <div className="my-8 inline-flex rounded-full border border-current/50 p-1">
        {(['zh-CN', 'ja-JP'] as const).map((code) => (
          <button
            key={code}
            lang={code}
            className="rounded-full px-6 py-2.5"
            aria-pressed={language === code}
            onClick={() => setLanguage(code)}
          >
            {code === 'zh-CN' ? '中文' : '日本語'}
          </button>
        ))}
      </div>
      <div>
        <Link className="text-sm underline underline-offset-4" to="/settings">
          {t('settings')} · {t('pending')}
        </Link>
      </div>
    </section>
  )
}
