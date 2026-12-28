import { useEffect, useRef, useState } from 'react'
import { ACCOUNTS, homeOf, useSession, wasSignedIn } from '../lib/account'
import { L, LANGUAGES, useLang } from '../lib/lang'
import { useRoute } from '../lib/route'
import { CloseIcon, MenuIcon } from './Icons'
import Logo from './Logo'
import UserMenu from './UserMenu'
import './Navbar.css'

// `page` and `section` are for onNavigate. A link without them is a plain address.
const LINKS = [
  { href: '#/', page: 'home', label: L('ပင်မ', 'Home', '홈') },
  { href: '#/courses', page: 'courses', label: L('သင်တန်းများ', 'Courses', '강좌') },
  { href: '#/dashboard', page: 'dashboard', label: L('ဒက်ရှ်ဘုတ်', 'Dashboard', '대시보드') },
  { href: '#categories', page: 'home', section: 'categories', label: L('ဘာသာရပ်များ', 'Categories', '과목') },
  { href: '#why-choose', page: 'home', section: 'why-choose', label: L('ဘာကြောင့် MiriStudy လဲ', 'Why MiriStudy', '소개') },
]

const TEXT = {
  home: L('MiriStudy ပင်မစာမျက်နှာ', 'MiriStudy home', 'MiriStudy 홈'),
  nav: L('အဓိက မီနူး', 'Main menu', '주 메뉴'),
  open: L('မီနူး ဖွင့်ရန်', 'Open menu', '메뉴 열기'),
  close: L('မီနူး ပိတ်ရန်', 'Close menu', '메뉴 닫기'),
  language: L('ဘာသာစကား', 'Language', '언어'),
  signIn: L('အကောင့်ဝင်ရန်', 'Sign in', '로그인'),
  register: L('အကောင့်ဖွင့်ရန်', 'Register', '회원가입'),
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

  const bar = useRef(null)
  const toggle = useRef(null)

  const closeMenus = () => setMobileMenuOpen(false)

  // Going back or opening another page closes the menu, and so do Escape and a tap beside it.
  useEffect(() => {
    if (!mobileMenuOpen) return
    const close = () => setMobileMenuOpen(false)
    const onKey = (event) => {
      if (event.key !== 'Escape') return
      close()
      toggle.current.focus()
    }
    const onPress = (event) => {
      if (!bar.current.contains(event.target)) close()
    }
    window.addEventListener('hashchange', close)
    document.addEventListener('pointerdown', onPress)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('hashchange', close)
      document.removeEventListener('pointerdown', onPress)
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
  // A signed-in person has their name there (UserMenu). A visitor signs in, or registers where that is possible.
  const member = ACCOUNTS && user
  const waiting = ACCOUNTS && !ready && wasSignedIn()
  const canRegister = ACCOUNTS && (registering || closed || !ready)
  const renderActions = (quiet) =>
    !member &&
    !waiting && (
      <>
        <a
          href="#/login"
          className={`btn ${canRegister ? quiet : 'btn-blue'}`}
          aria-current={route.name === 'login' ? 'page' : undefined}
          onClick={closeMenus}
        >
          {t(TEXT.signIn)}
        </a>
        {canRegister && (
          <a href="#/register" className="btn btn-primary" onClick={closeMenus}>
            {t(TEXT.register)}
          </a>
        )}
      </>
    )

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
    <header ref={bar} className="navbar">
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

        <div className="navbar__end">
          <div className="navbar__actions">
            <LanguageSelect />
            {renderActions('btn-ghost')}
          </div>
          {member && <UserMenu user={user} onOpen={closeMenus} />}
          {waiting && <span className="user-menu--waiting" />}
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
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="navbar__mobile-drawer">
          <div className="container navbar__mobile-content">
            <ul className="navbar__mobile-links">
              {links.map((link) => renderLink(link, 'navbar__mobile-link'))}
            </ul>
            <LanguageSelect />
            <div className="navbar__mobile-actions">{renderActions('btn-secondary')}</div>
          </div>
        </div>
      )}
    </header>
  )
}
