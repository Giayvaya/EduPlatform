import { L, fill, useLang } from '../../lib/lang'
import { DownloadIcon, FileDocIcon } from './ClassroomIcons'
import './CourseMaterials.css'

const TEXT = {
  title: L('သင်ခန်းစာ ဖိုင်များ', 'Course materials', '강의 자료'),
  subtitle: L(
    'မှတ်စု၊ ဆလိုက်၊ လေ့ကျင့်ခန်းနဲ့ ဖတ်စာ နမူနာဖိုင်တွေကို ဒေါင်းလုဒ်လုပ်နိုင်ပါတယ်။ ဖိုင်တွေကတော့ အင်္ဂလိပ်လို ဖြစ်ပါတယ်။',
    'Download sample notes, slides, worksheets and reading guides. The files are in English.',
    '학습 노트, 슬라이드, 연습지, 읽기 자료의 예시 파일을 내려받을 수 있습니다. 파일은 영어로 되어 있습니다.',
  ),
  files: L('ဖိုင် {count} ခု', '{count} {count|file|files}', '파일 {count}개'),
  download: L('ဒေါင်းလုဒ်', 'Download', '내려받기'),
}

export default function CourseMaterials({ materials }) {
  const { t, n } = useLang()
  const baseUrl = import.meta.env.BASE_URL || '/'

  return (
    <section
      className="classroom-panel"
      aria-labelledby="course-materials-heading"
    >
      <div className="classroom-panel__header">
        <div>
          <h2 id="course-materials-heading" className="classroom-panel__title">
            {t(TEXT.title)}
          </h2>
          <p className="classroom-panel__subtitle">{t(TEXT.subtitle)}</p>
        </div>
        <span className="classroom-panel__badge">
          {fill(t(TEXT.files), { count: n(materials.length) })}
        </span>
      </div>

      <ul className="materials-list">
        {materials.map((item) => {
          const fileUrl = `${baseUrl}${item.path}`

          return (
            <li key={item.id} className="material-row">
              <div className="material-row__left">
                <span className="material-row__icon">
                  <FileDocIcon size={18} />
                </span>
                <div className="material-row__info">
                  <span className="material-row__name">{t(item.name)}</span>
                  <div className="material-row__meta">
                    <span className="material-row__type">{t(item.fileType)}</span>
                    {item.fileSize && (
                      <span className="material-row__size">
                        {item.fileSize}
                      </span>
                    )}
                    <span className="material-row__filename">
                      {item.fileName}
                    </span>
                  </div>
                </div>
              </div>

              <a
                href={fileUrl}
                download={item.fileName}
                className="btn material-row__download-btn"
              >
                <DownloadIcon size={15} />
                <span>{t(TEXT.download)}</span>
              </a>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
