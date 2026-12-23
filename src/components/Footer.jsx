import { L, useLang } from '../lib/lang'

const TEXT = {
  noJobs: L(
    'ကျွန်ုပ်တို့သည် အလုပ်၊ ဗီဇာ၊ ပြည်ပထွက်ခွာရေး ဝန်ဆောင်မှု မပေးပါ။ စရန်ငွေနှင့် နိုင်ငံကူးလက်မှတ် မတောင်းပါ။',
    'We do not arrange jobs, visas or travel. We never ask for deposits or passports.',
    '취업, 비자, 출국을 알선하지 않습니다. 예치금이나 여권을 요구하지 않습니다.',
  ),
  pending: L('ပြင်ဆင်ဆဲ', 'In preparation', '준비 중'),
}

// Fill these in only with real, registered details.
const DETAILS = [
  L('ကုမ္ပဏီအမည်', 'Company name', '회사명'),
  L('မှတ်ပုံတင်အမှတ်', 'Registration number', '등록번호'),
  L('လိပ်စာ', 'Address', '주소'),
  L('ဆက်သွယ်ရန်', 'Contact', '연락처'),
]

export default function Footer() {
  const { t } = useLang()
  return (
    <footer className="footer">
      <div className="wrap footer__grid">
        <div>
          <p className="brand">EduPlatform</p>
          <p className="footer__promise">{t(TEXT.noJobs)}</p>
        </div>
        <dl className="footer__details">
          {DETAILS.map((label) => (
            <div key={label.en}>
              <dt>{t(label)}</dt>
              <dd>{t(TEXT.pending)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </footer>
  )
}
