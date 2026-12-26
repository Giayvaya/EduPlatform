import { LECTURES, posterOf } from '../data/lectures'
import { L, useLang } from '../lib/lang'
import Icon from './Icons'
import './study.css'
import './lectures.css'

const TEXT = {
  watch: L('ကြည့်ရန်', 'Watch', '강의 보기'),
}

/** The three sample lessons, on the home page and on the page with all of them. */
export default function LectureCards() {
  const { t } = useLang()
  return (
    <div className="card-grid lecture-cards">
      {LECTURES.map((lecture) => (
        <a key={lecture.id} className="card" href={`#/lectures/${lecture.id}`}>
          <span className="lecture-cards__cover">
            <img src={posterOf(lecture.id)} alt="" width="1280" height="720" loading="lazy" />
            <i>
              <Icon name="play" size={24} />
            </i>
          </span>
          <span className="card__body">
            <span className="pill">{t(lecture.subject)}</span>
            <strong className="card__title">{t(lecture.title)}</strong>
            <span>{t(lecture.about)}</span>
            <span className="card__meta">
              <span>{t(lecture.teacher)}</span>
              <span>
                <Icon name="level" size={17} />
                {t(lecture.level)}
              </span>
            </span>
            <span className="card__foot">
              <span className="card__go">
                {t(TEXT.watch)} <Icon name="arrow" size={17} />
              </span>
            </span>
          </span>
        </a>
      ))}
    </div>
  )
}
