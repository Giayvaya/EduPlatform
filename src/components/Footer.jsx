import { EXAMS } from '../data/courses'
import { L, useLang } from '../lib/lang'
import Logo from './Logo'

const TEXT = {
  noJobs: L(
    'ကျွန်ုပ်တို့သည် အလုပ်၊ ဗီဇာ၊ ပြည်ပထွက်ခွာရေး ဝန်ဆောင်မှု မပေးပါ။ စရန်ငွေနှင့် နိုင်ငံကူးလက်မှတ် မတောင်းပါ။',
    'We do not arrange jobs, visas or travel. We never ask for deposits or passports.',
    '취업, 비자, 출국을 알선하지 않습니다. 예치금이나 여권을 요구하지 않습니다.',
  ),
  pending: L('ပြင်ဆင်ဆဲ', 'In preparation', '준비 중'),
}

const GROUPS = [
  {
    title: L('သင်တန်းများ', 'Courses', '강좌'),
    links: EXAMS.map((exam) => ({ href: `#/courses?exam=${exam.id}`, label: exam.name })),
  },
  {
    title: L('လေ့လာရန်', 'Study', '공부하기'),
    links: [
      { href: '#/free', label: L('အခမဲ့သင်ခန်းစာ', 'Free lesson', '무료 강의') },
      { href: '#/level-test', label: L('အဆင့်စစ်ခြင်း', 'Level check', '수준 확인') },
      { href: '#/exams', label: L('စာမေးပွဲလမ်းညွှန်', 'Exam guide', '시험 안내') },
      { href: '#/dashboard', label: L('ဒက်ရှ်ဘုတ် နမူနာ', 'Dashboard demo', '대시보드 예시') },
    ],
  },
  {
    title: L('EduPlatform အကြောင်း', 'About', '안내'),
    links: [
      { href: '#/teachers', label: L('ဆရာများ', 'Teachers', '선생님') },
      { href: '#/help', label: L('အကူအညီ', 'Help', '도움말') },
    ],
  },
]

// Fill these in only with real, registered details.
const DETAILS = [
  L('ကုမ္ပဏီအမည်', 'Company name', '회사명'),
  L('မှတ်ပုံတင်အမှတ်', 'Registration number', '등록번호'),
  L('လိပ်စာ', 'Address', '주소'),
  L('ဆက်သွယ်ရန်', 'Contact', '연락처'),
]

export default function Footer() {
  const { t } = useLang()
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer__grid">
          <div className="footer__about">
            <p className="brand">
              <Logo />
            </p>
            <p className="footer__promise">{t(TEXT.noJobs)}</p>
          </div>
          {GROUPS.map((group) => (
            <nav key={group.title.en} aria-label={t(group.title)}>
              <p className="footer__title">{t(group.title)}</p>
              <ul>
                {group.links.map((link) => (
                  <li key={link.href}>
                    <a href={link.href}>{t(link.label)}</a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <dl className="footer__details">
          {DETAILS.map((label) => (
            <div key={label.en}>
              <dt>{t(label)}</dt>
              <dd>{t(TEXT.pending)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </footer>
  )
}
