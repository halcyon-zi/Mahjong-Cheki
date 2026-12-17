const paths = {
  home: 'M3 11 12 3l9 8M5 10v10h5v-6h4v6h5V10M16 6V4h2v4',
  book: 'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14M6 9l2 .4M16 9.4l2-.4M6 13l2 .4',
  cup: 'M6 4h12v4q0 7-6 7T6 8ZM6 6H2q0 6 5 6M18 6h4q0 6-5 6M12 15v4M8 20h8M10 8h4',
  sound: 'M3 9h4l5-5v16l-5-5H3zM16 9q3 3 0 6M19 6q6 6 0 12',
  mute: 'M3 9h4l5-5v16l-5-5H3zM16 10l5 5m0-5-5 5',
  tile: 'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2ZM5 18h14M8.5 8h7v5h-7zM12 6v10',
  history: 'M3 5v6h6M3 11a9 9 0 1 1 2 7M12 7v5l4 2',
  settings:
    'M2 7h4m6 0h10M2 17h10m6 0h4M6 7a3 3 0 1 0 6 0 3 3 0 0 0-6 0M12 17a3 3 0 1 0 6 0 3 3 0 0 0-6 0',
}
export default function CafeIcon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      className="cafe-icon"
      aria-hidden="true"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  )
}
