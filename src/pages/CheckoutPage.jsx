import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRightIcon, InfoIcon } from '../components/Icons'
import { ChevronLeftIcon } from '../components/classroom/ClassroomIcons'
import PaymentMethodSelector from '../components/payment/PaymentMethodSelector'
import { countLessons, findExam, findLevel } from '../data/courses'
import { useSession } from '../lib/account'
import { L, useLang } from '../lib/lang'
import {
  PAYMENT_METHODS,
  checkCoursePurchaseEligibility,
  completeDemoPurchase,
  findPaymentMethod,
  formatMmk,
} from '../lib/payment'
import './CheckoutPage.css'

const TEXT = {
  demoBannerTitle: L(
    'စမ်းသပ်မုဒ် (DEMO MODE) — တကယ့်ငွေပေးချေမှု မရှိပါ',
    'DEMO MODE — No real payments will be processed',
    '예시 모드 (DEMO MODE) — 실제 결제가 진행되지 않습니다',
  ),
  demoBannerBody: L(
    'ဒီစာမျက်နှာဟာ တစ်ကြိမ်တည်း သင်တန်းဝယ်ယူမှု ပုံစံကို စမ်းသပ်ပြသထားတာပါ။ ပြထားတဲ့ ဈေးနှုန်းဟာ စမ်းသပ်ဈေးနှုန်းသာ ဖြစ်ပြီး တကယ့်သင်တန်းဈေးနှုန်း မဟုတ်ပါ။',
    'This page demonstrates a simulated one-time course checkout flow. Prices shown are demo test figures only and do not represent official course pricing.',
    '이 화면은 일회성 강좌 결제 흐름을 보여 주는 시안입니다. 표시된 금액은 테스트용 예시 가격이며 실제 강좌 가격이 아닙니다.',
  ),
  backToCourse: L('သင်တန်းစာမျက်နှာသို့ ပြန်ရန်', 'Back to Course', '강좌로 돌아가기'),
  backToPlans: L('သင်တန်းအစီအစဉ်များသို့', 'Browse Course Plans', '개설 예정 강좌 보기'),
  pageEyebrow: L('တစ်ကြိမ်တည်း ဝယ်ယူမှု (စမ်းသပ်)', 'One-Time Demo Checkout', '일회성 예시 결제'),
  pageTitle: L('သင်တန်း ငွေပေးချေမှု', 'Course Checkout', '강좌 결제'),
  selectedCourse: L('ရွေးချယ်ထားသော သင်တန်း', 'Selected Course', '선택한 강좌'),
  lessons: L('သင်ခန်းစာ', 'planned lessons', '강 예정'),
  demoPriceTag: L('စမ်းသပ်ဈေးနှုန်း (Demo)', 'Demo Test Price', '테스트 예시 가격'),
  orderSummary: L('အော်ဒါ အကျဉ်းချုပ်', 'Order Summary', '주문 요약'),
  courseLabel: L('သင်တန်း', 'Course', '강좌'),
  accessType: L('ဝယ်ယူမှု အမျိုးအစား', 'Purchase Type', '결제 유형'),
  oneTimeAccess: L('တစ်ကြိမ်တည်း ဝယ်ယူမှု (Demo)', 'One-time purchase (Demo)', '일회성 결제 (예시)'),
  methodLabel: L('ငွေပေးချေမှု နည်းလမ်း', 'Payment Method', '결제 수단'),
  demoPriceLabel: L('စမ်းသပ်ဈေးနှုန်း', 'Demo Price', '예시 가격'),
  totalLabel: L('စုစုပေါင်း ကျသင့်ငွေ', 'Total Amount', '총 결제 금액'),
  confirmBtn: L('စမ်းသပ်ငွေပေးချေမှု အတည်ပြုရန်', 'Confirm Demo Payment', '예시 결제 확정'),
  processingBtn: L('စမ်းသပ်ငွေပေးချေမှု လုပ်ဆောင်နေပါတယ်...', 'Processing demo payment...', '예시 결제 처리 중...'),
  noRealData: L(
    'တကယ့်ကတ်နံပါတ်၊ CVV၊ PIN သို့မဟုတ် OTP များကို မတောင်းပါ။',
    'No real card numbers, CVVs, PINs, or OTPs are collected.',
    '실제 카드 번호, CVV, PIN, OTP는 입력받지 않습니다.',
  ),
  notFoundTag: L('သင်တန်း ရှာမတွေ့ပါ', 'Course Not Found', '강좌를 찾을 수 없음'),
  notFoundTitle: L(
    'ဒီသင်တန်းကို ရှာမတွေ့ပါဘူး',
    'We could not find this course',
    '해당 강좌를 찾을 수 없습니다',
  ),
  notFoundBody: L(
    'သင်တန်းလင့်ခ် မှားယွင်းနေနိုင်ပါတယ်။ သင်တန်းအစီအစဉ် စာမျက်နှာကနေ ပြန်လည်ရွေးချယ်ပါ။',
    'The checkout link may be outdated or invalid. Please return to the course plans and select a course.',
    '결제 링크가 잘못되었거나 만료되었습니다. 개설 예정 강좌 목록에서 다시 선택해 주세요.',
  ),
  unavailableTag: L('ဝယ်ယူ၍ မရသေးပါ', 'Purchasing Unavailable', '결제 불가'),
  unavailableTitle: L(
    'ဒီသင်တန်းအတွက် ဈေးနှုန်း မကြေညာရသေးပါ',
    'Purchasing is unavailable until pricing is announced',
    '가격이 공개되기 전까지 결제할 수 없습니다',
  ),
  unavailableBody: L(
    'ဒီသင်တန်းအတွက် စမ်းသပ်ဈေးနှုန်း မသတ်မှတ်ရသေးပါဘူး။ သင်တန်းအသေးစိတ်နဲ့ သင်ခန်းစာအစီအစဉ်တွေကိုတော့ ဆက်လက်ကြည့်ရှုနိုင်ပါတယ်။',
    'No demo price is configured for this course yet. Purchasing remains unavailable until pricing is announced, while course details and free preview information remain open.',
    '이 강좌에는 아직 테스트용 예시 가격이 설정되어 있지 않습니다. 가격이 안내될 때까지 결제는 불가하며, 강좌 상세와 무료 미리보기 안내는 계속 볼 수 있습니다.',
  ),
  ownedTag: L('ဝယ်ယူပြီးသား (Demo)', 'Already Purchased (Demo)', '이미 구매함 (예시)'),
  ownedTitle: L(
    'ဒီသင်တန်းကို ဝယ်ယူပြီးသား ဖြစ်ပါတယ်',
    'You already own this demo course',
    '이미 구매한 예시 강좌입니다',
  ),
  ownedBody: L(
    'တူညီတဲ့ သင်တန်းကို ထပ်မံဝယ်ယူစရာ မလိုပါဘူး။ အွန်လိုင်းစာသင်ခန်းထဲဝင်ပြီး သင်ခန်းစာတွေကို ဆက်လက်လေ့လာနိုင်ပါတယ်။',
    'Duplicate purchases are prevented automatically. You can open the course in the classroom or view your demo payment receipt below.',
    '중복 결제는 자동으로 방지됩니다. 바로 강의실에서 학습하거나 예시 영수증을 확인할 수 있습니다.',
  ),
  openClassroom: L('စာသင်ခန်းထဲ ဝင်မယ်', 'View Purchased Course', '구매한 강좌 보기'),
  viewReceipt: L('ပြေစာ ကြည့်ရန်', 'View Receipt', '영수증 보기'),
  failed: L(
    'မှတ်တမ်းကို ဒီဘရောက်ဇာမှာ သိမ်းလို့ မရပါဘူး။ သီးသန့်ကြည့်ရှုမုဒ်ကို ပိတ်ပြီး ထပ်စမ်းကြည့်ပါ။',
    'The demo purchase could not be saved in this browser. Turn off private browsing and try again.',
    '이 브라우저에 예시 구매를 저장하지 못했습니다. 시크릿 모드를 끄고 다시 해 보세요.',
  ),
  myCourses: L('ကိုယ့်သင်တန်းများသို့', 'My Courses', '내 강좌'),
}

