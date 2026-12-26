import { useEffect, useRef } from 'react'
import { DEMO_STUDENT } from '../../data/dashboardData'
import { L, useLang } from '../../lib/lang'
import {
  BookOpenIcon,
  CalendarIcon,
  DashboardIcon,
  NotesIcon,
  QuizIcon,
  SettingsIcon,
} from './DashboardIcons'
import './DashboardSidebar.css'

const ITEMS = [
  { id: 'overview', href: '#/dashboard', icon: DashboardIcon, label: L('ဒက်ရှ်ဘုတ်', 'Dashboard', '대시보드') },
  { id: 'courses', href: '#/dashboard/courses', icon: BookOpenIcon, label: L('ကိုယ့်သင်တန်းများ', 'My courses', '내 강좌') },
  { id: 'quizzes', href: '#/quizzes', icon: QuizIcon, label: L('ဉာဏ်စမ်းနှင့် စာမေးပွဲများ', 'Quizzes and exams', '퀴즈와 시험') },
  { id: 'schedule', href: '#/dashboard/schedule', icon: CalendarIcon, label: L('အချိန်ဇယား', 'Schedule', '일정') },
  { id: 'notes', href: '#/dashboard/notes', icon: NotesIcon, label: L('မှတ်စုများ', 'Notes', '노트') },
  { id: 'settings', href: '#/dashboard/settings', icon: SettingsIcon, label: L('ဆက်တင်များ', 'Settings', '설정') },
]

const TEXT = {
  nav: L('ဒက်ရှ်ဘုတ် မီနူး', 'Dashboard menu', '대시보드 메뉴'),
  fresh: L('အသစ်', 'new', '새 소식'),
  demo: L('နမူနာ ကျောင်းသား', 'Demo student', '예시 학생'),
}

/** The menu of the demo dashboard, or of a signed-in student with their own name and items. `fresh` counts what is new in an item. */
export default function DashboardSidebar({ active, name = DEMO_STUDENT.firstName, role = TEXT.demo, items = ITEMS }) {
  const { lang, t, n } = useLang()
  const list = useRef(null)

  // On a phone the row can be wider than the screen. Keep the open item in view.
  useEffect(() => {
    const row = list.current
    const item = row.querySelector('[aria-current]')
    if (item) row.scrollLeft = item.offsetLeft - row.offsetLeft - 16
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
      <nav aria-label={t(TEXT.nav)}>
        <ul ref={list} className="dash-sidebar__list">
          {items.map(({ id, href, icon: ItemIcon, label, fresh = 0 }) => (
            <li key={id}>
              <a
                href={href}
                className={`dash-sidebar__link ${active === id ? 'dash-sidebar__link--active' : ''}`}
                aria-current={active === id ? 'page' : undefined}
              >
                <ItemIcon size={19} />
                <span>{t(label)}</span>
                {fresh > 0 && (
                  <b className="dash-sidebar__fresh">
                    {n(fresh)} <span className="sr-only">{t(TEXT.fresh)}</span>
                  </b>
                )}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  )
}
