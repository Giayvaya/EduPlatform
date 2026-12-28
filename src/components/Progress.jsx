import { L, fill, useLang } from '../lib/lang'

const TEXT = { done: L('သင်ခန်းစာ {total} ခုထဲက {done} ခု ပြီးပါပြီ', '{done} of {total} lessons completed', '강의 {total}개 중 {done}개 완료') }

/** How much of a course is finished, as words and a bar. */
export default function Progress({ done, total }) {
  const { t, n } = useLang()
  return (
    <div className="progress">
      <span className="small">{fill(t(TEXT.done), { done: n(done), total: n(total) })}</span>
      <span className="progress__bar" aria-hidden="true">
        <span style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
      </span>
    </div>
  )
}
