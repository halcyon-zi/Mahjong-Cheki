import { enableAudio, flipSound, revealSound } from '@/services/audio'
import Pet from '@/components/Pet'
import { readQuickMode, saveQuickMode } from '@/services/quickMode'
import Avatar from '@/components/Avatar'
import { useReducedMotion } from 'motion/react'
import { useState, useEffect, useCallback, useRef } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { RevealHand } from '@/components/Hand'
import { pendingResult, playerStats } from '@/core/session'
import { useGame } from '@/stores/game'
import type { DrawResult } from '@/types'

function Reveal({
  result,
  name,
  seat,
  last,
}: {
  result: DrawResult
  name: string
  seat: number
  last: boolean
}) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [shown, setShown] = useState<Set<number>>(new Set())

  const systemReduced = useReducedMotion()
  const [quick, setQuick] = useState(readQuickMode)
  const reduced = systemReduced || quick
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
  const finish = useCallback(
    (play = false) => {
      revealSound(result.rarity)
      navigate(last ? '/player/' + result.playerId : '/result', {
        replace: true,
        state: { revealedId: result.id, play },
      })
    },
    [navigate, result.rarity, result.id, last, result.playerId],
  )
  const allOpen = shown.size === count
  const sounded = useRef(0)
  useEffect(() => {
    if (sounded.current === shown.size) return
    sounded.current = shown.size
    return flipSound(shown.size, count, !!reduced)
  }, [shown.size, count, reduced])
  const lastTile = shown.size === count - 1
  useEffect(() => {
    if (!auto || allOpen) return
    const timer = setInterval(
      () =>
        setShown((previous) => {
          if (reduced) return new Set(tiles.keys())
          const next = tiles.findIndex((_, i) => !previous.has(i))
          return next < 0 ? previous : new Set(previous).add(next)
        }),
      reduced ? 0 : lastTile ? 560 : 100,
    )
    return () => clearInterval(timer)
  }, [auto, allOpen, lastTile, reduced, tiles])
  useEffect(() => {
    if (!allOpen) return
    const timer = setTimeout(() => finish(!reduced), reduced ? 0 : 810)
    return () => clearTimeout(timer)
  }, [allOpen, finish, reduced])

  return (
    <section
      onClickCapture={enableAudio}
      className="stack"
      data-quick={reduced}
      data-reveal={allOpen ? 'complete' : lastTile ? 'last' : 'turning'}
    >
      <h1>
        <Pet name={name} mood="expect" />
        <Avatar name={name} mood="expect" index={seat} /> {name} ·{' '}
        {t('ui.reveal')}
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
        disabled={allOpen && reduced}
        onClick={() => {
          if (auto || allOpen) finish()
          else if (reduced) setShown(new Set(tiles.keys()))
          else setAuto(true)
        }}
      >
        {t(auto || allOpen ? 'ui.skip' : 'ui.flipAll')}
      </button>
      {!systemReduced && (
        <label className="quick-mode">
          <input
            type="checkbox"
            checked={quick}
            disabled={allOpen}
            onChange={(event) => {
              setQuick(event.target.checked)
              saveQuickMode(event.target.checked)
            }}
          />
          {t('ui.quickMode')}
        </label>
      )}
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
      last={!playerStats(current, result.playerId).remaining}
      result={result}
      seat={current.players.findIndex((p) => p.id === result.playerId)}
      name={current.players.find((p) => p.id === result.playerId)!.nickname}
    />
  )
}
