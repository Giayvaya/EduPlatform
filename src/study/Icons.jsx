const PATHS = {
  home: 'M4 11L12 4L20 11V20H14V14H10V20H4Z',
  book: 'M12 6C10 4.5 7 4 4 4.5V18.5C7 18 10 18.5 12 20C14 18.5 17 18 20 18.5V4.5C17 4 14 4.5 12 6ZM12 6V20',
  play: 'M7 4.5V19.5L19 12Z',
  help: 'M12 21A9 9 0 1 0 12 3A9 9 0 0 0 12 21ZM9.5 9.5C9.5 6.5 14.5 6.5 14.5 9.5C14.5 11.5 12 11.5 12 13.5M12 16.8V17',
  menu: 'M4 7H20M4 12H20M4 17H20',
  close: 'M6 6L18 18M18 6L6 18',
  arrow: 'M5 12H19M13 6L19 12L13 18',
  check: 'M5 12.5L10 17.5L19 7',
  back: 'M19 12H5M11 6L5 12L11 18',
  clock: 'M12 21A9 9 0 1 0 12 3A9 9 0 0 0 12 21ZM12 7V12L15.5 14',
  speech: 'M4 5H20V16H12L7 20V16H4ZM8 9H16M8 12H13',
  layers: 'M12 4L21 9L12 14L3 9ZM4 13.5L12 18L20 13.5',
  level: 'M5 20V14M12 20V9M19 20V4',
  page: 'M6 3H14L19 8V21H6ZM14 3V8H19M9 13H16M9 17H14',
  pencil: 'M4 20L5 15L16 4L20 8L9 19ZM13.5 6.5L17.5 10.5',
  star: 'M12 4L14.4 9.2L20 9.9L15.8 13.7L17 19.3L12 16.5L7 19.3L8.2 13.7L4 9.9L9.6 9.2Z',
  show: 'M2.5 12C5 7.5 8.5 5.5 12 5.5S19 7.5 21.5 12C19 16.5 15.5 18.5 12 18.5S5 16.5 2.5 12ZM12 15A3 3 0 1 0 12 9A3 3 0 0 0 12 15Z',
  hide: 'M4 4L20 20M9.5 5.9C13.9 4.6 18.5 6.6 21.5 12C20.7 13.4 19.8 14.6 18.8 15.6M15 17.9C10.5 19.5 5.6 17.5 2.5 12C3.4 10.4 4.5 9.1 5.7 8.1M10 10A3 3 0 0 0 14 14',
  lock: 'M6 11H18V20H6ZM8.5 11V8A3.5 3.5 0 0 1 15.5 8V11',
  pause: 'M8 5V19M16 5V19',
  sound: 'M4 9H8L13 5V19L8 15H4ZM16.5 9C18.3 10.7 18.3 13.3 16.5 15',
  mute: 'M4 9H8L13 5V19L8 15H4ZM17 10L21 14M21 10L17 14',
  full: 'M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15',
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
