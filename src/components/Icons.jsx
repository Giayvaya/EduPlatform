// Minimal, consistent stroke-based SVG icons for MiriStudy.
// Keeping icons in one file avoids extra dependencies and ensures uniform styling.

export function LogoMark({ size = 28, inverted = false }) {
  const bg = inverted ? '#FFFFFF' : '#142B4D'
  const fg = inverted ? '#142B4D' : '#FFFFFF'
  const accent = inverted ? '#243F66' : '#EAF1F8'

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="7" fill={bg} />
      <path
        d="M7 13L16 8.5L25 13L16 17.5L7 13Z"
        stroke={fg}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M10.5 15V20.5C10.5 21.8 13 23 16 23C19 23 21.5 21.8 21.5 20.5V15"
        stroke={fg}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M25 13V19.5"
        stroke={accent}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function SearchIcon({ size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20L16.2 16.2" />
    </svg>
  )
}

export function MenuIcon({ size = 22 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M4 7H20" />
      <path d="M4 12H20" />
      <path d="M4 17H20" />
    </svg>
  )
}

export function CloseIcon({ size = 22 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M6 6L18 18" />
      <path d="M18 6L6 18" />
    </svg>
  )
}

export function ArrowRightIcon({ size = 16 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12H19" />
      <path d="M13 6L19 12L13 18" />
    </svg>
  )
}

export function StarIcon({ size = 15 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 2.8L14.8 8.5L21 9.4L16.5 13.8L17.6 20L12 17L6.4 20L7.5 13.8L3 9.4L9.2 8.5L12 2.8Z" />
    </svg>
  )
}

export function InfoIcon({ size = 18 }) {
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
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11V16" />
      <circle cx="12" cy="8" r="0.7" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function PlaySmallIcon({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M7 4.5V19.5L19 12Z" />
    </svg>
  )
}

export function ClockSmallIcon({ size = 15 }) {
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
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5V12L15 13.8" />
    </svg>
  )
}

export function IconByName({ name, size = 22 }) {
  const commonProps = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '1.8',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  }

  switch (name) {
    case 'code':
      return (
        <svg {...commonProps}>
          <path d="M8 9L4 12L8 15" />
          <path d="M16 9L20 12L16 15" />
          <path d="M14 6L10 18" />
        </svg>
      )
    case 'chart':
      return (
        <svg {...commonProps}>
          <path d="M4 19H20" />
          <path d="M7 16V11" />
          <path d="M12 16V7" />
          <path d="M17 16V13" />
        </svg>
      )
    case 'compass':
      return (
        <svg {...commonProps}>
          <circle cx="12" cy="12" r="9" />
          <path d="M15.5 8.5L13.5 13.5L8.5 15.5L10.5 10.5L15.5 8.5Z" />
        </svg>
      )
    case 'briefcase':
      return (
        <svg {...commonProps}>
          <rect x="3" y="7" width="18" height="13" rx="2" />
          <path d="M8 7V5C8 4.4 8.4 4 9 4H15C15.6 4 16 4.4 16 5V7" />
          <path d="M3 12H21" />
        </svg>
      )
    case 'book':
      return (
        <svg {...commonProps}>
          <path d="M4 5.5C4 4.7 4.7 4 5.5 4H11C12.7 4 14 5.3 14 7V20C14 18.9 13.1 18 12 18H5.5C4.7 18 4 17.3 4 16.5V5.5Z" />
          <path d="M20 5.5C20 4.7 19.3 4 18.5 4H13C11.3 4 10 5.3 10 7V20C10 18.9 10.9 18 12 18H18.5C19.3 18 20 17.3 20 16.5V5.5Z" />
        </svg>
      )
    case 'layers':
      return (
        <svg {...commonProps}>
          <path d="M12 4L3 9L12 14L21 9L12 4Z" />
          <path d="M3 14L12 19L21 14" />
        </svg>
      )
    case 'award':
      return (
        <svg {...commonProps}>
          <circle cx="12" cy="9" r="5" />
          <path d="M9 13.5L8 21L12 19L16 21L15 13.5" />
        </svg>
      )
    case 'users':
      return (
        <svg {...commonProps}>
          <circle cx="9" cy="8" r="3.5" />
          <path d="M3 19C3 16 5.7 14 9 14C12.3 14 15 16 15 19" />
          <circle cx="16.5" cy="9" r="2.5" />
          <path d="M16.5 14C19 14 21 15.6 21 18.5" />
        </svg>
      )
    case 'clock':
      return (
        <svg {...commonProps}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7V12L15.5 14" />
        </svg>
      )
    case 'shield':
      return (
        <svg {...commonProps}>
          <path d="M12 3L5 6V11.5C5 16.1 8 19.8 12 21C16 19.8 19 16.1 19 11.5V6L12 3Z" />
          <path d="M9 12L11 14L15.5 9.5" />
        </svg>
      )
    default:
      return null
  }
}
