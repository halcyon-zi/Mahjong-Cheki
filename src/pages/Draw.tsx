import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import Hand from '@/components/Hand'
import { nextDrawId, pendingResult, playerStats } from '@/core/session'
import { useGame } from '@/stores/game'
import type { DrawResult } from '@/types'

function Reveal({ result }: { result: DrawResult }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [shown, setShown] = useState<Set<number>>(new Set())
  const count =
    result.hand.concealed.length +
    result.hand.fixed.reduce((n, meld) => n + meld.tiles.length, 0)
  function finish() {
    navigate('/result', { replace: true, state: { revealedId: result.id } })
  }
  return (
    <section className="stack">
      <h1>{t('ui.reveal')}</h1>
      <p>{t('ui.round', { number: result.round })}</p>
      <Hand
        result={result}
        revealed={shown}
        reveal={(index) => {
          const next = new Set(shown).add(index)
          if (next.size === count) finish()
          else setShown(next)
        }}
      />
      <button className="primary" onClick={finish}>
        {t('ui.flipAll')}
      </button>
    </section>
  )
}

export default function Draw() {
  const { t } = useTranslation()
  const { current, draw } = useGame((s) => s)
  const [error, setError] = useState(false)
  if (!current) return <Navigate to="/" replace />
  const pending = pendingResult(current)
  if (pending) return <Reveal key={pending.id} result={pending} />
  if (current.status !== 'active')
    return <Navigate to={`/ranking/${current.id}`} replace />
  const player = current.players.find((p) => p.id === current.currentPlayerId)!
  const { completed } = playerStats(current)
  const request = nextDrawId(current)
  return (
    <section className="stack">
      <h1>{t('ui.draw')}</h1>
      <p>
        {player.nickname} · {t('ui.round', { number: completed + 1 })}
      </p>
      {error && <p role="alert">{t('ui.actionError')}</p>}
      <button
        className="primary"
        onClick={() => {
          try {
            draw(request)
            setError(false)
          } catch {
            setError(true)
          }
        }}
      >
        {t('ui.drawNow')}
      </button>
      <Link to="/players">{t('ui.select')}</Link>
    </section>
  )
}
