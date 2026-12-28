import { Suspense, lazy, useEffect } from 'react'
import { ACCOUNTS } from '../lib/account'
import { L, useLang } from '../lib/lang'
import { useRoute } from '../lib/route'
import ExamGuidePage from '../pages/ExamGuidePage'
import HelpPage from '../pages/HelpPage'
import LevelTestPage from '../pages/LevelTestPage'
import './study.css'

const ACCOUNT_PAGES = ['login', 'register', 'forgot', 'join', 'apply', 'learn', 'sample-student', 'lesson', 'test', 'studio', 'staff', 'work']

const TEXT = {
  title: L('အကောင့် မဖွင့်သေးပါ', 'Accounts aren’t open yet', '아직 계정 서비스를 열지 않았습니다'),
  body: L(
    'အဆင့်စစ်ဆေးမှုကိုတော့ အကောင့်မလိုဘဲ အခုပဲ စမ်းကြည့်လို့ရပါတယ်။',
    'You can take the level test now, without an account.',
    '레벨 테스트는 가입하지 않아도 지금 바로 할 수 있습니다.',
  ),
  failed: L('ဒီစာမျက်နှာကို ဖွင့်လို့မရပါဘူး', 'This page couldn’t be opened', '페이지를 열 수 없습니다'),
  failedBody: L('အင်တာနက်ကို စစ်ပြီး စာမျက်နှာကို ပြန်ဖွင့်ကြည့်ပါ။', 'Check your internet connection and reload the page.', '인터넷 연결을 확인하고 새로고침하세요.'),
  reload: L('ပြန်ဖွင့်ရန်', 'Reload', '새로고침'),
  level: L('အဆင့်စစ်ဆေးမှု', 'Level test', '레벨 테스트'),
}

/** Shown when the account screens could not be fetched: no connection, or the site was updated meanwhile. */
function LoadFailedPage() {
  const { t } = useLang()
  return (
    <div className="wrap page narrow">
      <h1>{t(TEXT.failed)}</h1>
      <p className="lead">{t(TEXT.failedBody)}</p>
      <button type="button" className="button" onClick={() => window.location.reload()}>
        {t(TEXT.reload)}
      </button>
    </div>
  )
}

const AccountPages = lazy(() => import('../account').catch(() => ({ default: LoadFailedPage })))

/** Shown in place of the account screens while they are switched off. */
function NotOpenPage() {
  const { t } = useLang()
  return (
    <div className="wrap page narrow">
      <h1>{t(TEXT.title)}</h1>
      <p className="lead">{t(TEXT.body)}</p>
      <a className="button" href="#/level-test">
        {t(TEXT.level)}
      </a>
    </div>
  )
}

const PAGES = {
  'level-test': LevelTestPage,
  exams: ExamGuidePage,
  help: HelpPage,
  ...Object.fromEntries(ACCOUNT_PAGES.map((name) => [name, ACCOUNTS ? AccountPages : NotOpenPage])),
}

// eslint-disable-next-line react-refresh/only-export-components
export const isStudyPage = (name) => Object.hasOwn(PAGES, name)

export default function StudyPages() {
  const route = useRoute()
  const Page = PAGES[route.page]
  const below = route.rest.join('/')

  useEffect(() => {
    // The exam guide scrolls to the chosen exam by itself.
    if (route.page === 'exams' && route.id) return
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [route.page, route.id, below])

  // The address changes a moment before the page around this one does.
  if (!Page) return null
  return (
    <div className="study">
      <Suspense fallback={<div className="wrap page" />}>
        {/* The dashboard keeps its data while the person moves between its parts. */}
        <Page key={route.page === 'learn' ? 'learn' : `${route.page}/${route.id ?? ''}`} route={route} />
      </Suspense>
    </div>
  )
}
