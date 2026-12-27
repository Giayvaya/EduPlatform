import { useEffect, useRef, useState } from 'react'
import { ACCOUNTS, homeOf, useSession } from '../lib/account'
import { L, LANGUAGES, useLang } from '../lib/lang'
import { useRoute } from '../lib/route'
import { CloseIcon, MenuIcon } from './Icons'
import Logo from './Logo'
import './Navbar.css'

// `page` and `section` are for onNavigate. A link without them is a plain address.
const LINKS = [
  { href: '#/', page: 'home', label: L('ပင်မ', 'Home', '홈') },
  { href: '#/courses', page: 'courses', label: L('သင်တန်းများ', 'Courses', '강좌') },
  { href: '#/dashboard', page: 'dashboard', label: L('ဒက်ရှ်ဘုတ်', 'Dashboard', '대시보드') },
  { href: '#categories', page: 'home', section: 'categories', label: L('ဘာသာရပ်များ', 'Categories', '분야') },
  { href: '#why-choose', page: 'home', section: 'why-choose', label: L('ဘာကြောင့် MiriStudy လဲ', 'Why MiriStudy', '소개') },
]

const TEXT = {
  home: L('MiriStudy ပင်မစာမျက်နှာ', 'MiriStudy Home', 'MiriStudy 홈'),
  nav: L('အဓိက မီနူး', 'Primary navigation', '주 메뉴'),
  open: L('မီနူး ဖွင့်ရန်', 'Open navigation menu', '메뉴 열기'),
  close: L('မီနူး ပိတ်ရန်', 'Close navigation menu', '메뉴 닫기'),
  language: L('ဘာသာစကား', 'Language', '언어'),
  signIn: L('အကောင့်ဝင်ရန်', 'Sign In', '로그인'),
  register: L('အကောင့်ဖွင့်ရန်', 'Register', '회원가입'),
  account: L('အကောင့်', 'Account', '계정'),
  browse: L('သင်တန်းများ ကြည့်ရန်', 'Browse Courses', '강좌 보기'),
}

function LanguageSelect() {
  const { lang, setLang, t } = useLang()
  return (
    <select
      className="navbar__lang"
      aria-label={t(TEXT.language)}
      value={lang}
      onChange={(event) => setLang(event.target.value)}
    >
      {LANGUAGES.map((item) => (
        <option key={item.code} value={item.code}>
          {item.label}
        </option>
      ))}
    </select>
  )
}

export default function Navbar({ route, onNavigate }) {
  const { t } = useLang()
  const { ready, user, registering, closed } = useSession()
  const { hash } = useRoute()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const toggle = useRef(null)

  const closeMenus = () => setMobileMenuOpen(false)

  // Going back or opening another page closes the menu, and so does Escape.
  useEffect(() => {
    if (!mobileMenuOpen) return
    const close = () => setMobileMenuOpen(false)
    const onKey = (event) => {
      if (event.key !== 'Escape') return
      close()
      toggle.current.focus()
    }
    window.addEventListener('hashchange', close)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('hashchange', close)
      window.removeEventListener('keydown', onKey)
    }
  }, [mobileMenuOpen])

  const follow = (event, link) => {
    closeMenus()
    if (!link.page) return
    event.preventDefault()
    onNavigate(link.page, link.section)
  }

  // The same five links for everyone. Signed-in people go to their own page instead of the demo dashboard.
  const links = user
    ? LINKS.map((link) => (link.page === 'dashboard' ? { href: homeOf(user.role), label: link.label } : link))
    : LINKS
  const isCurrent = (link) =>
    link.page ? link.page === route.page && !link.section : hash.startsWith(link.href)
  // Visitors who can register see that button. Everyone else sees the courses.
  const main = ACCOUNTS && !user && (registering || closed || !ready) ? { href: '#/register', label: TEXT.register } : { ...LINKS[1], label: TEXT.browse }
  const signIn = t(ACCOUNTS && user ? TEXT.account : TEXT.signIn)

  const renderLink = (link, className) => (
    <li key={link.href}>
      <a
        href={link.href}
        className={`${className} ${isCurrent(link) ? `${className}--active` : ''}`}
        aria-current={isCurrent(link) ? 'page' : undefined}
        onClick={(event) => follow(event, link)}
      >
        {t(link.label)}
      </a>
    </li>
  )

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <a
          href="#/"
          className="navbar__brand"
          aria-label={t(TEXT.home)}
          onClick={(event) => follow(event, LINKS[0])}
        >
          <Logo height={32} />
        </a>

        <nav className="navbar__nav" aria-label={t(TEXT.nav)}>
          <ul className="navbar__links">
            {links.map((link) => renderLink(link, 'navbar__link'))}
          </ul>
        </nav>

        <div className="navbar__actions">
          <LanguageSelect />
          <a href="#/login" className="btn btn-ghost" onClick={closeMenus}>
            {signIn}
          </a>
          <a
            href={main.href}
            className={`btn btn-primary ${main.page ? 'navbar__browse' : ''}`}
            onClick={(event) => follow(event, main)}
          >
            {t(main.label)}
          </a>
        </div>

        <button
          ref={toggle}
          type="button"
          className="navbar__menu-toggle"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-label={t(mobileMenuOpen ? TEXT.close : TEXT.open)}
        >
          {mobileMenuOpen ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="navbar__mobile-drawer">
          <div className="container navbar__mobile-content">
            <ul className="navbar__mobile-links">
              {links.map((link) => renderLink(link, 'navbar__mobile-link'))}
            </ul>
            <LanguageSelect />
            <div className="navbar__mobile-actions">
              <a href="#/login" className="btn btn-secondary" onClick={closeMenus}>
                {signIn}
              </a>
              <a
                href={main.href}
                className="btn btn-primary"
                onClick={(event) => follow(event, main)}
              >
                {t(main.label)}
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
