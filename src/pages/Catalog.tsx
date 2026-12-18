import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import DrawingGuide from '@/components/DrawingGuide'
import { InstantPhoto } from './Ceremony'
import Hand, { tileFace } from '@/components/Hand'
import { searchCatalog, catalogConfig } from '@/services/catalog'
import { MomentIcon } from './Luck'

const filters = ['all', 'normal', 'advanced', 'yakuman', 'lucky'] as const
export default function Catalog() {
  const { t } = useTranslation()
  const [filter, setFilter] = useState<(typeof filters)[number]>('all')
  const [selected, setSelected] = useState<(typeof matches)[number]>()
  const [album, setAlbum] = useState(true)
  const dialog = useRef<HTMLDialogElement>(null)
  const [query, setQuery] = useState('')
  const matches = searchCatalog(query, filter)
  return (
    <section className="stack catalog">
      <div className="book-heading">
        <h1>{t('catalog.title')}</h1>
        <div className="book-switch">
          {(['album', 'list'] as const).map((mode) => (
            <button
              key={mode}
              aria-pressed={album === (mode === 'album')}
              onClick={() => setAlbum(mode === 'album')}
            >
              {t('catalog.' + mode)}
            </button>
          ))}
        </div>
      </div>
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
            {t(
              key === 'all'
                ? 'catalog.all'
                : key === 'lucky'
                  ? 'luck.time'
                  : 'ui.' + key,
            )}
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

      <div className={album ? 'album-grid' : 'stack'}>
        {matches.map((item) => {
          const { id, number, category } = item
          const lucky = category === 'lucky'
          const label = t(lucky ? 'luck.time' : 'ui.' + category)
          return (
            <article
              key={id}
              data-category={category}
              data-grade={item.category === 'lucky' ? undefined : item.grade}
            >
              <button
                aria-haspopup="dialog"
                onClick={() => {
                  setSelected(item)
                  dialog.current?.showModal()
                  dialog.current?.scrollTo(0, 0)
                }}
              >
                {album ? (
                  <>
                    {lucky ? (
                      <span aria-hidden="true" className="moment-symbol">
                        <MomentIcon id={id} />
                      </span>
                    ) : (
                      <img
                        loading="lazy"
                        src={
                          import.meta.env.BASE_URL +
                          'assets/themes/' +
                          id +
                          '.jpg'
                        }
                        alt=""
                      />
                    )}
                    <span className="album-meta">
                      <small>№ {number}</small>
                      <b>{label}</b>
                    </span>
                    <strong>{t((lucky ? 'state.' : 'yaku.') + id)}</strong>
                  </>
                ) : (
                  <>
                    <small>{number}</small>
                    <span>
                      <strong>{t((lucky ? 'state.' : 'yaku.') + id)}</strong>
                      <small>
                        {t((lucky ? 'decoration.' : 'nickname.') + id)}
                      </small>
                    </span>
                    <b>{label}</b>
                    <span aria-hidden="true">›</span>
                  </>
                )}
              </button>
            </article>
          )
        })}
      </div>
      <dialog
        className="book-detail"
        data-grade={selected && 'grade' in selected ? selected.grade : undefined}
        aria-labelledby="entry-title"
        ref={dialog}
        onClose={(e) => {
          if (e.target === e.currentTarget && !e.currentTarget.open)
            setSelected(undefined)
        }}
      >
        <header>
          <h2 id="entry-title">
            {selected &&
              t(
                (selected.category === 'lucky' ? 'state.' : 'yaku.') +
                  selected.id,
              )}
          </h2>
          <button
            aria-label={t('photo.close')}
            onClick={() => dialog.current?.close()}
          >
            ×
          </button>
        </header>
        {selected && <Entry item={selected} />}
      </dialog>
    </section>
  )
}
function Entry({ item }: { item: ReturnType<typeof searchCatalog>[number] }) {
  const { t } = useTranslation()
  if (item.category === 'lucky')
    return (
      <div className="catalog-body">
        <MomentIcon id={item.id} />
        <strong>
          {t('luck.time')} · {t('catalog.points')} +{item.points}
        </strong>
        <p>{t('bonus.' + item.id)}</p>
        <strong>{t('catalog.rule')}</strong>
        <p>{t('rules.' + item.id)}</p>
        <strong>{t('drawing.extra')}</strong>
        <p>{t('decoration.' + item.id)}</p>
      </div>
    )
  const { id, example, category } = item
  return (
    <div className="catalog-body">
      <InstantPhoto id={id} />
      <strong>{t('nickname.' + id)}</strong>
      <p>{t('story.' + id)}</p>
      <figure>
        <figcaption>
          {t('catalog.example')} · {t('ui.' + example.context.method)} ·{' '}
          {t('rules.wind')} {tileFace(example.context.round)} ·{' '}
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
  )
}
