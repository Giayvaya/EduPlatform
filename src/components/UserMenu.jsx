import { useEffect, useRef, useState } from 'react'
import { homeOf, signOut, useAction, useSession } from '../lib/account'
import { errorText } from '../lib/errors'
import { L, fill, useLang } from '../lib/lang'
import { useRoute } from '../lib/route'
import { NAMED, ROLES } from '../account/words'
import { BookOpenIcon, ReceiptIcon } from './dashboard/DashboardIcons'
import { ChevronDownIcon, SignOutIcon, UserIcon } from './Icons'
import './UserMenu.css'

const TEXT = {
  menu: L('အကောင့် မီနူး', 'account menu', '계정 메뉴'),
  courses: L('ကိုယ့်သင်တန်းများ', 'My courses', '내 강좌'),
  purchases: L('ဝယ်ယူမှု မှတ်တမ်း', 'Purchases', '구매 내역'),
  work: L('ကိုယ့်စာမျက်နှာ', 'My page', '내 페이지'),
  account: L('ကိုယ့်အကောင့်', 'My account', '내 계정'),
  signOut: L('အကောင့်ထွက်ရန်', 'Sign out', '로그아웃'),
  wait: L('ခဏစောင့်ပါ…', 'Please wait…', '잠시만 기다리세요…'),
  trial: L('ယာယီအကောင့်မို့ အကောင့်ထွက်ရင် မှတ်တမ်းတွေ ပျက်သွားပါမယ်။', 'Temporary account: your activity is deleted when you sign out.', '임시 계정이라 로그아웃하면 기록이 삭제됩니다.'),
}

const itemsOf = (role) => [
  ...(role === 'student'
    ? [
        { href: '#/learn', icon: BookOpenIcon, label: TEXT.courses },
        { href: '#/learn/purchases', icon: ReceiptIcon, label: TEXT.purchases },
      ]
    : [{ href: homeOf(role), icon: BookOpenIcon, label: TEXT.work }]),
  { href: '#/login', icon: UserIcon, label: TEXT.account },
]

/** The signed-in person's name at the top right. Pressing it opens their own pages and the way out. `onOpen` closes the other menu. */
export default function UserMenu({ user, onOpen }) {
  const { t } = useLang()
  const { closed } = useSession()
  const { hash } = useRoute()
  const [open, setOpen] = useState(false)
  const box = useRef(null)
  const button = useRef(null)
  const leaving = useAction(async () => {
    await signOut()
    window.location.hash = '#/'
  })

  // Another page, Escape, or a press anywhere else closes it.
  useEffect(() => {
    if (!open) return
    const close = () => setOpen(false)
    const onPress = (event) => !box.current?.contains(event.target) && close()
    const onKey = (event) => {
      if (event.key !== 'Escape') return
      close()
      button.current.focus()
    }
    window.addEventListener('hashchange', close)
    document.addEventListener('pointerdown', onPress)
    document.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('hashchange', close)
      document.removeEventListener('pointerdown', onPress)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const name = fill(t(NAMED), { name: user.name })
  const letter = [...user.name][0]
  return (
    <div
      className="user-menu"
      ref={box}
      onBlur={(event) => {
        // Moving on with the Tab key closes it too.
        if (event.relatedTarget && !box.current.contains(event.relatedTarget)) setOpen(false)
      }}
    >
      <button
        ref={button}
        type="button"
        className="user-menu__button"
        aria-label={`${name} - ${t(TEXT.menu)}`}
        aria-expanded={open}
        aria-controls="user-menu"
        onClick={() => {
          if (!open) onOpen()
          setOpen(!open)
        }}
      >
        <span className="user-menu__letter" aria-hidden="true">
          {letter}
        </span>
        <span className="user-menu__name">{name}</span>
        <ChevronDownIcon />
      </button>
      {open && (
        <div className="user-menu__panel" id="user-menu">
          <div className="user-menu__person">
            <span className="user-menu__letter" aria-hidden="true">
              {letter}
            </span>
            <p>
              <strong>{name}</strong>
              {t(ROLES[user.role])}
            </p>
          </div>
          <ul>
            {itemsOf(user.role).map(({ href, icon: ItemIcon, label }) => (
              <li key={href}>
                <a href={href} aria-current={hash.split('?')[0] === href ? 'page' : undefined} onClick={() => setOpen(false)}>
                  <ItemIcon size={20} />
                  {t(label)}
                </a>
              </li>
            ))}
          </ul>
          <div className="user-menu__leave">
            <button type="button" disabled={leaving.busy} onClick={() => leaving.run()}>
              <SignOutIcon />
              {t(leaving.busy ? TEXT.wait : TEXT.signOut)}
            </button>
            {leaving.error ? <p role="alert">{t(errorText(leaving.error))}</p> : closed && <p>{t(TEXT.trial)}</p>}
          </div>
        </div>
      )}
    </div>
  )
}
