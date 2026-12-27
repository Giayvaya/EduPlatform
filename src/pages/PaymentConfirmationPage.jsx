import { ArrowRightIcon, InfoIcon } from '../components/Icons'
import { CheckCircleIcon } from '../components/dashboard/DashboardIcons'
import { findCourse } from '../data/courses'
import { L, useLang } from '../lib/lang'
import { formatMmk, getPurchaseByTransactionId } from '../lib/payment'
import './PaymentConfirmationPage.css'

const TEXT = {
  demoBannerTitle: L(
    'စမ်းသပ်မုဒ် (DEMO MODE) — စမ်းသပ်ပြေစာသာ ဖြစ်ပါသည်',
    'DEMO MODE — Simulated Payment Receipt Only',
    '예시 모드 (DEMO MODE) — 테스트 영수증입니다',
  ),
  demoBannerBody: L(
    'တကယ့်ငွေပေးချေမှု မရှိပါ။ ဒီမှတ်တမ်းကို သင့်ဘရောက်ဇာ (localStorage) ထဲမှာပဲ သိမ်းဆည်းထားပါတယ်။',
    'No real money was charged. This demo receipt is stored locally in your browser so you can test course access and purchase history.',
    '실제 결제는 이루어지지 않았습니다. 강좌 이용과 결제 내역을 테스트하기 위해 이 브라우저(localStorage)에만 저장되었습니다.',
  ),
  successBadge: L('ငွေပေးချေမှု အောင်မြင်ပါသည် (Demo)', 'Demo Payment Successful', '예시 결제 완료'),
  successTitle: L(
    'သင်တန်း ဝယ်ယူမှု အောင်မြင်ပြီးပါပြီ',
    'Your demo course purchase is complete',
    '예시 강좌 구매가 완료되었습니다',
  ),
  successSubtitle: L(
    'သင့်သင်တန်းကို “ကိုယ့်သင်တန်းများ” ထဲမှာ အလိုအလျောက် ထည့်သွင်းပြီးပါပြီ။ အခုပဲ သင်ခန်းစာတွေ စတင်လေ့လာနိုင်ပါတယ်။',
    'This course has been added automatically to My Courses. You can open the classroom and start learning right away.',
    '이 강좌가 내 강좌 목록에 자동으로 추가되었습니다. 지금 바로 강의실에서 학습을 시작할 수 있습니다.',
  ),
  receiptHeading: L('ငွေပေးချေမှု ပြေစာ အသေးစိတ်', 'Receipt Details', '영수증 상세 정보'),
  txnId: L('ငွေလွှဲအမှတ် (Transaction ID)', 'Transaction ID', '거래 번호'),
  courseName: L('ဝယ်ယူထားသော သင်တန်း', 'Purchased Course', '구매한 강좌'),
  paymentMethod: L('ငွေပေးချေမှု နည်းလမ်း', 'Payment Method', '결제 수단'),
  amountPaid: L('ပေးချေထားသော ပမာဏ (Demo)', 'Course Price (Demo)', '강좌 금액 (예시)'),
  dateLabel: L('ငွေပေးချေသည့် ရက်စွဲ', 'Transaction Date', '결제 일시'),
  statusLabel: L('ငွေပေးချေမှု အခြေအနေ', 'Payment Status', '결제 상태'),
  statusSuccessful: L('အောင်မြင်သည် (Successful)', 'Successful', '완료 (Successful)'),
  viewCourseBtn: L('ဝယ်ယူထားသော သင်တန်း ကြည့်ရန်', 'View Purchased Course', '구매한 강좌 보기'),
  myCoursesBtn: L('ကိုယ့်သင်တန်းများသို့ ပြန်ရန်', 'Return to My Courses', '내 강좌로 돌아가기'),
  historyLink: L('ဝယ်ယူမှု မှတ်တမ်း ကြည့်ရန်', 'View Purchase History', '결제 내역 보기'),
  missingTag: L('ပြေစာ ရှာမတွေ့ပါ', 'Receipt Not Found', '영수증을 찾을 수 없음'),
  missingTitle: L(
    'ဒီငွေလွှဲမှတ်တမ်းကို ရှာမတွေ့ပါဘူး',
    'We could not find this demo receipt',
    '해당 예시 영수증을 찾을 수 없습니다',
  ),
  missingBody: L(
    'ငွေလွှဲအမှတ် မှားယွင်းနေနိုင်ပါတယ် သို့မဟုတ် ဒီဘရောက်ဇာရဲ့ မှတ်တမ်းကို ဖျက်ထားပြီး ဖြစ်နိုင်ပါတယ်။',
    'The transaction ID may be invalid or this browser’s local demo records may have been cleared.',
    '거래 번호가 올바르지 않거나 이 브라우저의 예시 기록이 초기화되었을 수 있습니다.',
  ),
}

