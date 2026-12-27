import { L, useLang } from '../../lib/lang'
import { PAYMENT_METHODS } from '../../lib/payment'
import './PaymentMethodSelector.css'

const TEXT = {
  heading: L('ငွေပေးချေမှု နည်းလမ်း ရွေးချယ်ပါ', 'Select Payment Method', '결제 수단 선택'),
  subtitle: L(
    'စမ်းသပ်ငွေပေးချေမှုအတွက် နည်းလမ်းတစ်ခုကို ရွေးပါ။ တကယ့်ကတ်နံပါတ်၊ CVV၊ PIN သို့မဟုတ် OTP မတောင်းပါဘူး။',
    'Choose a demo payment option below. No real card numbers, CVVs, PINs, or OTPs are collected.',
    '테스트용 결제 수단을 선택하세요. 실제 카드 번호, CVV, PIN, OTP는 입력받지 않습니다.',
  ),
  selected: L('ရွေးထားပါတယ်', 'Selected', '선택됨'),
  disclaimer: L(
    'ပြထားတဲ့ Visa၊ Mastercard၊ MPU နဲ့ KBZPay တို့ဟာ စမ်းသပ်ပုံစံသာ ဖြစ်ပြီး တရားဝင် ငွေပေးချေမှု ချိတ်ဆက်မှု မဟုတ်ပါ။',
    'Visa, Mastercard, MPU, and KBZPay are displayed as demo options only and do not imply official integration or partnership.',
    'Visa, Mastercard, MPU, KBZPay는 시안용 옵션이며 공식 제휴나 결제 연동이 아닙니다.',
  ),
}

export default function PaymentMethodSelector({
  selectedMethodId,
  onSelectMethod,
}) {
  const { t } = useLang()

  // The arrow keys move between the methods, as in every group of radio buttons.
  const handleKey = (event) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key]
    if (!step) return
    event.preventDefault()
    const items = [...event.currentTarget.children]
    const index = (items.indexOf(event.target.closest('[role="radio"]')) + step + items.length) % items.length
    items[index].focus()
    onSelectMethod(PAYMENT_METHODS[index].id)
  }

  return (
    <section
      className="payment-methods"
      aria-labelledby="payment-method-heading"
    >
      <div className="payment-methods__header">
        <h2 id="payment-method-heading" className="payment-methods__title">
          {t(TEXT.heading)}
        </h2>
        <p className="payment-methods__subtitle">{t(TEXT.subtitle)}</p>
      </div>

      <div
        className="payment-methods__list"
        role="radiogroup"
        aria-labelledby="payment-method-heading"
        onKeyDown={handleKey}
      >
        {PAYMENT_METHODS.map((method) => {
          const isSelected = selectedMethodId === method.id

          return (
            <button
              key={method.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              tabIndex={isSelected ? 0 : -1}
              className={`payment-option ${
                isSelected ? 'payment-option--selected' : ''
              }`}
              onClick={() => onSelectMethod(method.id)}
            >
              <span
                className={`payment-option__radio ${
                  isSelected ? 'payment-option__radio--checked' : ''
                }`}
                aria-hidden="true"
              />

              <span className="payment-option__badge" aria-hidden="true">
                {method.badge}
              </span>

              <span className="payment-option__body">
                <span className="payment-option__top">
                  <strong className="payment-option__name">
                    {method.name}
                  </strong>
                  {isSelected && (
                    <span className="payment-option__selected-tag">
                      {t(TEXT.selected)}
                    </span>
                  )}
                </span>
                <span className="payment-option__desc">
                  {t(method.description)}
                </span>
              </span>
            </button>
          )
        })}
      </div>

      <p className="payment-methods__disclaimer">{t(TEXT.disclaimer)}</p>
    </section>
  )
}
