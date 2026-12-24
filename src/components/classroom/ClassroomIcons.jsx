// Minimal inline SVG icons for the Online Classroom.

const iconProps = (size) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: '1.85',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
})

export function PlayIcon({ size = 18 }) {
  return (
    <svg {...iconProps(size)} fill="currentColor" stroke="none">
      <path d="M7 5.2L19 12L7 18.8V5.2Z" />
    </svg>
  )
}

export function PauseIcon({ size = 18 }) {
  return (
    <svg {...iconProps(size)} fill="currentColor" stroke="none">
      <rect x="6.5" y="5" width="4" height="14" rx="1" />
      <rect x="13.5" y="5" width="4" height="14" rx="1" />
    </svg>
  )
}

export function ChevronDownIcon({ size = 17 }) {
  return (
    <svg {...iconProps(size)}>
      <path d="M6 9L12 15L18 9" />
    </svg>
  )
}

export function ChevronLeftIcon({ size = 16 }) {
  return (
    <svg {...iconProps(size)}>
      <path d="M15 6L9 12L15 18" />
    </svg>
  )
}

export function ChevronRightIcon({ size = 16 }) {
  return (
    <svg {...iconProps(size)}>
      <path d="M9 6L15 12L9 18" />
    </svg>
  )
}

export function DownloadIcon({ size = 16 }) {
  return (
    <svg {...iconProps(size)}>
      <path d="M12 4V15" />
      <path d="M7.5 10.5L12 15L16.5 10.5" />
      <path d="M5 19H19" />
    </svg>
  )
}

export function FileDocIcon({ size = 18 }) {
  return (
    <svg {...iconProps(size)}>
      <path d="M6 3.5H14.5L18.5 7.5V20.5H6V3.5Z" />
      <path d="M14 3.5V8H18.5" />
      <path d="M9 12.5H15.5" />
      <path d="M9 16H13.5" />
    </svg>
  )
}

export function VideoOffIcon({ size = 28 }) {
  return (
    <svg {...iconProps(size)}>
      <rect x="3" y="6" width="14" height="12" rx="2" />
      <path d="M17 10L21 7.5V16.5L17 14" />
      <path d="M3 3L21 21" />
    </svg>
  )
}

export function EditIcon({ size = 15 }) {
  return (
    <svg {...iconProps(size)}>
      <path d="M12 20H20" />
      <path d="M16.5 3.5A2.1 2.1 0 0 1 19.5 6.5L8 18L4 19L5 15L16.5 3.5Z" />
    </svg>
  )
}

export function TrashIcon({ size = 15 }) {
  return (
    <svg {...iconProps(size)}>
      <path d="M4 7H20" />
      <path d="M9 7V4.5H15V7" />
      <path d="M6.5 7L7.5 19.5H16.5L17.5 7" />
    </svg>
  )
}
