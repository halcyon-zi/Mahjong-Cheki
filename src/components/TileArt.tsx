import type { MahjongTile } from '@/types'

const red = '#c22e31',
  green = '#006549',
  ink = '#142e53'
const patterns = [
  [],
  [5],
  [2, 8],
  [1, 5, 9],
  [1, 3, 7, 9],
  [1, 3, 5, 7, 9],
  [1, 3, 4, 6, 7, 9],
  [1, 2, 3, 4, 6, 7, 9],
  [1, 3, 4, 6, 7, 9, 10, 12],
  [1, 2, 3, 4, 5, 6, 7, 8, 9],
]

function pip(n: number, pos: number, dot: boolean) {
  const x = (pos - 1) % 3
  const y = Math.floor((pos - 1) / 3)
  const wide = n >= 7 && n !== 8
  const cx = 24 + (x - 1) * (wide ? 14 : n <= 5 ? 11 : 9)
  const cy =
    n === 7 && dot
      ? y === 0
        ? 9 + x * 6
        : 18 + 20 * y
      : n === 8
        ? 10 + y * 16
        : 34 + (y - 1) * (n <= 5 ? 15 : 21)
  const color = dot
    ? n === 1 ||
      pos === 5 ||
      (n === 7 && y === 0) ||
      (n === 9 && y === 2) ||
      (n === 6 && y > 0)
      ? red
      : n === 8 ||
          (n === 3 && pos === 9) ||
          (n === 2 && pos === 8) ||
          (n === 9 && y === 1)
        ? ink
        : green
    : pos === 5 || (n === 7 && y === 0) || (n === 9 && x === 1)
      ? red
      : green
  return (
    <g
      key={pos}
      transform={`translate(${cx} ${cy}) scale(${n === 1 ? 2.6 : n === 2 ? 1.55 : n <= 5 ? 1.25 : n === 8 ? 0.88 : 1})`}
      fill={color}
    >
      {dot ? (
        <>
          <circle r="6.6" />
          <circle
            r="4.4"
            fill="none"
            stroke="#fff9e9"
            strokeWidth="1.4"
            strokeDasharray="2 1"
          />
          <circle r="1.7" fill="#fff9e9" />
        </>
      ) : (
        <>
          <rect x="-3" y="-8" width="6" height="16" rx="2" />
          {[-7, 0, 7].map((v) => (
            <rect key={v} x="-5" y={v - 1.5} width="10" height="3" rx="1" />
          ))}
          <path d="M-1-5v3m0 4v3" stroke="#fff9e9" />
        </>
      )}
    </g>
  )
}

export default function TileArt({ tile }: { tile: MahjongTile }) {
  const n = Number(tile[0])
  const suit = tile[1]
  function artwork() {
    if (suit === 'm')
      return (
        <>
          <text x="24" y="29" fontSize="32">
            {'一二三四五六七八九'[n - 1]}
          </text>
          <text x="24" y="60" fontSize="30" fill={red}>
            萬
          </text>
        </>
      )
    if (suit === 'z')
      return n === 5 ? (
        <rect
          x="6"
          y="7"
          width="36"
          height="54"
          rx="2"
          stroke={ink}
          fill="none"
          strokeWidth="3"
        />
      ) : (
        <text
          x="24"
          y="48"
          fontSize="42"
          fill={n === 7 ? red : n === 6 ? green : ink}
        >
          {'東南西北白發中'[n - 1]}
        </text>
      )
    if (tile === '1s')
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path fill={ink} d="M26 36Q24 56 4 64Q10 56 11 46L4 53Q5 36 20 29Z" />
          <path
            fill="none"
            stroke="#71cbb0"
            strokeWidth="1.6"
            d="M9 57Q16 49 17 40M8 46L12 40"
          />
          <path
            fill={red}
            d="M27 11Q20 10 19 4Q24 4 27 7L27 1Q33 2 33 8Q38 3 41 6L35 13Z"
          />
          <path fill="#dc9636" d="M36 15L47 19L35 22Z" />
          <path
            fill={green}
            d="M8 40Q7 29 20 23Q24 21 22 16C22 4 41 5 39 18Q36 22 39 29C44 47 21 55 8 40Z"
          />
          <path
            fill="#fff6d9"
            d="M37 20Q31 26 26 19Q25 26 34 30Q40 41 22 47C36 47 41 37 37 28Z"
          />
          <path fill={red} d="M27 24Q33 28 37 24L38 29Q31 34 27 24" />
          <circle cx="32" cy="15" r="3.6" fill="white" />
          <circle cx="33" cy="15" r="2.2" fill={ink} />
          <path
            fill={ink}
            stroke="#ffe5a1"
            strokeWidth="1.3"
            d="M5 40Q16 21 29 30Q29 44 5 40Z"
          />
          <path
            fill="none"
            stroke="#75cbb3"
            strokeWidth="1.7"
            d="M13 36L20 31M18 37L24 33"
          />
          <path
            fill="none"
            stroke={red}
            strokeWidth="2.4"
            d="M26 48L25 55H31M33 46L35 52H40"
          />
          <path stroke={green} strokeWidth="3.4" d="M19 59L44 54" />
        </g>
      )
    if (tile === '7s')
      return (
        <g>
          {[
            [24, 13],
            [10, 34],
            [24, 34],
            [38, 34],
            [10, 55],
            [24, 55],
            [38, 55],
          ].map(([x, y], i) => (
            <g
              key={i}
              transform={`translate(${x} ${y})`}
              fill={i === 0 ? red : green}
            >
              <rect x="-3.6" y="-8" width="7.2" height="16" rx="2" />
              <path d="M-5-8h10v3H-5zm0 6.5h10v3H-5zM-5 5h10v3H-5z" />
              <path d="M-1-5v3m0 4v3" stroke="#fffacd" strokeWidth="1.4" />
            </g>
          ))}
        </g>
      )
    if (tile === '8s')
      return (
        <g>
          {[0, 1].map((row) => (
            <g
              key={row}
              transform={row ? 'translate(0 68) scale(1 -1)' : undefined}
            >
              {[7, 18, 30, 41].map((x, i) => (
                <g
                  key={x}
                  transform={`translate(${x} 19) rotate(${[12, -12, 12, -12][i]})`}
                  fill={i === 0 || i === 3 ? green : ink}
                >
                  <rect x="-2.5" y="-12" width="5" height="24" rx="1.5" />
                  {[-11, 0, 11].map((y) => (
                    <rect
                      key={y}
                      x="-3.5"
                      y={y - 1.6}
                      width="7"
                      height="3.2"
                      rx="1"
                    />
                  ))}
                  <path
                    d="M-.6-8v5M-.6 3v5"
                    stroke="#fff8d9"
                    strokeWidth="1.1"
                  />
                </g>
              ))}
            </g>
          ))}
        </g>
      )
    return patterns[n]!.map((pos) => pip(n, pos, suit === 'p'))
  }
  return (
    <svg
      viewBox="0 0 48 68"
      aria-hidden="true"
      textAnchor="middle"
      fill={ink}
      fontWeight="900"
      fontFamily="KaiTi, Yu Mincho, SimSun, serif"
    >
      {artwork()}
    </svg>
  )
}
