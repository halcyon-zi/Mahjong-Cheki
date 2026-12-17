import { useTranslation } from 'react-i18next'
import { toggleMute, useMuted } from '@/services/audio'

export default function SoundToggle() {
  const { t } = useTranslation()
  const muted = useMuted()
  const label = t(muted ? 'unmute' : 'mute')
  return (
    <button
      type="button"
      className="sound-toggle"
      aria-label={label}
      title={label}
      onClick={(event) => {
        event.stopPropagation()
        toggleMute()
      }}
    >
      <span aria-hidden="true">{muted ? '🔇' : '🔊'}</span>
    </button>
  )
}
