import { GradeEffects } from '@/components/GradeEffects'
import { GradeArt } from '@/components/GradeArt'
import { gradeImpact, playSound, stopResultSound } from '@/services/audio'
import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type CSSProperties,
} from 'react'
import { useReducedMotion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import type { DrawResult, Session } from '@/types'
import { Crest, LuckyTime } from './Luck'

const shakePixels = { C: 1, B: 2, A: 3, SSR: 5, UR: 8 }
const bursts = { C: 12, B: 16, A: 20, SSR: 28, UR: 36 }

function Burst({ grade }: { grade: DrawResult['rarity'] }) {
  const count = bursts[grade]
  return (
    <div className="cheki-burst" aria-hidden="true">
      <div className="lamp-glow" />
      <div className="gilded-rays" />
      <div className="gold-ring" />
      <div className="embers">
        {Array.from({ length: count }, (_, i) => (
          <i
            key={i}
            style={
              {
                rotate: (360 * i) / count + 'deg',
                '--reach': (i % 3 === 0 ? 43 : i % 3 === 1 ? 32 : 52) + 'cqw',
                animationDelay: 260 + (i % 5) * 24 + 'ms',
              } as CSSProperties
            }
          />
        ))}
      </div>
      <div className="charm">
        <div className="cat-medallion">
          <img src={import.meta.env.BASE_URL + 'lucky.svg'} alt="" />
        </div>
      </div>
    </div>
  )
}

export function InstantPhoto({
  id,
  caption,
}: {
  id: DrawResult['yakuId']
  caption?: ReactNode
}) {
  const { t } = useTranslation()
  const [missing, setMissing] = useState(false)
  const viewer = useRef<HTMLDialogElement>(null)
  const title = t('photo.' + id)
  const src = import.meta.env.BASE_URL + 'assets/themes/' + id + '.jpg'
  return (
    <figure className="instant">
      {missing ? (
        <div role="status">{t('photo.missing')}</div>
      ) : (
        <button
          type="button"
          className="print-window"
          aria-label={t('photo.zoom') + ' · ' + title}
          onClick={() => viewer.current?.showModal()}
        >
          <img src={src} alt={title} onError={() => setMissing(true)} />
        </button>
      )}
      <figcaption>
        {title}
        {caption && <small>{caption}</small>}
      </figcaption>
      <dialog
        ref={viewer}
        aria-label={title}
        onClick={() => viewer.current?.close()}
      >
        <img src={src} alt={title} loading="lazy" />
        <button type="button" aria-label={t('photo.close')}>
          ×
        </button>
      </dialog>
    </figure>
  )
}
export default function Ceremony({
  result,
  session,
  live,
  children,
}: {
  result: DrawResult
  session: Session
  live: boolean
  children: ReactNode
}) {
  const { t } = useTranslation()
  const { config } = session
  const player = session.players.find((p) => p.id === result.playerId)
  const reduced = useReducedMotion()
  const [playing, setPlaying] = useState(live && !reduced)
  const souvenir = useRef<HTMLDivElement>(null)
  const duration = 3250 + result.states.length * 360
  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(() => setPlaying(false), duration)
    return () => clearTimeout(timer)
  }, [playing, duration])
  const show = playing && !reduced
  const scoreDelay = 2520 + Math.max(0, result.states.length - 1) * 360
  useEffect(() => {
    if (!show) return
    const strength = shakePixels[result.rarity]
    const hitDelay = scoreDelay + 500
    // Keep the fixed UR backdrop stable during impact.
    const target =
      result.rarity === 'UR' ? souvenir.current : document.documentElement
    const shake = target?.animate(
      [
        [0, 0],
        [0, 1],
        [-0.7, -0.9],
        [0.6, 0.55],
        [-0.4, -0.35],
        [0, 0.22],
        [0, 0],
      ].map(([x = 0, y = 0]) => ({
        translate: `${x * strength}px ${y * strength}px`,
      })),
      { delay: hitDelay, duration: 210 },
    )
    const timers = Array.from({ length: result.states.length }, (_, i) =>
      setTimeout(() => playSound('state'), 1920 + i * 360),
    )
    timers.push(setTimeout(() => playSound('score'), scoreDelay))
    timers.push(setTimeout(() => gradeImpact(result), hitDelay))
    return () => {
      shake?.cancel()
      timers.forEach((timer) => clearTimeout(timer))
    }
  }, [show, result, scoreDelay])
  return (
    <article
      className="prize"
      data-live={show}
      data-grade={result.rarity}
      style={
        {
          '--score-delay': scoreDelay + 'ms',
        } as CSSProperties
      }
    >
      {result.rarity === 'UR' && (
        <div
          className="ur-scene"
          aria-hidden="true"
          style={{
            backgroundImage:
              'url(' +
              import.meta.env.BASE_URL +
              'assets/themes/' +
              result.yakuId +
              '.jpg)',
          }}
        />
      )}
      <div className="aura" aria-hidden="true">
        <div className="gilded-rays" />
        {Array.from({ length: bursts[result.rarity] / 2 }, (_, i) => (
          <i
            key={i}
            style={{
              left: (i % 2 ? 96 : 4) + ((i % 3) - 1) * 2 + '%',
              top: ((i * 31) % 94) + '%',
              animationDelay: -i * 0.73 + 's',
            }}
          />
        ))}
      </div>
      {show && (
        <>
          <Burst grade={result.rarity} />
          <button
            className="skip-burst"
            onClick={() => {
              stopResultSound()
              setPlaying(false)
            }}
          >
            {t('ui.skip')}
          </button>
        </>
      )}
      <p className="category-heading" data-category={result.category}>
        <span className="category-ribbon">
          <span>{t('ui.' + result.category)}</span>
        </span>
      </p>
      <span className="grade-stamp">
        <GradeArt grade={result.rarity} />
        {!show && !reduced && <GradeEffects grade={result.rarity} />}
      </span>
      <div ref={souvenir} className="souvenir">
        <InstantPhoto
          key={result.yakuId}
          id={result.yakuId}
          caption={
            <>
              {session.name || t('ui.unnamed')} · {player?.nickname} ·{' '}
              {t('ui.round', { number: result.round })}
            </>
          }
        />
        <div className="souvenir-copy">
          <Crest id={result.yakuId} />
          <h2>{t('yaku.' + result.yakuId)}</h2>
          <p className="score">{t('ui.points', { score: result.score })}</p>
          <p className="story">
            <strong>{t('nickname.' + result.yakuId)}</strong>
            <em>{t('cheer.' + result.yakuId)}</em>
          </p>
          <LuckyTime states={result.states} config={config} live={show} />
        </div>
      </div>
      {children}
    </article>
  )
}
