// Clean, consistent stroke-based SVG icons for the Student Dashboard.

const baseIconProps = (size) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: '1.8',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
})

export function DashboardIcon({ size = 19 }) {
  return (
    <svg {...baseIconProps(size)}>
      <rect x="3" y="3" width="7.5" height="7.5" rx="1.5" />
      <rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5" />
      <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5" />
      <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5" />
    </svg>
  )
}

export function BookOpenIcon({ size = 19 }) {
  return (
    <svg {...baseIconProps(size)}>
      <path d="M3.5 5.5C3.5 4.7 4.2 4 5 4H10.5C12.2 4 13.5 5.3 13.5 7V20C13.5 18.9 12.6 18 11.5 18H5C4.2 18 3.5 17.3 3.5 16.5V5.5Z" />
      <path d="M20.5 5.5C20.5 4.7 19.8 4 19 4H13.5C11.8 4 10.5 5.3 10.5 7V20C10.5 18.9 11.4 18 12.5 18H19C19.8 18 20.5 17.3 20.5 16.5V5.5Z" />
    </svg>
  )
}

export function CalendarIcon({ size = 19 }) {
  return (
    <svg {...baseIconProps(size)}>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M8 3V7" />
      <path d="M16 3V7" />
      <path d="M3 10H21" />
    </svg>
  )
}

export function NotesIcon({ size = 19 }) {
  return (
    <svg {...baseIconProps(size)}>
      <path d="M6 3.5H15L19 7.5V20.5H6V3.5Z" />
      <path d="M14.5 3.5V8H19" />
      <path d="M9 12H16" />
      <path d="M9 15.5H14" />
    </svg>
  )
}

export function SettingsIcon({ size = 19 }) {
  return (
    <svg {...baseIconProps(size)}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15A1.7 1.7 0 0 0 19.7 16.8L19.8 16.9A2 2 0 1 1 17 19.7L16.9 19.6A1.7 1.7 0 0 0 15.1 19.3A1.7 1.7 0 0 0 14 20.9V21A2 2 0 1 1 10 21V20.9A1.7 1.7 0 0 0 8.9 19.3A1.7 1.7 0 0 0 7.1 19.6L7 19.7A2 2 0 1 1 4.2 16.9L4.3 16.8A1.7 1.7 0 0 0 4.6 15A1.7 1.7 0 0 0 3 13.9H2.9A2 2 0 1 1 2.9 9.9H3A1.7 1.7 0 0 0 4.6 8.8A1.7 1.7 0 0 0 4.3 7L4.2 6.9A2 2 0 1 1 7 4.1L7.1 4.2A1.7 1.7 0 0 0 8.9 4.5H9A1.7 1.7 0 0 0 10.1 2.9V2.8A2 2 0 1 1 14.1 2.8V2.9A1.7 1.7 0 0 0 15.2 4.5A1.7 1.7 0 0 0 17 4.2L17.1 4.1A2 2 0 1 1 19.9 6.9L19.8 7A1.7 1.7 0 0 0 19.5 8.8V8.9A1.7 1.7 0 0 0 21.1 10H21.2A2 2 0 1 1 21.2 14H21.1A1.7 1.7 0 0 0 19.4 15Z" />
    </svg>
  )
}

export function HomeReturnIcon({ size = 19 }) {
  return (
    <svg {...baseIconProps(size)}>
      <path d="M19 12H5" />
      <path d="M11 6L5 12L11 18" />
    </svg>
  )
}

export function CheckCircleIcon({ size = 19 }) {
  return (
    <svg {...baseIconProps(size)}>
      <circle cx="12" cy="12" r="9" />
      <path d="M8.5 12.3L10.8 14.6L15.8 9.6" />
    </svg>
  )
}

export function ClockMetricIcon({ size = 19 }) {
  return (
    <svg {...baseIconProps(size)}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7V12L15.2 14" />
    </svg>
  )
}

export function TrophyIcon({ size = 19 }) {
  return (
    <svg {...baseIconProps(size)}>
      <path d="M8 4H16V10C16 12.2 14.2 14 12 14C9.8 14 8 12.2 8 10V4Z" />
      <path d="M8 6H5V8.5C5 10 6.1 11 7.6 11H8" />
      <path d="M16 6H19V8.5C19 10 17.9 11 16.4 11H16" />
      <path d="M12 14V18" />
      <path d="M8.5 20H15.5" />
    </svg>
  )
}

export function QuizIcon({ size = 18 }) {
  return (
    <svg {...baseIconProps(size)}>
      <rect x="4" y="3.5" width="16" height="17" rx="2" />
      <path d="M8 8.5H16" />
      <path d="M8 12.5H13" />
      <path d="M8 16.5H11" />
    </svg>
  )
}

export function QuestionIcon({ size = 19 }) {
  return (
    <svg {...baseIconProps(size)}>
      <path d="M4 5H20V16H12L7 20V16H4V5Z" />
      <path d="M8.5 9H15.5" />
      <path d="M8.5 12H13" />
    </svg>
  )
}

export function ReceiptIcon({ size = 19 }) {
  return (
    <svg {...baseIconProps(size)}>
      <path d="M5.5 3.5H18.5V20.5L15.3 18.5L12 20.5L8.7 18.5L5.5 20.5V3.5Z" />
      <path d="M9 8.5H15" />
      <path d="M9 12.5H15" />
    </svg>
  )
}

export function VideoIcon({ size = 19 }) {
  return (
    <svg {...baseIconProps(size)}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M10 9V15L15 12Z" />
    </svg>
  )
}