const receiptOf = (purchase) => `#/checkout/receipt/${encodeURIComponent(purchase.transactionId)}`

export default function CheckoutPage({ courseSlug }) {
  const { t, n, lang } = useLang()
  const session = useSession()
  const [selectedMethodId, setSelectedMethodId] = useState(
    PAYMENT_METHODS[0].id,
  )
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState(null)
  const processingRef = useRef(false)
  const timerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current)
    }
  }, [])

  const eligibility = useMemo(
    () => checkCoursePurchaseEligibility(courseSlug),
    [courseSlug],
  )

  const selectedMethod = findPaymentMethod(selectedMethodId)

  const handleSelectMethod = (methodId) => {
    if (isProcessing) return
    setSelectedMethodId(methodId)
    setError(null)
  }

  const handleConfirmDemoPayment = () => {
    // Prevent duplicate transactions if clicked repeatedly
    if (processingRef.current || isProcessing) return
    processingRef.current = true
    setIsProcessing(true)
    setError(null)

    timerRef.current = window.setTimeout(() => {
      const result = completeDemoPurchase({
        courseSlug,
        paymentMethodId: selectedMethodId,
        sessionUser: session.user,
      })

      if (!result.ok) {
        processingRef.current = false
        setIsProcessing(false)
        // Bought in another tab, or this browser keeps nothing.
        setError(result.reason === 'already_purchased' ? TEXT.ownedTitle : TEXT.failed)
        return
      }

      // Going back from the receipt leads to the course, not to a finished payment.
      window.location.replace(receiptOf(result.transaction))
    }, 750)
  }

  // Case 1: Invalid / missing course slug
  if (eligibility.reason === 'not_found') {
    return (
      <div className="checkout-page">
        <div className="checkout-page__inner">
          <div className="checkout-state-card">
            <span className="checkout-state-card__tag">
              {t(TEXT.notFoundTag)}
            </span>
            <h1>{t(TEXT.notFoundTitle)}</h1>
            <p>{t(TEXT.notFoundBody)}</p>
            <div className="checkout-state-card__actions">
              <a className="btn btn-primary" href="#/plans">
                {t(TEXT.backToPlans)}
              </a>
              <a className="btn btn-secondary" href="#/">
                MiriStudy
              </a>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const { course, demoPrice, existingPurchase } = eligibility
  const examInfo = findExam(course.exam)
  const levelInfo = findLevel(course.level)

  // Case 2: Valid course without a configured demo price
  if (eligibility.reason === 'price_not_announced') {
    return (
      <div className="checkout-page">
        <div className="checkout-page__inner">
          <div className="checkout-demo-banner" role="note">
            <InfoIcon size={18} />
            <div>
              <strong>{t(TEXT.demoBannerTitle)}</strong>
              <p>{t(TEXT.demoBannerBody)}</p>
            </div>
          </div>

          <div className="checkout-state-card">
            <span className="checkout-state-card__tag">
              {t(TEXT.unavailableTag)}
            </span>
            <p className="checkout-state-card__course-name">
              {course.code} • {t(course.title)}
            </p>
            <h1>{t(TEXT.unavailableTitle)}</h1>
            <p>{t(TEXT.unavailableBody)}</p>
            <div className="checkout-state-card__actions">
              <a className="btn btn-primary" href={`#/course/${course.slug}`}>
                {t(TEXT.backToCourse)}
              </a>
              <a className="btn btn-secondary" href="#/plans">
                {t(TEXT.backToPlans)}
              </a>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Case 3: Course already purchased (prevent duplicate purchase)
  if (eligibility.reason === 'already_purchased' && existingPurchase) {
    return (
      <div className="checkout-page">
        <div className="checkout-page__inner">
          <div className="checkout-demo-banner" role="note">
            <InfoIcon size={18} />
            <div>
              <strong>{t(TEXT.demoBannerTitle)}</strong>
              <p>{t(TEXT.demoBannerBody)}</p>
            </div>
          </div>

          <div className="checkout-state-card">
            <span className="checkout-state-card__tag checkout-state-card__tag--sage">
              {t(TEXT.ownedTag)}
            </span>
            <p className="checkout-state-card__course-name">
              {course.code} • {t(course.title)}
            </p>
            <h1>{t(TEXT.ownedTitle)}</h1>
            <p>{t(TEXT.ownedBody)}</p>
            <div className="checkout-state-card__actions">
              <a className="btn btn-primary" href={`#/classroom/${course.slug}`}>
                {t(TEXT.openClassroom)}
              </a>
              <a className="btn btn-secondary" href={receiptOf(existingPurchase)}>
                {t(TEXT.viewReceipt)}
              </a>
              <a className="btn btn-ghost" href="#/dashboard/courses">
                {t(TEXT.myCourses)}
              </a>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const formattedPrice = formatMmk(demoPrice.amountMmk, lang)
  const lessonCount = countLessons(course)

  return (
    <div className="checkout-page">
      <div className="checkout-page__inner">
        <a className="checkout-back-link" href={`#/course/${course.slug}`}>
          <ChevronLeftIcon size={16} />
          <span>{t(TEXT.backToCourse)}</span>
        </a>

        {/* Prominent DEMO MODE Notice */}
        <div className="checkout-demo-banner" role="note">
          <InfoIcon size={19} />
          <div>
            <strong>{t(TEXT.demoBannerTitle)}</strong>
            <p>{t(TEXT.demoBannerBody)}</p>
          </div>
        </div>

        <header className="checkout-header">
          <span className="checkout-header__eyebrow">
            {t(TEXT.pageEyebrow)}
          </span>
          <h1 className="checkout-header__title">{t(TEXT.pageTitle)}</h1>
        </header>

        <div className="checkout-grid">
          <div className="checkout-main-col">
            <section
              className="checkout-course-card"
              aria-labelledby="checkout-course-heading"
            >
              <div className="checkout-course-card__top">
                <span className="checkout-course-card__label">
                  {t(TEXT.selectedCourse)}
                </span>
                <span className="checkout-course-card__demo-pill">
                  {t(TEXT.demoPriceTag)}
                </span>
              </div>

              <div className="checkout-course-card__badges">
                <span className="checkout-pill">
                  {course.code}
                </span>
                {examInfo && t(examInfo.name) !== course.code && (
                  <span className="checkout-pill">
                    {t(examInfo.name)}
                  </span>
                )}
                {levelInfo && (
                  <span className="checkout-pill">
                    {t(levelInfo.name)}
                  </span>
                )}
              </div>

              <h2
                id="checkout-course-heading"
                className="checkout-course-card__title"
              >
                {t(course.title)}
              </h2>
              <p className="checkout-course-card__summary">
                {t(course.summary)}
              </p>

              <div className="checkout-course-card__footer">
                <span className="checkout-course-card__lessons">
                  {n(lessonCount)} {t(TEXT.lessons)}
                </span>
                <strong className="checkout-course-card__price">
                  {formattedPrice}
                </strong>
              </div>
            </section>

            <PaymentMethodSelector
              selectedMethodId={selectedMethodId}
              onSelectMethod={handleSelectMethod}
            />
          </div>

          <aside
            className="checkout-summary-card"
            aria-label={t(TEXT.orderSummary)}
          >
            <h2 className="checkout-summary-card__title">
              {t(TEXT.orderSummary)}
            </h2>

            <dl className="checkout-summary-list">
              <div className="checkout-summary-row">
                <dt>{t(TEXT.courseLabel)}</dt>
                <dd>{t(course.title)}</dd>
              </div>
              <div className="checkout-summary-row">
                <dt>{t(TEXT.accessType)}</dt>
                <dd>{t(TEXT.oneTimeAccess)}</dd>
              </div>
              <div className="checkout-summary-row">
                <dt>{t(TEXT.methodLabel)}</dt>
                <dd>{selectedMethod ? selectedMethod.name : '—'}</dd>
              </div>
              <div className="checkout-summary-row">
                <dt>{t(TEXT.demoPriceLabel)}</dt>
                <dd>{formattedPrice}</dd>
              </div>
            </dl>

            <div className="checkout-summary-total">
              <span>{t(TEXT.totalLabel)}</span>
              <strong>{formattedPrice}</strong>
            </div>

            {error && (
              <p className="checkout-error" role="alert">
                {t(error)}
              </p>
            )}

            <button
              type="button"
              className="btn btn-primary checkout-continue-btn"
              onClick={handleConfirmDemoPayment}
              disabled={isProcessing}
              aria-busy={isProcessing}
            >
              {isProcessing ? (
                <>
                  <span className="checkout-spinner" aria-hidden="true" />
                  <span>{t(TEXT.processingBtn)}</span>
                </>
              ) : (
                <>
                  <span>{t(TEXT.confirmBtn)}</span>
                  <ArrowRightIcon size={16} />
                </>
              )}
            </button>

            <p className="checkout-summary-note">{t(TEXT.noRealData)}</p>
          </aside>
        </div>
      </div>
    </div>
  )
}
