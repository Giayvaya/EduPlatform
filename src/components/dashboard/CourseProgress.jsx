import { L, fill, useLang } from '../../lib/lang'
import { CATEGORY_NAMES } from '../../data/dashboardData'

const TEXT = {
  progress: L('တိုးတက်မှု', 'progress', '진도'),
  sample: L('နမူနာဆရာ - {name}', 'Sample Instructor: {name}', '예시 선생님: {name}'),
}

export function ProgressBar({ course }) {
  const { t } = useLang()
  return (
    <div
      className="pastel-progress"
      role="progressbar"
      aria-valuenow={course.progressPercent}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`${t(course.title)} ${t(TEXT.progress)}`}
    >
      <div className="pastel-progress__fill" style={{ width: `${course.progressPercent}%` }} />
    </div>
  )
}

export function Category({ name }) {
  const { t } = useLang()
  return t(CATEGORY_NAMES[name] ?? name)
}

export function SampleInstructor({ name }) {
  const { t } = useLang()
  return fill(t(TEXT.sample), { name })
}
