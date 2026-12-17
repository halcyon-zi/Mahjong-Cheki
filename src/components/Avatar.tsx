import { usePortrait, type Mood } from './portraits'
const icons = Array.from(
  '🐱🐰🐼🐻🦊🐧🐨🐯🐸🐶🐹🦁🐷🐵🐣🐮🦄🐙🐳🦋🐬🐝🐞🐢🐥🦉🐺🐗🦝🦔🦦🦜',
)
export default function Avatar({
  index,
  name,
  mood,
}: {
  index: number
  name: string
  mood?: Mood
}) {
  const style = usePortrait(name, mood, true)
  if (style)
    return <span className="avatar portrait" style={style} aria-hidden="true" />
  return (
    <span className="avatar" aria-hidden="true">
      {icons[index % icons.length]}
      {index >= icons.length && (
        <sup>{Math.floor(index / icons.length) + 1}</sup>
      )}
    </span>
  )
}
