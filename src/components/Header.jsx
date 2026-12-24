import { useState } from 'react'
import { ACCOUNTS, homeOf, useSession } from '../lib/account'
import { L, LANGUAGES, useLang } from '../lib/lang'
import Icon from './Icons'
import Logo from './Logo'

const LINKS = [
  { href: '#/courses?exam=korean', label: L('ကိုရီးယားဘာသာ', 'Korean', '한국어') },
  { href: '#/courses?exam=ielts', label: L('IELTS', 'IELTS', 'IELTS') },
  { href: '#/courses?exam=ged', label: L('GED', 'GED', 'GED') },
  { href: '#/courses?exam=igcse', label: L('IGCSE', 'IGCSE', 'IGCSE') },
  { href: '#/teachers', label: L('ဆရာများ', 'Teachers', '선생님') },
  { href: '#/exams', label: L('စာမေးပွဲလမ်းညွှန်', 'Exam guide', '시험 안내') },
  { href: '#/help', label: L('အကူအညီ', 'Help', '도움말') },
  { href: '#/dashboard', label: L('ဒက်ရှ်ဘုတ်', 'Dashboard', '대시보드') },
  { href: '#/free', label: L('အခမဲ့သင်ခန်းစာ', 'Free lesson', '무료 강의'), className: 'menu__free' },
]

const TEXT = {
  menu: L('မီနူး', 'Menu', '메뉴'),
  close: L('ပိတ်ရန်', 'Close', '닫기'),
  nav: L('အဓိက မီနူး', 'Main menu', '주 메뉴'),
  login: L('အကောင့်ဝင်ရန်', 'Sign in', '로그인'),
  mine: L('ကျွန်ုပ်၏ စာမျက်နှာ', 'My page', '내 페이지'),
  account: L('အကောင့်', 'Account', '계정'),
  language: L('ဘာသာစကား', 'Language', '언어'),
}

export default function Header({ route }) {
  const { lang, setLang, t } = useLang()
  const [openedAt, setOpenedAt] = useState(null)
  const { user } = useSession()
  // Signed-in people have their own real page, so the demo is left out.
  const links = !ACCOUNTS
    ? LINKS
    : user
      ? [...LINKS.filter((link) => link.href !== '#/dashboard'), { href: homeOf(user.role), label: TEXT.mine }, { href: '#/login', label: TEXT.account }]
      : [...LINKS, { href: '#/login', label: TEXT.login }]
  // The menu belongs to the page it was opened on, so navigating closes it.
  const open = openedAt === route.hash

  return (
    <header className="header">
      <div className="wrap header__bar">
        <a href="#/" className="brand">
          <Logo />
        </a>
        <label className="lang">
          <span className="sr-only">{t(TEXT.language)}</span>
          <select value={lang} onChange={(event) => setLang(event.target.value)}>
            {LANGUAGES.map((item) => (
              <option key={item.code} value={item.code}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="menu-button"
          aria-expanded={open}
          aria-controls="main-menu"
          onClick={() => setOpenedAt(open ? null : route.hash)}
        >
          <Icon name={open ? 'close' : 'menu'} />
          {t(open ? TEXT.close : TEXT.menu)}
        </button>
        <nav
          id="main-menu"
          className={open ? 'menu menu--open' : 'menu'}
          aria-label={t(TEXT.nav)}
        >
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={link.className}
              aria-current={route.hash === link.href ? 'page' : undefined}
              onClick={() => setOpenedAt(null)}
            >
              {t(link.label)}
            </a>
          ))}
        </nav>
      </div>
    </header>
  )
}
