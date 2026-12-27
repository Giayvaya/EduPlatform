import { L, useLang } from '../lib/lang'
import { PAYMENT_METHODS } from '../lib/payment'

const TEXT = {
  title: L('ငွေပေးချေမယ့်နည်းကို ရွေးပါ', 'Choose how to pay', '결제 수단 선택'),
}

export default function PaymentMethods({ value, onChange, disabled }) {
  const { t } = useLang()
  return (
    <fieldset className="pay-methods" disabled={disabled}>
      <legend>{t(TEXT.title)}</legend>
      {PAYMENT_METHODS.map((method) => (
        <label key={method.id}>
          <input type="radio" name="method" value={method.id} checked={value === method.id} onChange={() => onChange(method.id)} />
          <span>
            <strong>{method.name}</strong>
            <span className="small">{t(method.description)}</span>
          </span>
        </label>
      ))}
    </fieldset>
  )
}
