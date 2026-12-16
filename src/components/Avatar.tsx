const icons = Array.from(
  '🐱🐰🐼🐻🦊🐧🐨🐯🐸🐶🐹🦁🐷🐵🐣🐮🦄🐙🐳🦋🐬🐝🐞🐢🐥🦉🐺🐗🦝🦔🦦🦜',
)
export default function Avatar({ index }: { index: number }) {
  return (
    <span className="avatar" aria-hidden="true">
      {icons[index % icons.length]}
      {index >= icons.length && (
        <sup>{Math.floor(index / icons.length) + 1}</sup>
      )}
    </span>
  )
}
