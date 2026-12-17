function Cup() {
  return (
    <svg viewBox="0 0 100 100">
      <g className="cup-steam" fill="none">
        <path d="M35 29c6-8-7-11 0-20M50 26c6-9-7-12 0-21M64 29c6-8-7-11 0-20" />
      </g>
      <ellipse cx="48" cy="83" rx="43" ry="8" />
      <path d="M74 46c26-11 24 25-3 21" fill="none" strokeWidth="6" />
      <path d="M14 43q0 39 32 39t32-39Z" />
      <ellipse cx="46" cy="43" rx="32" ry="10" />
      <ellipse cx="46" cy="45" rx="26" ry="6" fill="currentColor" />
      <path d="M23 61q22 10 46 0" fill="none" />
    </svg>
  )
}

function Bread() {
  return (
    <svg viewBox="0 0 100 100">
      <path d="M8 62C4 31 36 7 67 19s35 43 12 57S12 92 8 62Z" fill="#f4c178" />
      <path
        d="M23 34q18-2 24 15M43 23q16 2 22 17M65 23q11 3 15 11"
        fill="none"
        strokeWidth="5"
      />
      <path d="M16 66q26 21 65-5" fill="none" />
    </svg>
  )
}

export default function CafeMotifs() {
  return (
    <div className="cafe-motifs" aria-hidden="true">
      <Cup />
      <Bread />
      <Bread />
      <Cup />
    </div>
  )
}
