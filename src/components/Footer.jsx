import { L, useLang } from '../lib/lang'
import Logo from './Logo'
import './Footer.css'

const TEXT = {
  tagline: L(
    'ကိုရီးယားစာ၊ IELTS၊ GED နဲ့ IGCSE ကို အွန်လိုင်းကနေ အဆင့်လိုက် လေ့လာနိုင်ပါတယ်။',
    'Learn Korean, IELTS, GED and IGCSE online, step by step.',
    '한국어, IELTS, GED, IGCSE를 단계별로 배우는 온라인 학습 사이트입니다.',
  ),
  noJobs: L(
    'အလုပ်၊ ဗီဇာ၊ ပြည်ပခရီးစဉ် ဝန်ဆောင်မှုတွေ မပေးပါဘူး။ စရန်ငွေနဲ့ နိုင်ငံကူးလက်မှတ်လည်း ဘယ်တော့မှ မတောင်းပါဘူး။',
    'We don’t arrange jobs, visas or travel, and we never ask for deposits or passports.',
    '취업, 비자, 출국을 알선하지 않으며 보증금이나 여권을 요구하지 않습니다.',
  ),
  rights: L('မူပိုင်ခွင့်အားလုံး ရယူထားပါတယ်။', 'All rights reserved.', '모든 권리 보유.'),
}

const COLUMNS = [
  {
    heading: L('သင်တန်းများ', 'Courses', '강좌'),
    links: [
      { href: '#/courses', label: L('သင်တန်းစာရင်း', 'Course catalog', '강좌 목록') },
      { href: '#/level-test', label: L('အဆင့်စစ်ဆေးမှု', 'Level test', '레벨 테스트') },
    ],
  },
  {
    heading: L('MiriStudy အကြောင်း', 'About', '안내'),
    links: [
      { href: '#/exams', label: L('စာမေးပွဲလမ်းညွှန်', 'Exam guide', '시험 안내') },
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
              <Logo height={32} inverted />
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
