import RefundTable from '../components/RefundTable'
import { FAQS } from '../data/info'
import { L, useLang } from '../lib/lang'

const TEXT = {
  title: L('အကူအညီ', 'Help', '도움말'),
  refund: L('ငွေပြန်အမ်းခြင်း', 'Refunds', '환불'),
  contact: L('ဆက်သွယ်ရန်', 'Contact', '문의'),
  contactBody: L(
    'Telegram နှင့် Viber ဖြင့် ဆက်သွယ်နိုင်ရန် ပြင်ဆင်နေပါသည်။',
    'We are preparing support on Telegram and Viber.',
    'Telegram과 Viber 상담을 준비하고 있습니다.',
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
