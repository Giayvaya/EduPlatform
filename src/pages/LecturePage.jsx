import Icon from '../study/Icons'
import LectureQuiz from '../study/LectureQuiz'
import LectureTest from '../study/LectureTest'
import '../study/lectures.css'
import { LECTURE_CONTENT } from '../data/lectureContent'
import { captionsOf, findLecture, pdfOf, posterOf, videoOf } from '../data/lectures'
import { L, LANGUAGES, useLang } from '../lib/lang'
import LecturesPage from './LecturesPage'

const TEXT = {
  back: L('ဗီဒီယို သင်ခန်းစာအားလုံး', 'All video lessons', '영상 강의 전체'),
  none: L('ဒီသင်ခန်းစာကို မတွေ့ပါ', 'We could not find this lesson', '이 강의를 찾을 수 없습니다'),
  sample: L('နမူနာ ဗီဒီယိုမှာ အသံ မပါပါဘူး။ စာတန်းထိုးကို ဖတ်ပါ။', 'This sample video has no sound. Read the captions.', '예시 영상이라 소리가 없습니다. 자막으로 보세요.'),
  parts: L('သင်ခန်းစာ အပိုင်းများ', 'Parts of the lesson', '강의 자료'),
  core: L('ဒါလေးကို မှတ်ထားပါ', 'Remember this', '이것만 기억하세요'),
  mistakes: L('မှားတတ်တာတွေ', 'Common mistakes', '자주 하는 실수'),
  wrong: L('အမှား', 'Wrong', '틀림'),
  right: L('အမှန်', 'Right', '맞음'),
  download: L('PDF ဖွင့်ရန်', 'Open the PDF', 'PDF 열기'),
  print: L('ပုံနှိပ်ရန်', 'Print', '인쇄하기'),
  contents: L('မာတိကာ', 'Contents', '차례'),
  exercises: L('အခန်းတိုင်းမှာ ဥပမာနဲ့ လေ့ကျင့်ခန်း ၃ ခု ပါပြီး အဖြေက နောက်ဆုံးစာမျက်နှာမှာ ရှိပါတယ်။', 'Each unit has an example and 3 exercises. The answers are on the last page.', '단원마다 예제와 연습 문제 3개가 있고, 정답은 마지막 쪽에 있습니다.'),
  printed: L('ပုံနှိပ်ပြီးသား စာအုပ်ကိုတော့ မရောင်းသေးပါဘူး။', 'Printed books are not on sale yet.', '인쇄된 책은 아직 판매하지 않습니다.'),
  teacherIntro: L('အတန်းမှာ သုံးဖို့ ဖိုင်တွေပါ။ ပုံနှိပ်ပြီး ဝေပေးနိုင်ပါတယ်။', 'Files for your class. Print them and hand them out.', '수업에 쓰는 파일입니다. 인쇄해서 나눠 주세요.'),
  teacherOnly: L('ဒါက နမူနာမို့ အားလုံး မြင်ရပါတယ်။ တကယ့်ဝန်ဆောင်မှုမှာ အဖြေပါတဲ့ မေးခွန်းလွှာကို ဆရာတွေပဲ မြင်ရပါမယ်။', 'Everyone can see this in the sample. In the real service only teachers will see the test paper with answers.', '예시라서 모두 볼 수 있습니다. 실제 서비스에서는 정답이 있는 시험지를 선생님만 봅니다.'),
}

const PARTS = [
  { id: 'report', icon: 'page', name: L('အနှစ်ချုပ်', 'Short report', '짧은 요약') },
  { id: 'quiz', icon: 'speech', name: L('ဉာဏ်စမ်း', 'Quiz', '퀴즈') },
  { id: 'test', icon: 'clock', name: L('စာမေးပွဲ', 'Test', '시험') },
  { id: 'textbook', icon: 'book', name: L('စာအုပ်', 'Textbook', '교재') },
  { id: 'teachers', icon: 'layers', name: L('ဆရာများအတွက်', 'For teachers', '선생님용') },
]

const CLASS_FILES = [
  { kind: 'test', name: L('မေးခွန်းလွှာနှင့် အဖြေများ', 'Test paper with answers', '시험지와 정답') },
  { kind: 'report', name: L('အနှစ်ချုပ်', 'Short report', '짧은 요약') },
  { kind: 'textbook', name: L('စာအုပ်', 'Textbook', '교재') },
]

/** Prints a PDF without leaving the page. Phones cannot do that, so they open the file. */
function printFile(address) {
  if (window.matchMedia('(pointer: coarse)').matches) {
    window.open(address, '_blank')
    return
  }
  document.getElementById('print-frame')?.remove()
  const frame = document.createElement('iframe')
  frame.id = 'print-frame'
  frame.className = 'print-frame'
  frame.setAttribute('aria-hidden', 'true')
  frame.tabIndex = -1
  frame.onload = () => {
    try {
      frame.contentWindow.focus()
      frame.contentWindow.print()
    } catch {
      window.open(address, '_blank')
    }
  }
  frame.src = address
  document.body.append(frame)
}

