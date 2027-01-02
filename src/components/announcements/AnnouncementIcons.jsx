// Clean, expressive inline SVG icons for the Student Announcements feature.

const base = (size) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: '1.9',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
})

export function MegaphoneIcon({ size = 19 }) {
  return (
    <svg {...base(size)}>
      <path d="M3 11V13C3 14.1 3.9 15 5 15H7L12 19V5L7 9H5C3.9 9 3 9.9 3 11Z" />
      <path d="M16 9.5C17.2 10.3 17.8 11.1 17.8 12C17.8 12.9 17.2 13.7 16 14.5" />
      <path d="M18.8 7.2C20.4 8.5 21.2 10.1 21.2 12C21.2 13.9 20.4 15.5 18.8 16.8" />
    </svg>
  )
}

export function BookSparkIcon({ size = 19 }) {
  return (
    <svg {...base(size)}>
      <path d="M4 5.5C4 4.7 4.7 4 5.5 4H11C12.7 4 14 5.3 14 7V20C14 18.9 13.1 18 12 18H5.5C4.7 18 4 17.3 4 16.5V5.5Z" />
      <path d="M20 11.5V16.5C20 17.3 19.3 18 18.5 18H16C14.9 18 14 18.9 14 20V7C14 5.3 15.3 4 17 4" />
      <path d="M18.5 3.5V7.5" />
      <path d="M16.5 5.5H20.5" />
    </svg>
  )
}

export function ExamBadgeIcon({ size = 19 }) {
  return (
    <svg {...base(size)}>
      <rect x="4" y="3.5" width="16" height="17" rx="2.5" />
      <path d="M8 8.5H16" />
      <path d="M8 12.5H12.5" />
      <path d="M14.5 15.5L16 17L19 13.5" />
    </svg>
  )
}

export function EventSparkIcon({ size = 19 }) {
  return (
    <svg {...base(size)}>
      <rect x="3" y="5" width="18" height="16" rx="2.5" />
      <path d="M8 3V7" />
      <path d="M16 3V7" />
      <path d="M3 10H21" />
      <path d="M12 13L13 15L15 15.5L13.5 17L14 19L12 17.9L10 19L10.5 17L9 15.5L11 15L12 13Z" />
    </svg>
  )
}

export function PinIcon({ size = 14 }) {
  return (
    <svg {...base(size)}>
      <path d="M15 4L20 9L17 12L15 11L11 15L12 18L10.5 19.5L7 16L3.5 19.5" />
      <path d="M7 16L4.5 13.5L6 12L9 13L13 9L12 7L15 4Z" />
    </svg>
  )
}

export function CategoryIcon({ category, size = 18 }) {
  switch (category) {
    case 'courses':
      return <BookSparkIcon size={size} />
    case 'exams':
      return <ExamBadgeIcon size={size} />
    case 'events':
      return <EventSparkIcon size={size} />
    case 'general':
    default:
      return <MegaphoneIcon size={size} />
  }
}