export default function PaymentConfirmationPage({
  transactionId,
  onOpenClassroom,
}) {
  const { t, lang, date } = useLang()
  const record = getPurchaseByTransactionId(transactionId)

  if (!record || record.paymentStatus !== 'successful') {
    return (
      <div className="receipt-page">
        <div className="receipt-page__inner">
          <div className="receipt-missing-card">
            <span className="receipt-missing-card__tag">
              {t(TEXT.missingTag)}
            </span>
            <h1>{t(TEXT.missingTitle)}</h1>
            <p>{t(TEXT.missingBody)}</p>
            <div className="receipt-actions">
              <a className="btn btn-primary" href="#/dashboard/courses">
                {t(TEXT.myCoursesBtn)}
              </a>
              <a className="btn btn-secondary" href="#/dashboard/purchases">
                {t(TEXT.historyLink)}
              </a>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const course = findCourse(record.courseId)
  const displayCourseTitle = course ? t(course.title) : record.courseName

  return (
    <div className="receipt-page">
      <div className="receipt-page__inner">
        {/* Prominent DEMO MODE Banner */}
        <div className="receipt-demo-banner" role="note">
          <InfoIcon size={18} />
          <div>
            <strong>{t(TEXT.demoBannerTitle)}</strong>
            <p>{t(TEXT.demoBannerBody)}</p>
          </div>
        </div>

        <article className="receipt-card">
          <header className="receipt-card__hero">
            <span className="receipt-card__icon" aria-hidden="true">
              <CheckCircleIcon size={28} />
            </span>
            <span className="receipt-card__badge">{t(TEXT.successBadge)}</span>
            <h1 className="receipt-card__title">{t(TEXT.successTitle)}</h1>
            <p className="receipt-card__subtitle">{t(TEXT.successSubtitle)}</p>
          </header>

          <div className="receipt-card__body">
            <h2 className="receipt-card__section-title">
              {t(TEXT.receiptHeading)}
            </h2>

            <dl className="receipt-details">
              <div className="receipt-details__row">
                <dt>{t(TEXT.txnId)}</dt>
                <dd>
                  <code>{record.transactionId}</code>
                </dd>
              </div>
              <div className="receipt-details__row">
                <dt>{t(TEXT.courseName)}</dt>
                <dd>{displayCourseTitle}</dd>
              </div>
              <div className="receipt-details__row">
                <dt>{t(TEXT.paymentMethod)}</dt>
                <dd>{record.paymentMethodName}</dd>
              </div>
              <div className="receipt-details__row">
                <dt>{t(TEXT.amountPaid)}</dt>
                <dd className="receipt-details__amount">
                  {formatMmk(record.demoPrice, lang)}
                </dd>
              </div>
              <div className="receipt-details__row">
                <dt>{t(TEXT.dateLabel)}</dt>
                <dd>{date(record.purchaseDate)}</dd>
              </div>
              <div className="receipt-details__row">
                <dt>{t(TEXT.statusLabel)}</dt>
                <dd>
                  <span className="receipt-status-pill">
                    {t(TEXT.statusSuccessful)}
                  </span>
                </dd>
              </div>
            </dl>

            <div className="receipt-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onOpenClassroom(record.courseId)}
              >
                <span>{t(TEXT.viewCourseBtn)}</span>
                <ArrowRightIcon size={16} />
              </button>

              <a className="btn btn-secondary" href="#/dashboard/courses">
                {t(TEXT.myCoursesBtn)}
              </a>

              <a className="btn btn-ghost" href="#/dashboard/purchases">
                {t(TEXT.historyLink)}
              </a>
            </div>
          </div>
        </article>
      </div>
    </div>
  )
}
