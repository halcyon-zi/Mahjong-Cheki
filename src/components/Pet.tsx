import { useRef, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { usePortrait, type Mood } from './portraits'
import './pet.css'

let lastPosition: { x: number; y: number; edge?: 'left' | 'right' } | undefined
let minimized = false
const narrow = () => window.matchMedia('(max-width: 1060px)')
function subscribe(update: () => void) {
  const media = narrow()
  media.addEventListener('change', update)
  return () => media.removeEventListener('change', update)
}
function isDocked() {
  return narrow().matches
}

export default function Pet({
  name,
  mood = 'default',
}: {
  name?: string
  mood?: Mood
}) {
  const { t } = useTranslation()
  const docked = useSyncExternalStore(subscribe, isDocked, () => false)
  const [small, setSmall] = useState(minimized)
  const [position, setPosition] = useState(lastPosition)
  const drag = useRef<{
    id: number
    x: number
    y: number
    left: number
    top: number
    moved: boolean
  } | null>(null)
  const sprite = usePortrait(name ?? '', mood, small, true)
  if (!sprite) return null
  function move(x: number, y: number, el: HTMLElement, snap = false) {
    lastPosition = {
      edge: snap ? (x < innerWidth / 2 ? 'left' : 'right') : undefined,
      x: Math.max(0, Math.min(x, innerWidth - el.offsetWidth)),
      y: Math.max(0, Math.min(y, innerHeight - el.offsetHeight)),
    }
    setPosition(lastPosition)
  }
  const label = t(small ? 'petExpand' : 'petShrink', { name })
  const pet = (
    <button
      type="button"
      className={'maid-pet' + (small ? ' mini' : '')}
      title={label}
      aria-label={label}
      data-docked={docked}
      data-left={position?.edge === 'left'}
      style={
        position && !docked
          ? {
              left:
                position.edge === 'right'
                  ? 'calc(100% - var(--w) - 8px)'
                  : 'min(' + position.x + 'px, 100% - var(--w))',
              top: 'min(' + position.y + 'px, 100% - var(--h))',
            }
          : undefined
      }
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0) return
        const { left, top } = e.currentTarget.getBoundingClientRect()
        drag.current = {
          id: e.pointerId,
          x: e.clientX,
          y: e.clientY,
          left,
          top,
          moved: false,
        }
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerMove={(e) => {
        const d = drag.current
        if (!d || d.id !== e.pointerId) return
        const dx = e.clientX - d.x,
          dy = e.clientY - d.y
        if (!d.moved && Math.hypot(dx, dy) < 5) return
        d.moved = true
        if (docked) return
        move(d.left + dx, d.top + dy, e.currentTarget)
      }}
      onPointerUp={(e) => {
        const d = drag.current
        if (d?.id !== e.pointerId || !d.moved) return
        const el = e.currentTarget
        move(
          e.clientX < innerWidth / 2 ? 8 : innerWidth - el.offsetWidth - 8,
          Math.max(82, d.top + e.clientY - d.y),
          el,
          true,
        )
      }}
      onPointerCancel={() => {
        drag.current = null
      }}
      onClick={(e) => {
        if (!e.detail || !drag.current?.moved) {
          minimized = !small
          setSmall(minimized)
        }
        drag.current = null
      }}
      onKeyDown={(e) => {
        const { left, top } = e.currentTarget.getBoundingClientRect()
        const delta = new Map<string, [number, number]>([
          ['ArrowLeft', [-16, 0]],
          ['ArrowRight', [16, 0]],
          ['ArrowUp', [0, -16]],
          ['ArrowDown', [0, 16]],
        ]).get(e.key)
        if (delta) {
          e.preventDefault()
          move(
            docked
              ? delta[0] < 0 || delta[1] < 0
                ? 8
                : innerWidth
              : left + delta[0],
            top + delta[1],
            e.currentTarget,
            docked,
          )
        }
      }}
    >
      <span style={sprite} aria-hidden="true" />
    </button>
  )
  return docked ? pet : createPortal(pet, document.body)
}
