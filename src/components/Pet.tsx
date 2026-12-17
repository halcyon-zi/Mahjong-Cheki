import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { portrait, type Mood } from './portraits'
import './pet.css'

let lastPosition: { x: number; y: number } | undefined
let minimized = false
export default function Pet({
  name,
  mood = 'default',
}: {
  name?: string
  mood?: Mood
}) {
  const { t } = useTranslation()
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
  const sprite = portrait(name ?? '', mood, small)
  if (!sprite) return null
  function move(x: number, y: number, el: HTMLElement) {
    lastPosition = {
      x: Math.max(0, Math.min(x, innerWidth - el.offsetWidth)),
      y: Math.max(0, Math.min(y, innerHeight - el.offsetHeight)),
    }
    setPosition(lastPosition)
  }
  const label = t(small ? 'petExpand' : 'petShrink', { name })
  return createPortal(
    <button
      type="button"
      className={'maid-pet' + (small ? ' mini' : '')}
      title={label}
      aria-label={label}
      style={
        position
          ? {
              left: 'min(' + position.x + 'px, 100% - var(--w))',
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
        move(d.left + dx, d.top + dy, e.currentTarget)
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
          move(left + delta[0], top + delta[1], e.currentTarget)
        }
      }}
    >
      <span style={sprite} aria-hidden="true" />
    </button>,
    document.body,
  )
}
