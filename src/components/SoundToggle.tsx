import CafeIcon from './CafeIcon'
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
      <CafeIcon name={muted ? 'mute' : 'sound'} />
    </button>
  )
}
