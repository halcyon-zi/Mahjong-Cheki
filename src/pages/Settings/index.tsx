import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
export default function Settings() {
  const { t } = useTranslation()
  return (
    <section>
      <h1 className="mb-6 text-2xl">
        {t('settings')} · {t('pending')}
      </h1>
      <Link className="underline" to="/">
        {t('home')}
      </Link>
    </section>
  )
}
