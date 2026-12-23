/** The mark is a syllable block: consonant, vowel and final consonant. */
export default function Logo() {
  return (
    <span className="brand__name">
      <svg className="brand__mark" viewBox="0 0 32 32" width="32" height="32" aria-hidden="true">
        <rect width="32" height="32" rx="9" fill="#12284a" />
        <circle cx="12" cy="12" r="4.4" fill="none" stroke="#f5b93d" strokeWidth="3" />
        <rect x="21" y="6" width="3.6" height="12.4" rx="1" fill="#8fc1f7" />
        <path d="M7 20.8h3.6v2.4H24.6v3.4H7z" fill="#f3917f" />
      </svg>
      EduPlatform
    </span>
  )
}
