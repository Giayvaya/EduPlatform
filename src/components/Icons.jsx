const PATHS = {
  home: 'M4 11L12 4L20 11V20H14V14H10V20H4Z',
  book: 'M12 6C10 4.5 7 4 4 4.5V18.5C7 18 10 18.5 12 20C14 18.5 17 18 20 18.5V4.5C17 4 14 4.5 12 6ZM12 6V20',
  play: 'M7 4.5V19.5L19 12Z',
  help: 'M12 21A9 9 0 1 0 12 3A9 9 0 0 0 12 21ZM9.5 9.5C9.5 6.5 14.5 6.5 14.5 9.5C14.5 11.5 12 11.5 12 13.5M12 16.8V17',
  menu: 'M4 7H20M4 12H20M4 17H20',
  close: 'M6 6L18 18M18 6L6 18',
  arrow: 'M5 12H19M13 6L19 12L13 18',
  check: 'M5 12.5L10 17.5L19 7',
  external: 'M14 4H20V10M20 4L11 13M18 14V20H4V6H10',
}

export default function Icon({ name, size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={PATHS[name]} />
    </svg>
  )
}
