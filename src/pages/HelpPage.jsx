import RefundTable from '../study/RefundTable'
import { FAQS } from '../data/info'
import { L, useLang } from '../lib/lang'

const TEXT = {
  title: L('အကူအညီ', 'Help', '도움말'),
  refund: L('ငွေပြန်အမ်းခြင်း', 'Refunds', '환불'),
  contact: L('ဆက်သွယ်ရန်', 'Contact', '문의'),
  contactBody: L(
    'Telegram နဲ့ Viber ကနေ ဆက်သွယ်လို့ရအောင် ပြင်ဆင်နေပါတယ်။',
    'Support on Telegram and Viber is coming soon.',
    'Telegram과 Viber 상담 창구를 준비하고 있습니다.',
  ),
}

export default function HelpPage() {
  const { t } = useLang()
  return (
    <div className="wrap page narrow">
      <h1>{t(TEXT.title)}</h1>
      <div className="faq">
        {FAQS.map((item) => (
          <details key={item.q.en}>
            <summary>{t(item.q)}</summary>
            <p>{t(item.a)}</p>
          </details>
        ))}
      </div>
      <h2>{t(TEXT.refund)}</h2>
      <RefundTable />
      <h2>{t(TEXT.contact)}</h2>
      <p>{t(TEXT.contactBody)}</p>
    </div>
  )
}
