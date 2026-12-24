import { L, fill, useLang } from '../../lib/lang'
import { CalendarIcon } from './DashboardIcons'
import './WelcomeBanner.css'

// Chrome has no Burmese dates and would show the computer's own language.
const MONTHS = ['ဇန်နဝါရီ', 'ဖေဖော်ဝါရီ', 'မတ်', 'ဧပြီ', 'မေ', 'ဇွန်', 'ဇူလိုင်', 'ဩဂုတ်', 'စက်တင်ဘာ', 'အောက်တိုဘာ', 'နိုဝင်ဘာ', 'ဒီဇင်ဘာ']
const DAYS = ['တနင်္ဂနွေ', 'တနင်္လာ', 'အင်္ဂါ', 'ဗုဒ္ဓဟူး', 'ကြာသပတေး', 'သောကြာ', 'စနေ']

function dateText(date, lang, n) {
  if (lang === 'my') return `${n(date.getFullYear())} ${MONTHS[date.getMonth()]} ${n(date.getDate())}၊ ${DAYS[date.getDay()]}`
  return new Intl.DateTimeFormat(lang === 'ko' ? 'ko-KR' : 'en-US', { dateStyle: 'full' }).format(date)
}

const TEXT = {
  label: L('ကြိုဆိုစာ', 'Student welcome', '환영 인사'),
  demo: L('နမူနာ မြင်ကွင်း', 'Demo Student View', '예시 학생 화면'),
  title: L('{name}၊ ပြန်လည်ကြိုဆိုပါသည်။', 'Welcome back, {name}!', '{name}님, 다시 오셨네요!'),
  body: L(
    'နေ့စဉ် အနည်းငယ်စီ လေ့လာပါ။ ရပ်ခဲ့သည့်နေရာမှ ဆက်လေ့လာပါ သို့မဟုတ် ယနေ့ အချိန်ဇယားကို ကြည့်ပါ။',
    'Steady daily focus builds lasting mastery. Pick up where you left off or review today’s study sessions.',
    '매일 조금씩 하는 공부가 실력이 됩니다. 멈춘 곳부터 이어서 하거나 오늘 일정을 확인하세요.',
  ),
  courses: L('ကျွန်ုပ်၏ သင်တန်းများ ကြည့်ရန်', 'View My Courses', '내 강좌 보기'),
}

export default function WelcomeBanner({ studentName, onOpenCourses }) {
  const { lang, t, n } = useLang()

  return (
    <section className="welcome-banner" aria-label={t(TEXT.label)}>
      <div className="welcome-banner__content">
        <div className="welcome-banner__meta">
          <span className="welcome-banner__date">
            <CalendarIcon size={15} />
            {dateText(new Date(), lang, n)}
          </span>
          <span className="welcome-banner__demo-pill">{t(TEXT.demo)}</span>
        </div>
        <h1 className="welcome-banner__title">{fill(t(TEXT.title), { name: studentName })}</h1>
        <p className="welcome-banner__subtitle">{t(TEXT.body)}</p>
      </div>
      <div className="welcome-banner__actions">
        <button type="button" className="btn btn-primary" onClick={onOpenCourses}>
          {t(TEXT.courses)}
        </button>
      </div>
    </section>
  )
}
