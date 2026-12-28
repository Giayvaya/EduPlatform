import './TeacherPhoto.css'

/** The teacher's photo, or a plain figure while there is none. The name is always written next to it. */
export default function TeacherPhoto({ teacher }) {
  if (teacher.photo) return <img className="teacher-photo" src={teacher.photo} alt="" width={96} height={96} loading="lazy" />
  return (
    <svg className="teacher-photo" viewBox="0 0 96 96" width={96} height={96} aria-hidden="true">
      <rect width="96" height="96" fill="var(--color-soft-blue)" />
      <circle cx="48" cy="38" r="17" fill="var(--color-navy-muted)" />
      <path d="M14 96c0-22 15-34 34-34s34 12 34 34z" fill="var(--color-navy-muted)" />
    </svg>
  )
}
