import { useEffect, useRef } from 'react'
import { DEMO_STUDENT } from '../../data/dashboardData'
import { L, useLang } from '../../lib/lang'
import {
  BookOpenIcon,
  CalendarIcon,
  CheckCircleIcon,
  DashboardIcon,
  NotesIcon,
  QuizIcon,
  SettingsIcon,
} from './DashboardIcons'
import './DashboardSidebar.css'

const ITEMS = [
  { id: 'overview', href: '#/dashboard', icon: DashboardIcon, label: L('ဒက်ရှ်ဘုတ်', 'Dashboard', '대시보드') },
  { id: 'courses', href: '#/dashboard/courses', icon: BookOpenIcon, label: L('ကိုယ့်သင်တန်းများ', 'My courses', '내 강좌') },
  { id: 'purchases', href: '#/dashboard/purchases', icon: CheckCircleIcon, label: L('ဝယ်ယူမှု မှတ်တမ်း', 'Purchase history', '결제 내역') },
  { id: 'quizzes', href: '#/quizzes', icon: QuizIcon, label: L('ဉာဏ်စမ်းနှင့် စာမေးပွဲများ', 'Quizzes and exams', '퀴즈와 시험') },
  { id: 'schedule', href: '#/dashboard/schedule', icon: CalendarIcon, label: L('အချိန်ဇယား', 'Schedule', '일정') },
  { id: 'notes', href: '#/dashboard/notes', icon: NotesIcon, label: L('မှတ်စုများ', 'Notes', '노트') },
  { id: 'settings', href: '#/dashboard/settings', icon: SettingsIcon, label: L('ဆက်တင်များ', 'Settings', '설정') },
]

const TEXT = {
  nav: L('ဒက်ရှ်ဘုတ် မီနူး', 'Dashboard menu', '대시보드 메뉴'),
  demo: L('နမူနာ ကျောင်းသား', 'Demo student', '예시 학생'),
}

export default function DashboardSidebar({ active }) {
  const { lang, t } = useLang()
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
          {DEMO_STUDENT.firstName.charAt(0)}
        </span>
        <p>
          <strong>{DEMO_STUDENT.firstName}</strong>
          <span>{t(TEXT.demo)}</span>
        </p>
      </div>
      <nav aria-label={t(TEXT.nav)}>
        <ul ref={list} className="dash-sidebar__list">
          {ITEMS.map(({ id, href, icon: ItemIcon, label }) => (
            <li key={id}>
              <a
                href={href}
                className={`dash-sidebar__link ${active === id ? 'dash-sidebar__link--active' : ''}`}
                aria-current={active === id ? 'page' : undefined}
              >
                <ItemIcon size={19} />
                <span>{t(label)}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  )
}
