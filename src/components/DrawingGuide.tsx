import SoundToggle from '@/components/SoundToggle'
import { useState, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import type { DrawResult, GameConfig } from '@/types'
import './drawing.css'

function Reference({
  src,
  poses,
  title,
}: {
  src: string
  poses: boolean
  title: string
}) {
  const { t } = useTranslation()
  const dialog = useRef<HTMLDialogElement>(null)
  const [selected, select] = useState(0)
  const [failed, fail] = useState(false)
  const names = poses
    ? ['peace', 'heart', 'cheeks'].map((key) => t('drawing.' + key))
    : [title]
  const image = (i: number) => (
    <span className={poses ? 'art-frame pose' : 'art-frame'}>
      <img
        src={src}
        alt={names[i]}
        style={{ transform: 'translateX(-' + (i * 100) / names.length + '%)' }}
        onError={() => fail(true)}
      />
    </span>
  )
  if (failed) return <p role="status">{t('photo.missing')}</p>
  return (
    <>
      <div className="art-strip" data-poses={poses}>
        {names.map((name, i) => (
          <button
            type="button"
            key={i}
            aria-label={t('photo.zoom') + ' · ' + name}
            onClick={() => {
              select(i)
              dialog.current?.showModal()
            }}
          >
            {image(i)}
            {poses ? name : t('photo.zoom')}
          </button>
        ))}
      </div>
      <p>{t('drawing.free')}</p>
      <dialog ref={dialog} className="art-dialog" aria-label={title}>
        <SoundToggle />
        <button type="button" onClick={() => dialog.current?.close()}>
          {t('photo.close')}
        </button>
        {image(selected)}
      </dialog>
    </>
  )
}
export default function DrawingGuide({
  result,
  config,
  initial,
}: {
  result: Pick<DrawResult, 'yakuId' | 'category' | 'states'>
  config: GameConfig
  initial?: boolean
}) {
  const { t } = useTranslation()
  const [visible, show] = useState(false)
  const id = result.yakuId
  const title = t('photo.' + id)
  const path = config.themes.find((item) => item.yakuId === id)?.asset.path
  const poses = result.category === 'yakuman' && !path
  return (
    <details
      className="painting"
      open={initial || undefined}
      onToggle={(e) => {
        if (!e.currentTarget.open) show(false)
      }}
    >
      <summary>🎨 {t('ui.viewTheme')}</summary>
      <section className="art-guide">
        <small>
          {t('yaku.' + id)} · {t('theme.' + id)}
        </small>
        <h2>{title}</h2>
        <p>{t('guide.' + id)}</p>
        {result.states.length > 0 && (
          <>
            <strong>{t('drawing.extra')}</strong>
            <ul className="art-tags">
              {result.states.map((state) => (
                <li key={state}>
                  <img
                    alt=""
                    width="32"
                    height="32"
                    src={
                      config.decorations[state].path ??
                      import.meta.env.BASE_URL +
                        'assets/effects/' +
                        state +
                        '.svg'
                    }
                    onError={(e) => {
                      e.currentTarget.hidden = true
                    }}
                  />
                  {t('decoration.' + state)}
                </li>
              ))}
            </ul>
          </>
        )}
        <button
          type="button"
          aria-expanded={visible}
          onClick={() => show(!visible)}
        >
          {t(
            visible ? 'drawing.hide' : poses ? 'drawing.poses' : 'drawing.view',
          )}{' '}
          {visible ? '▴' : '▾'}
        </button>
        {visible && (
          <Reference
            title={title}
            poses={poses}
            src={
              path ??
              import.meta.env.BASE_URL +
                'assets/themes/reference/' +
                id +
                '.png?v=2'
            }
          />
        )}
      </section>
    </details>
  )
}
