import { useState } from 'react'
import DemoStudent from '../account/DemoStudent'
import { ErrorNote } from '../account/Form'
import PaymentMethods from '../components/PaymentMethods'
import TeacherPhoto from '../components/TeacherPhoto'
import { SHARED, priceOf, timeLeft, waitingError, waitingTitle } from '../data/catalogue'
import { call, useAction, useApi, useSession } from '../lib/account'
import { L, fill, useLang } from '../lib/lang'
import { PAYMENT_METHODS } from '../lib/payment'
import Icon from '../study/Icons'
import './catalogue.css'

const TEXT = {
  title: L('ဝယ်ယူမယ့် သင်တန်းကို စစ်ပါ', 'Review your order', '주문 확인'),
  done: L('သင်တန်း ဖွင့်ပေးပြီးပါပြီ', 'Your course is open', '강좌가 열렸습니다'),
  doneBody: L('သင်ခန်းစာ၊ ဉာဏ်စမ်းနဲ့ စာအုပ်တွေကို အခုပဲ သုံးလို့ရပါပြီ။', 'Your lessons, quizzes and materials are ready.', '강의와 퀴즈, 자료를 지금 바로 이용할 수 있습니다.'),
  teacher: L('ဆရာ', 'Teacher', '선생님'),
  size: L('ပါဝင်တာ', 'Length', '구성'),
  period: L('ကြည့်လို့ရတဲ့ကာလ', 'Access', '수강 기간'),
  fromToday: L('ဒီနေ့ကစပြီး {count} ရက်', '{count} {count|day|days} from today', '오늘부터 {count}일'),
  total: L('စုစုပေါင်း', 'Total', '결제 금액'),
  pay: L('ငွေပေးချေရန်', 'Pay', '결제하기'),
  wait: L('ခဏစောင့်ပါ…', 'Please wait…', '잠시만 기다리세요…'),
  test: L(
    'ဒါက စမ်းသပ်ငွေပေးချေမှုပါ။ ငွေ တကယ် မကုန်ပါဘူး။ သင်တန်းကတော့ တကယ် ပွင့်ပါမယ်။',
    'This is a test payment. You won’t be charged, and the course opens just as it would after a real payment.',
    '테스트 결제입니다. 실제로 결제되지 않으며, 강좌는 정상적으로 열립니다.',
  ),
  samplePrice: L('ဈေးနှုန်းတွေက နမူနာပါ။', 'The price is only an example.', '가격은 예시입니다.'),
  account: L('ဝယ်ဖို့ အကောင့်ဝင်ပါ။ အကောင့်မရှိသေးရင် အသစ်ဖွင့်ပါ။', 'Sign in to buy this course. If you don’t have an account yet, create one first.', '구매하려면 로그인하세요. 계정이 없다면 먼저 회원가입을 해 주세요.'),
  signIn: L('အကောင့်ဝင်ရန်', 'Sign in', '로그인'),
  register: L('အကောင့်ဖွင့်ရန်', 'Create account', '회원가입'),
  students: L('ကျောင်းသားအကောင့်နဲ့ပဲ ဝယ်လို့ရပါတယ်။', 'Only student accounts can buy courses.', '학생 계정으로만 구매할 수 있습니다.'),
  start: L('သင်ခန်းစာ ကြည့်ရန်', 'Watch the lessons', '강의 듣기'),
  mine: L('ကိုယ့်သင်တန်းများ', 'My courses', '내 강좌'),
}

/** The order and the payment. After it the receipt shows (src/account/Receipt.jsx). */
export default function BuyPage({ slug }) {
  const { t } = useLang()
  const page = useApi(`/courses/${slug}`)
  return (
    <div className="study">
      <div className="wrap page buy-page">
        <a className="text-link" href={`#/courses/${slug}`}>
          <Icon name="back" size={18} />
          {page.data ? t(page.data.course.title) : t(SHARED.courses)}
        </a>
        {page.data ? (
          <Order {...page.data} reload={page.reload} />
        ) : (
          <>
            <h1>{t(waitingTitle(page.error))}</h1>
            <ErrorNote error={waitingError(page.error)} />
          </>
        )}
      </div>
    </div>
  )
}

