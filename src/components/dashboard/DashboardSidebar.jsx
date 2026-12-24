import { L, LANGUAGES, useLang } from '../../lib/lang'
import Icon from '../Icons'
import Logo from '../Logo'
import { BookOpenIcon, CalendarIcon, DashboardIcon, HomeReturnIcon, NotesIcon, SettingsIcon } from './DashboardIcons'
import './DashboardSidebar.css'

const SIDEBAR_ITEMS = [
  { id: 'dashboard', label: L('ဒက်ရှ်ဘုတ်', 'Dashboard', '대시보드'), icon: DashboardIcon },
  { id: 'courses', label: L('ကျွန်ုပ်၏ သင်တန်းများ', 'My Courses', '내 강좌'), icon: BookOpenIcon },
  { id: 'schedule', label: L('အချိန်ဇယား', 'Schedule', '일정'), icon: CalendarIcon },
  { id: 'notes', label: L('မှတ်စုများ', 'Notes', '노트'), icon: NotesIcon },
  { id: 'settings', label: L('ဆက်တင်များ', 'Settings', '설정'), icon: SettingsIcon },
]

const TEXT = {
  home: L('ပင်မစာမျက်နှာသို့', 'Back to Home', '홈으로'),
  open: L('မီနူး ဖွင့်ရန်', 'Open dashboard menu', '대시보드 메뉴 열기'),
  close: L('မီနူး ပိတ်ရန်', 'Close dashboard menu', '대시보드 메뉴 닫기'),
  nav: L('ဒက်ရှ်ဘုတ် မီနူး', 'Student dashboard navigation', '대시보드 메뉴'),
  demo: L('နမူနာ', 'Demo Workspace', '예시 화면'),
  language: L('ဘာသာစကား', 'Language', '언어'),
}

export default function DashboardSidebar({ activeTab, onSelectTab, onBackToHome, mobileOpen, onToggleMobile, studentName }) {
  const { lang, setLang, t } = useLang()
  const handleSelect = (tabId) => {
    onSelectTab(tabId)
    onToggleMobile(false)
  }

  return (
    <>
      <header className="dash-mobile-bar">
        <button type="button" className="dash-mobile-bar__brand" onClick={onBackToHome} aria-label={t(TEXT.home)}>
          <Logo />
        </button>
        <button
          type="button"
          className="dash-mobile-bar__toggle"
          onClick={() => onToggleMobile(!mobileOpen)}
          aria-expanded={mobileOpen}
          aria-label={t(mobileOpen ? TEXT.close : TEXT.open)}
        >
          <Icon name={mobileOpen ? 'close' : 'menu'} />
        </button>
      </header>

      {mobileOpen && <div className="dash-sidebar__backdrop" onClick={() => onToggleMobile(false)} aria-hidden="true" />}

      <aside className={`dash-sidebar ${mobileOpen ? 'dash-sidebar--open' : ''}`} aria-label={t(TEXT.nav)}>
        <div className="dash-sidebar__top">
          <div className="dash-sidebar__brand">
            <Logo />
          </div>

          <div className="dash-sidebar__profile">
            <div className="dash-sidebar__avatar" aria-hidden="true">
              {studentName.charAt(0)}
            </div>
            <div className="dash-sidebar__profile-info">
              <span className="dash-sidebar__profile-name">{studentName}</span>
              <span className="dash-sidebar__profile-role">{t(TEXT.demo)}</span>
            </div>
          </div>

          <nav className="dash-sidebar__nav" aria-label={t(TEXT.nav)}>
            <ul className="dash-sidebar__list">
              {SIDEBAR_ITEMS.map(({ id, label, icon: ItemIcon }) => (
                <li key={id}>
                  <button
                    type="button"
                    className={`dash-sidebar__link ${activeTab === id ? 'dash-sidebar__link--active' : ''}`}
                    onClick={() => handleSelect(id)}
                    aria-current={activeTab === id ? 'page' : undefined}
                  >
                    <ItemIcon size={19} />
                    <span>{t(label)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="dash-sidebar__bottom">
          <label className="lang dash-sidebar__lang">
            <span className="sr-only">{t(TEXT.language)}</span>
            <select value={lang} onChange={(event) => setLang(event.target.value)}>
              {LANGUAGES.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <button type="button" className="dash-sidebar__back-btn" onClick={onBackToHome}>
            <HomeReturnIcon size={18} />
            <span>{t(TEXT.home)}</span>
          </button>
        </div>
      </aside>
    </>
  )
}
