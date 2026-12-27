import { SHARED, priceOf } from '../data/catalogue'
import { L, fill, useLang } from '../lib/lang'
import { findPaymentMethod } from '../lib/payment'
import Icon from '../study/Icons'
import '../pages/catalogue.css'

const TEXT = {
  done: L('ဝယ်ယူမှု ပြီးပါပြီ', 'Your purchase is complete', '구매가 완료되었습니다'),
  doneBody: L('သင်ခန်းစာ၊ ဉာဏ်စမ်းနဲ့ စာအုပ်ကို အခုပဲ သုံးလို့ရပါပြီ။', 'You can use the lessons, quizzes and textbook now.', '강의와 퀴즈, 교재를 지금 바로 쓸 수 있습니다.'),
  number: L('ပြေစာနံပါတ်', 'Receipt number', '영수증 번호'),
  course: L('သင်တန်း', 'Course', '강좌'),
  method: L('ငွေပေးချေတဲ့နည်း', 'Paid with', '결제 수단'),
  period: L('ကြည့်လို့ရတဲ့ကာလ', 'Access', '수강 기간'),
  amount: L('ပေးချေတဲ့ ငွေပမာဏ', 'Amount', '결제 금액'),
  date: L('ရက်စွဲ', 'Date', '결제 일시'),
  status: L('အခြေအနေ', 'Status', '상태'),
  paid: L('ပေးချေပြီး', 'Paid', '결제 완료'),
  test: L('စမ်းသပ်ငွေပေးချေမှု (ငွေ တကယ် မကုန်ပါ)', 'Test payment (no money was taken)', '시험 결제 (실제로 돈이 나가지 않았습니다)'),
  open: L('သင်တန်း ဖွင့်ရန်', 'Open the course', '강좌 열기'),
  mine: L('ကိုယ့်သင်တန်းများ', 'My courses', '내 강좌'),
  missing: L('ဒီပြေစာကို ရှာမတွေ့ပါဘူး။', 'We could not find this receipt.', '이 영수증을 찾을 수 없습니다.'),
}

/** One purchase of the student: #/learn/purchases/<number>. It is also what shows after paying. `open`: the course can be used now. */
export default function Receipt({ purchase, open }) {
  const { t, n, date } = useLang()
  if (!purchase) return <p className="empty">{t(TEXT.missing)}</p>
  const rows = [
    [TEXT.number, purchase.id.slice(0, 8).toUpperCase()],
    [TEXT.course, t(purchase.title)],
    [TEXT.period, purchase.days ? fill(t(SHARED.days), { count: n(purchase.days) }) : t(SHARED.noEnd)],
    purchase.paidWith && [TEXT.method, findPaymentMethod(purchase.paidWith).name],
    purchase.amount > 0 && [TEXT.amount, priceOf(purchase.amount, { t, n })],
    [TEXT.date, date(purchase.at)],
    [TEXT.status, t(purchase.method === 'test' ? TEXT.test : TEXT.paid)],
  ].filter(Boolean)
  return (
    <div className="receipt">
      <div className="buy-page__done">
        <span aria-hidden="true">
          <Icon name="check" size={34} />
        </span>
        <h2>{t(TEXT.done)}</h2>
        {open && <p>{t(TEXT.doneBody)}</p>}
        <div className="actions">
          <a className="button" href={`#/learn/course/${purchase.slug}`}>
            {t(TEXT.open)}
          </a>
          <a className="button button--quiet" href="#/learn">
            {t(TEXT.mine)}
          </a>
        </div>
      </div>
      <dl className="buy-page__order">
        {rows.map(([label, value]) => (
          <div key={label.en}>
            <dt>{t(label)}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