function Order({ course, teacher, lessons, owned, endsAt, next, reload }) {
  const { t, n } = useLang()
  if (owned) {
    const first = next ?? lessons.find((lesson) => lesson.ready)?.id
    return (
      <div className="buy-page__done" role="status">
        <span aria-hidden="true">
          <Icon name="check" size={34} />
        </span>
        <h1>{t(TEXT.done)}</h1>
        <p>
          <strong>{t(course.title)}</strong> · {timeLeft(endsAt, { t, n })}
        </p>
        <p>{t(TEXT.doneBody)}</p>
        <div className="actions">
          {first && (
            <a className="button" href={`#/lesson/${first}`}>
              <Icon name="play" size={18} />
              {t(TEXT.start)}
            </a>
          )}
          <a className="button button--quiet" href={`#/learn/course/${course.slug}`}>
            {t(TEXT.mine)}
          </a>
        </div>
      </div>
    )
  }
  const facts = [
    [TEXT.teacher, t(course.teacher.name)],
    [TEXT.size, fill(t(SHARED.lessons), { count: n(course.lessons) })],
    [TEXT.period, course.days ? fill(t(TEXT.fromToday), { count: n(course.days) }) : t(SHARED.noEnd)],
  ]
  return (
    <>
      <h1>{t(TEXT.title)}</h1>
      <section className="buy-page__order">
        <div className="buy-page__course">
          {teacher && <TeacherPhoto teacher={teacher} />}
          <h2>{t(course.title)}</h2>
        </div>
        <dl>
          {facts.map(([label, value]) => (
            <div key={label.en}>
              <dt>{t(label)}</dt>
              <dd>{value}</dd>
            </div>
          ))}
          <div className="buy-page__total">
            <dt>{t(TEXT.total)}</dt>
            <dd>{priceOf(course.price, { t, n })}</dd>
          </div>
        </dl>
      </section>
      <Pay course={course} reload={reload} />
    </>
  )
}

/** The way to pay and the button, or what is needed first. */
function Pay({ course: { slug, sample }, reload }) {
  const { t } = useLang()
  const { ready, user, payments, closed } = useSession()
  const [method, setMethod] = useState(PAYMENT_METHODS[0].id)
  const { busy, error, run } = useAction(async () => {
    try {
      const { id } = await call(`/courses/${slug}/buy`, { method })
      // Going back from the receipt leads to the course, not to a finished payment.
      window.location.replace(`#/learn/purchases/${id}`)
    } catch (problem) {
      // Bought a moment ago in another window: the page shows it as open.
      if (problem.code !== 'already_yours') throw problem
      reload()
    }
  })
  if (!ready) return null
  if (payments === 'off') return <ErrorNote error={{ code: 'payment_closed' }} />
  if (!user && closed) return <DemoStudent />
  if (!user) {
    const next = `?next=${encodeURIComponent(`#/courses/${slug}/buy`)}`
    return (
      <>
        <p>{t(TEXT.account)}</p>
        <div className="actions">
          <a className="button" href={`#/login${next}`}>
            {t(TEXT.signIn)}
          </a>
          <a className="button button--quiet" href={`#/register${next}`}>
            {t(TEXT.register)}
          </a>
        </div>
      </>
    )
  }
  if (user.role !== 'student') return <p className="empty">{t(TEXT.students)}</p>
  return (
    <>
      <PaymentMethods value={method} onChange={setMethod} disabled={busy} />
      <p className="buy-page__test">
        {t(TEXT.test)} {sample && t(TEXT.samplePrice)}
      </p>
      <ErrorNote error={error} />
      <button type="button" className="button buy-page__pay" disabled={busy} onClick={() => run()}>
        {t(busy ? TEXT.wait : TEXT.pay)}
      </button>
    </>
  )
}
