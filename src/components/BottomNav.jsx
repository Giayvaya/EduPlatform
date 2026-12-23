import { L, useLang } from '../lib/lang'
import Icon from './Icons'

const ITEMS = [
  { pages: ['home'], href: '#/', icon: 'home', label: L('ပင်မ', 'Home', '홈') },
  { pages: ['courses', 'course'], href: '#/courses', icon: 'book', label: L('သင်တန်းများ', 'Courses', '강좌') },
  { pages: ['free', 'level-test'], href: '#/free', icon: 'play', label: L('အခမဲ့', 'Free', '무료') },
  { pages: ['help'], href: '#/help', icon: 'help', label: L('အကူအညီ', 'Help', '도움말') },
]
const NAV = L('အမြန်မီနူး', 'Quick menu', '빠른 메뉴')

export default function BottomNav({ route }) {
  const { t } = useLang()
  return (
    <nav className="bottom-nav" aria-label={t(NAV)}>
      {ITEMS.map((item) => (
        <a
          key={item.href}
          href={item.href}
          aria-current={item.pages.includes(route.page) ? 'page' : undefined}
        >
          <Icon name={item.icon} />
          {t(item.label)}
        </a>
      ))}
    </nav>
  )
}
