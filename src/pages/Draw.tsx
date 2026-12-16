import Avatar from '@/components/Avatar'
import { useReducedMotion } from 'motion/react'
import { useState, useEffect } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { RevealHand } from '@/components/Hand'
import { pendingResult } from '@/core/session'
import { useGame } from '@/stores/game'
import type { DrawResult } from '@/types'

function Reveal({
  result,
  name,
  seat,
}: {
  result: DrawResult
  name: string
  seat: number
}) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [shown, setShown] = useState<Set<number>>(new Set())

  const reduced = useReducedMotion()
  const [auto, setAuto] = useState(false)
  const [tiles] = useState(() => {
    const list = [
      ...result.hand.concealed,
      ...result.hand.fixed.flatMap((m) => m.tiles),
    ]
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[list[i], list[j]] = [list[j]!, list[i]!]
    }
    return list
  })
  const count = tiles.length
  useEffect(() => {
    const next = tiles.findIndex((_, i) => !shown.has(i))
    if (next < 0) {
      const timer = setTimeout(
        () =>
          navigate('/result', {
            replace: true,
            state: { revealedId: result.id },
          }),
        reduced ? 100 : 850,
      )
      return () => clearTimeout(timer)
    }
    if (!auto) return
    const timer = setTimeout(
      () => setShown(new Set(shown).add(next)),
      reduced ? 0 : 115,
    )
    return () => clearTimeout(timer)
  }, [shown, auto, navigate, reduced, result.id, tiles])
  return (
    <section className="stack">
      <h1>
        <Avatar index={seat} /> {name} · {t('ui.reveal')}
      </h1>
      <p aria-live="polite">
        {t('ui.round', { number: result.round })} ·{' '}
        {t('ui.flipped', { done: shown.size, count })}
      </p>
      <progress aria-hidden="true" value={shown.size} max={count} />

      <RevealHand
        tiles={tiles}
        shown={shown}
        onFlip={(index) => setShown((previous) => new Set(previous).add(index))}
      />
      <button
        className="primary"
        disabled={shown.size === count}
        onClick={() => {
          if (auto || reduced) setShown(new Set(tiles.keys()))
          else setAuto(true)
        }}
      >
        {t(auto ? 'ui.skip' : 'ui.flipAll')}
      </button>
    </section>
  )
}

export default function Draw() {
  const current = useGame((s) => s.current)
  const result = current && pendingResult(current)
  if (!result) return <Navigate to="/players" replace />
  return (
    <Reveal
      key={result.id}
      result={result}
      seat={current.players.findIndex((p) => p.id === result.playerId)}
      name={current.players.find((p) => p.id === result.playerId)!.nickname}
    />
  )
}
