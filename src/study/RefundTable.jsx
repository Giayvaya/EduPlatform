import { REFUND_RULES } from '../data/info'
import { L, useLang } from '../lib/lang'

const DRAFT = L(
  'မူကြမ်းပဲ ရှိပါသေးတယ်။ ဥပဒေအကြံပေးနဲ့ စစ်ဆေးပြီးမှ အတည်ပြုပါမယ်။',
  'This is a draft. It will be confirmed after a legal review.',
  '초안이며, 법률 검토를 거쳐 확정됩니다.',
)

export default function RefundTable() {
  const { t } = useLang()
  return (
    <>
      <dl className="rules">
        {REFUND_RULES.map((rule) => (
          <div key={rule.when.en}>
            <dt>{t(rule.when)}</dt>
            <dd>{t(rule.result)}</dd>
          </div>
        ))}
      </dl>
      <p className="small">{t(DRAFT)}</p>
    </>
  )
}
