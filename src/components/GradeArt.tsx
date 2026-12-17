import type { Rarity } from '@/types'

// Vertical bounds in the 1254px café lettering atlas.
const grades = {
  C: ['N', 10, 264],
  B: ['R', 265, 501],
  A: ['SR', 501, 752],
  SSR: ['SSR', 752, 1000],
  UR: ['UR', 1000, 1254],
} as const

export function GradeArt({ grade }: { grade: Rarity }) {
  const [label, top, bottom] = grades[grade]
  const height = bottom - top
  return (
    <span
      role="img"
      aria-label={label}
      className="grade-art"
      style={{
        aspectRatio: '650 / ' + height,
        backgroundPosition: `center ${(100 * top) / (1254 - height)}%`,
      }}
    />
  )
}
