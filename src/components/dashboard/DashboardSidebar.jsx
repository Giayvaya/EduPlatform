import { useEffect, useRef } from 'react'
import { countUnreadAnnouncements } from '../../data/announcementsData'
import { DEMO_STUDENT } from '../../data/dashboardData'
import { L, useLang } from '../../lib/lang'
import { MegaphoneIcon } from '../announcements/AnnouncementIcons'
import {
  BookOpenIcon,
  CalendarIcon,
  SettingsIcon,
} from './DashboardIcons'
import './DashboardSidebar.css'

const ITEMS = [
  { id: 'courses', href: '#/dashboard', icon: BookOpenIcon, label: L('ကိုယ့်သင်တန်းများ', 'My courses', '내 강좌') },
  { id: 'announcements', href: '#/announcements', icon: MegaphoneIcon, label: L('ကြေညာချက်များ', 'Announcements', '공지사항') },
  { id: 'schedule', href: '#/dashboard/schedule', icon: CalendarIcon, label: L('အချိန်ဇယား', 'Schedule', '일정') },
  { id: 'settings', href: '#/dashboard/settings', icon: SettingsIcon, label: L('ဆက်တင်များ', 'Settings', '설정') },
]

const TEXT = {
  nav: L('ဒက်ရှ်ဘုတ် မီနူး', 'Dashboard menu', '대시보드 메뉴'),
  fresh: L('အသစ်', 'new', '새 소식'),
  demo: L('နမူနာ ကျောင်းသား', 'Sample student', '예시 학생'),
}

/** The menu of the demo dashboard, of a signed-in student, or of one course. `fresh` counts what is new in an item. */
export default function DashboardSidebar({ active, name = DEMO_STUDENT.firstName, role = TEXT.demo, items = ITEMS, label = TEXT.nav }) {
  const { lang, t, n } = useLang()
  const list = useRef(null)
  const unreadAnnouncements = items === ITEMS ? countUnreadAnnouncements() : 0

  // On a phone the row can be wider than the screen. Keep the open item in view.
  useEffect(() => {
    const show = () => {
      const row = list.current
      const item = row?.querySelector('[aria-current]')
      if (item) row.scrollLeft = item.offsetLeft - row.offsetLeft - 16
    }
    show()
    // The names are wider once their font has arrived.
    document.fonts?.ready.then(show)
  }, [active, lang])

  return (
    <aside className="dash-sidebar">
      <div className="dash-sidebar__profile">
        <span className="dash-sidebar__avatar" aria-hidden="true">
          {[...name][0]}
        </span>
        <p>
          <strong>{name}</strong>
          <span>{t(role)}</span>
        </p>
      </div>
      <nav aria-label={t(label)}>
        <ul ref={list} className="dash-sidebar__list">
          {items.map(({ id, href, icon: ItemIcon, label: name, fresh = 0 }) => {
            const badge = id === 'announcements' && fresh === 0 ? unreadAnnouncements : fresh
            return (
              <li key={id}>
                <a
                  href={href}
                  className={`dash-sidebar__link ${active === id ? 'dash-sidebar__link--active' : ''}`}
                  aria-current={active === id ? 'page' : undefined}
                >
                  <ItemIcon size={19} />
                  <span>{t(name)}</span>
                  {badge > 0 && (
                    <b className="dash-sidebar__fresh">
                      {n(badge)} <span className="sr-only">{t(TEXT.fresh)}</span>
                    </b>
                  )}
                </a>
              </li>
            )
          })}
        </ul>
      </nav>
    </aside>
  )
}
