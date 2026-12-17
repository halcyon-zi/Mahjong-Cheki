import type { Rarity } from '@/types'
import './gradeEffects.css'

const star = 'M0 -10 Q1 -1 8 0 Q1 1 0 10 Q-1 1 -8 0 Q-1 -1 0 -10'
const heart = 'M0 8 C-19 -4 -5 -13 0 -5 C5 -13 19 -4 0 8Z'

function Decoration({ grade }: { grade: Rarity }) {
  switch (grade) {
    case 'C':
      return (
        <g fill="none" strokeLinecap="round" strokeWidth="3">
          {[30, 43, 56].map((x, i) => (
            <g key={x} transform={`translate(${x} ${54 - i * 6})`}>
              <g className="coffee-wisp">
                <path
                  stroke="#b57749"
                  strokeWidth="5"
                  d="M0 0C12 -14 -14 -18 0 -34"
                />
                <path stroke="#fff8dd" d="M0 0C12 -14 -14 -18 0 -34" />
              </g>
            </g>
          ))}
        </g>
      )
    case 'B':
      return (
        <g>
          {[
            [31, 44],
            [65, 11],
            [155, 64],
            [212, 29],
          ].map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y})`}>
              <g className="tea-leaf">
                <path
                  fill={i % 2 ? '#809e39' : '#a6be50'}
                  stroke="#fffbc9"
                  strokeWidth="2"
                  d="M-12 5Q-10 -10 12 -6Q8 10 -12 5Z"
                />
                <path stroke="#506526" fill="none" d="M-14 7Q-5 1 7 -4" />
              </g>
            </g>
          ))}
        </g>
      )
    case 'A':
      return (
        <g>
          {[
            [13, 53, 6],
            [33, 32, 10],
            [57, 14, 5],
            [175, 71, 8],
            [218, 39, 6],
            [201, 21, 9],
          ].map(([x, y, r], i) => (
            <g key={i} transform={`translate(${x} ${y})`}>
              <g className="berry-fizz">
                <circle
                  r={r}
                  fill="#98ceff88"
                  stroke="#557abb"
                  strokeWidth="2"
                />
                <circle cx="-2" cy="-2" r="2.5" fill="white" />
                <path d={star} fill="#fff" stroke="#759bdc" />
              </g>
            </g>
          ))}
        </g>
      )
    case 'SSR':
      return (
        <g>
          {[
            [11, 37],
            [43, 10],
            [92, 80],
            [144, 5],
            [187, 19],
            [209, 65],
          ].map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y})`}>
              <path
                className="sugar-heart"
                d={i % 2 ? star : heart}
                fill={i % 2 ? '#fff6cd' : '#fa6583'}
                stroke={i % 2 ? '#d89448' : '#fff8eb'}
                strokeWidth="2"
              />
            </g>
          ))}
        </g>
      )
    case 'UR':
      return (
        <>
          <g className="latte-swirl" fill="none" strokeLinecap="round">
            <path
              d="M32 50C-28 100 168 98 217 54C237 26 169 -4 51 16"
              stroke="#ec9409"
              strokeWidth="5"
            />
            <path
              d="M32 50C-28 100 168 98 217 54C237 26 169 -4 51 16"
              stroke="#fffbd1"
              strokeWidth="2.5"
            />
          </g>
          <g>
            {[
              [18, 58],
              [49, 10],
              [91, 74],
              [161, 9],
              [203, 69],
              [212, 22],
            ].map(([x, y], i) => (
              <g key={i} transform={`translate(${x} ${y})`}>
                <path
                  className="latte-star"
                  d={star}
                  fill="#fffde1"
                  stroke="#ffaf1e"
                  strokeWidth="2"
                />
              </g>
            ))}
          </g>
        </>
      )
  }
}

export function GradeEffects({ grade }: { grade: Rarity }) {
  return (
    <svg aria-hidden="true" className="grade-effects" viewBox="0 0 230 88">
      <Decoration grade={grade} />
    </svg>
  )
}
