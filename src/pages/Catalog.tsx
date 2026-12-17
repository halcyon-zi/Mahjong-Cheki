import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import DrawingGuide from '@/components/DrawingGuide'
import { InstantPhoto } from './Ceremony'
import Hand, { tileFace } from '@/components/Hand'
import { searchCatalog, catalogConfig } from '@/services/catalog'
import type { YakuCategory } from '@/types'

const filters = ['all', 'normal', 'advanced', 'yakuman'] as const
export default function Catalog() {
  const { t } = useTranslation()
  const [filter, setFilter] = useState<YakuCategory | 'all'>('all')
  const [selected, setSelected] = useState<string>()
  const [query, setQuery] = useState('')
  const matches = searchCatalog(query, filter)
  return (
    <section className="stack catalog">
      <h1>{t('catalog.title')}</h1>
      <input
        type="search"
        aria-label={t('feedback.search')}
        placeholder={t('feedback.search')}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value)
          setSelected(undefined)
        }}
      />
      <div
        className="catalog-tabs"
        role="group"
        aria-label={t('catalog.title')}
      >
        {filters.map((key) => (
          <button
            key={key}
            aria-pressed={filter === key}
            onClick={() => {
              setFilter(key)
              setSelected(undefined)
            }}
          >
            {t(key === 'all' ? 'catalog.all' : 'ui.' + key)}
          </button>
        ))}
      </div>
      {!matches.length && (
        <div role="status">
          {t('feedback.none')}{' '}
          <button
            onClick={() => {
              setFilter('all')
              setQuery('')
            }}
          >
            {t('feedback.clear')}
          </button>
        </div>
      )}
      {matches.map(({ id, category, example, number }) => {
        const open = selected === id
        return (
          <article key={id} data-category={category}>
            <button
              aria-expanded={open}
              onClick={() => setSelected(open ? undefined : id)}
            >
              <small>{number}</small>
              <span>
                <strong>{t('yaku.' + id)}</strong>
                <small>{t('nickname.' + id)}</small>
              </span>
              <b>{t('ui.' + category)}</b>
              <span aria-hidden="true">{open ? '−' : '＋'}</span>
            </button>
            {open && (
              <div className="catalog-body">
                <InstantPhoto id={id} />
                <p>{t('story.' + id)}</p>
                <figure>
                  <figcaption>
                    {t('catalog.example')} · {t('ui.' + example.context.method)}{' '}
                    · {t('rules.wind')} {tileFace(example.context.round)} ·{' '}
                    {t('rules.seat')} {tileFace(example.context.seat)}
                  </figcaption>
                  <Hand result={example} />
                </figure>
                <strong>{t('catalog.rule')}</strong>
                <p>{t('rules.' + id)}</p>
                <DrawingGuide
                  result={{ yakuId: id, category, states: [] }}
                  config={catalogConfig}
                />
              </div>
            )}
          </article>
        )
      })}
    </section>
  )
}
