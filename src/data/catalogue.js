import { L, fill } from '../lib/lang'
import { CATEGORY_NAMES } from './dashboardData'

/** The subject filter joins GED and IGCSE. These are the ids in the database. */
const CATEGORY_OF = { korean: 'Korean', ielts: 'IELTS', ged: 'GED/IGCSE', igcse: 'GED/IGCSE' }
export const categoryOf = (exam) => CATEGORY_OF[exam]
/** IELTS and GED/IGCSE are written the same in every language. */
export const categoryName = (exam) => CATEGORY_NAMES[categoryOf(exam)] ?? { en: categoryOf(exam) }

export const SHARED = {
  sample: L('နမူနာ', 'Sample', '예시'),
  courses: L('သင်တန်းများ', 'Courses', '강좌'),
  lessons: L('သင်ခန်းစာ {count} ခု', '{count} {count|lesson|lessons}', '강의 {count}개'),
  free: L('အခမဲ့', 'Free', '맛보기'),
  taster: L('အခမဲ့ ကြည့်ရန်', 'Free lesson', '맛보기'),
  daysLeft: L('{count} ရက် ကျန်ပါသေးတယ်', '{count} {count|day|days} left', '{count}일 남음'),
  noEnd: L('ရက်ကန့်သတ်ချက် မရှိပါ', 'No end date', '기간 제한 없음'),
  ended: L('ကြည့်လို့ရတဲ့ရက် ကုန်သွားပါပြီ', 'Your access has ended', '수강 기간이 끝났습니다'),
  days: L('{count} ရက်', '{count} {count|day|days}', '{count}일'),
  minutes: L('{count} မိနစ်', '{count} min', '{count}분'),
  soon: L('ပြင်ဆင်နေပါတယ်', 'Coming soon', '준비 중'),
  price: L('{count} ကျပ်', '{count} MMK', '{count}짯'),
  noPrice: L('ဈေးနှုန်း မသတ်မှတ်ရသေးပါ', 'Price not set yet', '가격 준비 중'),
  hidden: L(
    'ဒီစာမျက်နှာကို ဝန်ထမ်းတွေပဲ မြင်ရပါတယ်။ ဝဘ်ဆိုက်မှာ မဖော်ပြသေးပါဘူး။',
    'Only staff can see this page. It is not on the site yet.',
    '직원에게만 보이는 화면입니다. 아직 사이트에 공개하지 않았습니다.',
  ),
  missing: L('ဒီစာမျက်နှာကို ရှာမတွေ့ပါဘူး', 'We could not find this page', '페이지를 찾을 수 없습니다'),
  loading: L('ဖွင့်နေပါတယ်…', 'Loading…', '불러오는 중…'),
}

/** 45000 → "45,000" */
const groupDigits = (value) => value.toLocaleString('en-US')

/** The price as it stands on a page. An undecided price is never shown as free. */
export const priceOf = (price, { t, n }) => (price ? fill(t(SHARED.price), { count: n(groupDigits(price)) }) : t(SHARED.noPrice))

/** How long a bought course stays open. `ended` is said when the time is over. */
export function timeLeft(endsAt, { t, n }, ended = SHARED.ended) {
  if (!endsAt) return t(SHARED.noEnd)
  const days = Math.ceil((new Date(endsAt) - Date.now()) / 86400000)
  return days > 0 ? fill(t(SHARED.daysLeft), { count: n(days) }) : t(ended)
}

/** Splits a text into its lines, for lists that staff type one per line. */
export const linesOf = (text) => text.split('\n').map((line) => line.trim()).filter(Boolean)

/** What to tell below that heading. Without a database the courses are on the way; the page needs no account. */
export const waitingError = (error) => (error?.code === 'not_found' ? null : error?.code === 'not_open' ? { code: 'courses_soon' } : error)

/** The heading while a page has nothing to show: still loading, no such page, or another error (told below it). */
export const waitingTitle = (error) => (!error ? SHARED.loading : error.code === 'not_found' ? SHARED.missing : SHARED.courses)
