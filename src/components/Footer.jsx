import { L, useLang } from '../lib/lang'
import { LogoMark } from './Icons'
import './Footer.css'

const TEXT = {
  tagline: L(
    'ကိုရီးယားစာ၊ IELTS၊ GED နဲ့ IGCSE ကို အွန်လိုင်းမှာ စနစ်တကျ လေ့လာနိုင်တဲ့ နေရာပါ။',
    'A modern academic learning platform for Korean, IELTS, GED and IGCSE students.',
    '한국어, IELTS, GED, IGCSE를 체계적으로 배우는 온라인 학습 사이트입니다.',
  ),
  noJobs: L(
    'အလုပ်၊ ဗီဇာ၊ ပြည်ပခရီးစဉ် ဝန်ဆောင်မှုတွေ မပေးပါဘူး။ စရန်ငွေနဲ့ နိုင်ငံကူးလက်မှတ်လည်း ဘယ်တော့မှ မတောင်းပါဘူး။',
    'We do not arrange jobs, visas or travel. We never ask for deposits or passports.',
    '취업, 비자, 출국을 알선하지 않습니다. 예치금이나 여권을 요구하지 않습니다.',
  ),
  rights: L('မူပိုင်ခွင့် ရယူထားပါတယ်။', 'All rights reserved.', '모든 권리 보유.'),
}

const COLUMNS = [
  {
    heading: L('သင်တန်းများ', 'Courses', '강좌'),
    links: [
      { href: '#/courses', label: L('သင်တန်းစာရင်း', 'Course catalog', '강좌 목록') },
      { href: '#/plans', label: L('ဖွင့်ဖို့ စီစဉ်ထားတဲ့ သင်တန်းများ', 'Course plans', '개설 예정 강좌') },
      { href: '#/exams', label: L('စာမေးပွဲလမ်းညွှန်', 'Exam guide', '시험 안내') },
    ],
  },
  {
    heading: L('လေ့လာရန်', 'Study', '공부하기'),
    links: [
      { href: '#/dashboard', label: L('ဒက်ရှ်ဘုတ် နမူနာ', 'Dashboard demo', '대시보드 예시') },
      { href: '#/quizzes', label: L('ဉာဏ်စမ်းနှင့် စာမေးပွဲများ', 'Quizzes and exams', '퀴즈와 시험') },
      { href: '#/lectures', label: L('ဗီဒီယို သင်ခန်းစာများ', 'Video lessons', '영상 강의') },
      { href: '#/free', label: L('အခမဲ့သင်ခန်းစာ', 'Free lesson', '무료 강의') },
      { href: '#/level-test', label: L('အဆင့်စစ်ခြင်း', 'Level check', '수준 확인') },
    ],
  },
  {
    heading: L('MiriStudy အကြောင်း', 'About', '안내'),
    links: [
      { href: '#/teachers', label: L('ဆရာများ', 'Teachers', '선생님') },
      { href: '#/help', label: L('အကူအညီ', 'Help', '도움말') },
    ],
  },
]

export default function Footer({ onNavigate }) {
  const { t } = useLang()

  return (
    <footer id="footer" className="footer">
      <div className="container">
        <div className="footer__top">
          <div className="footer__brand-col">
            <a
              href="#/"
              className="footer__brand"
              onClick={(event) => {
                event.preventDefault()
                onNavigate('home')
              }}
            >
              <LogoMark size={28} inverted />
              <span className="footer__brand-name">MiriStudy</span>
            </a>
            <p className="footer__tagline">{t(TEXT.tagline)}</p>
          </div>

          <div className="footer__columns">
            {COLUMNS.map((column) => (
              <nav key={column.heading.en} aria-label={t(column.heading)}>
                <h3 className="footer__col-heading">{t(column.heading)}</h3>
                <ul className="footer__links">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <a href={link.href} className="footer__link">
                        {t(link.label)}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="footer__bottom">
          <p>{t(TEXT.noJobs)}</p>
          <p className="footer__copyright">
            &copy; {new Date().getFullYear()} MiriStudy. {t(TEXT.rights)}
          </p>
        </div>
      </div>
    </footer>
  )
}