function FileButtons({ id, kind, name }) {
  const { t, lang } = useLang()
  const address = pdfOf(id, kind, lang)
  const about = name ? `${t(name)}: ` : ''
  return (
    <p className="lecture__files">
      <a className="button" href={address} target="_blank" rel="noreferrer" aria-label={about ? about + t(TEXT.download) : undefined}>
        {t(TEXT.download)}
      </a>
      <button type="button" className="button lecture__print" onClick={() => printFile(address)} aria-label={about ? about + t(TEXT.print) : undefined}>
        {t(TEXT.print)}
      </button>
    </p>
  )
}

function Report({ lecture, report }) {
  const { t } = useLang()
  return (
    <>
      <div className="lecture__core">
        <h3>{t(TEXT.core)}</h3>
        <p>{t(report.core)}</p>
      </div>
      <ol className="lecture__points">
        {report.points.map((item, index) => (
          <li key={index}>
            <h3>{t(item.point)}</h3>
            <p>{t(item.detail)}</p>
          </li>
        ))}
      </ol>
      <h3>{t(TEXT.mistakes)}</h3>
      <ul className="lecture__mistakes" lang={lecture.lang}>
        {report.mistakes.map(([wrong, right]) => (
          <li key={wrong}>
            <p className="is-wrong">
              <Icon name="close" size={18} />
              <span className="sr-only">{t(TEXT.wrong)}</span>
              {wrong}
            </p>
            <p className="is-right">
              <Icon name="check" size={18} />
              <span className="sr-only">{t(TEXT.right)}</span>
              {right}
            </p>
          </li>
        ))}
      </ul>
      <FileButtons id={lecture.id} kind="report" />
    </>
  )
}

function Textbook({ lecture, textbook }) {
  const { t } = useLang()
  return (
    <>
      <p>{t(textbook.intro)}</p>
      <h3>{t(TEXT.contents)}</h3>
      <ol className="lecture__contents">
        {textbook.units.map((unit, index) => (
          <li key={index}>{t(unit.heading)}</li>
        ))}
      </ol>
      <p>{t(TEXT.exercises)}</p>
      <FileButtons id={lecture.id} kind="textbook" />
      <p className="small">{t(TEXT.printed)}</p>
    </>
  )
}

function ForTeachers({ lecture }) {
  const { t } = useLang()
  return (
    <>
      <p>{t(TEXT.teacherIntro)}</p>
      <ul className="lecture__class">
        {CLASS_FILES.map((file) => (
          <li key={file.kind}>
            <h3>{t(file.name)}</h3>
            <FileButtons id={lecture.id} kind={file.kind} name={file.name} />
          </li>
        ))}
      </ul>
      <p className="small">{t(TEXT.teacherOnly)}</p>
    </>
  )
}

function Lecture({ lecture, part }) {
  const { t, lang } = useLang()
  const content = LECTURE_CONTENT[lecture.id]
  const bodies = {
    report: <Report lecture={lecture} report={content.report} />,
    quiz: <LectureQuiz questions={content.quiz} taught={lecture.lang} />,
    test: <LectureTest questions={content.test} taught={lecture.lang} />,
    textbook: <Textbook lecture={lecture} textbook={content.textbook} />,
    teachers: <ForTeachers lecture={lecture} />,
  }
  return (
    <div className="wrap page lecture">
      <a className="text-link" href="#/lectures">
        <Icon name="back" size={18} />
        {t(TEXT.back)}
      </a>
      <h1>{t(lecture.title)}</h1>
      <p className="lead">{t(lecture.about)}</p>
      <p className="lecture__meta">
        <span className="pill">{t(lecture.subject)}</span>
        <span>{t(lecture.teacher)}</span>
        <span>{t(lecture.level)}</span>
      </p>
      {/* A new language needs a new player: browsers do not swap captions that are already on. */}
      <video key={lang} controls playsInline preload="metadata" poster={posterOf(lecture.id)} src={videoOf(lecture.id)} aria-label={t(lecture.title)}>
        <track default kind="captions" src={captionsOf(lecture.id, lang)} srcLang={lang} label={LANGUAGES.find((item) => item.code === lang).label} />
      </video>
      <p className="small">{t(TEXT.sample)}</p>

      <nav className="chips lecture__parts" aria-label={t(TEXT.parts)}>
        {PARTS.map((item) => (
          <a key={item.id} href={`#/lectures/${lecture.id}?part=${item.id}`} aria-current={item.id === part ? 'true' : undefined}>
            <Icon name={item.icon} size={18} />
            {t(item.name)}
          </a>
        ))}
      </nav>
      {/* Every part stays on the page, so answers are kept while a student looks at another one. */}
      {PARTS.map((item) => (
        <section key={item.id} hidden={item.id !== part} aria-label={t(item.name)} className="lecture__part">
          <h2>{t(item.name)}</h2>
          {bodies[item.id]}
        </section>
      ))}
    </div>
  )
}

/** #/lectures shows all lessons, #/lectures/<id>?part=quiz shows one of them. */
export default function LecturePage({ route }) {
  const { t } = useLang()
  if (!route.id) return <LecturesPage />
  const lecture = findLecture(route.id)
  if (!lecture) {
    return (
      <div className="wrap page narrow">
        <h1>{t(TEXT.none)}</h1>
        <a className="button" href="#/lectures">
          {t(TEXT.back)}
        </a>
      </div>
    )
  }
  const wanted = route.query.get('part')
  return <Lecture lecture={lecture} part={PARTS.some((item) => item.id === wanted) ? wanted : 'report'} />
}
