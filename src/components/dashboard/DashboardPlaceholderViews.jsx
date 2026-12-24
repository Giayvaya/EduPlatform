import { DEMO_STUDY_NOTES } from '../../data/dashboardData'
import { L, useLang } from '../../lib/lang'
import Icon from '../Icons'
import './DashboardPlaceholderViews.css'

const NOTES = {
  tag: L('မှတ်စု နမူနာ', 'Study Notes Preview', '노트 미리보기'),
  title: L('ကျွန်ုပ်၏ မှတ်စုများ', 'My Study Notes', '내 공부 노트'),
  body: L(
    'သင်တန်းအနှစ်ချုပ်နှင့် အရေးကြီးသော ပုံသေနည်းများအတွက် မှတ်စုစာအုပ်။ ရေးသားခြင်းနှင့် သိမ်းဆည်းခြင်းကို နောက်မှ ထည့်မည်။',
    'A notebook for your course summaries and key formulas. Writing and saving notes will be added later.',
    '강좌 요약과 중요한 공식을 모아 두는 노트입니다. 쓰기와 저장 기능은 나중에 추가합니다.',
  ),
}

const SETTINGS = {
  tag: L('နမူနာ ဆက်တင်', 'Demo Settings', '예시 설정'),
  title: L('ဆက်တင်များ', 'Workspace Settings', '화면 설정'),
  body: L(
    'ဤနမူနာကို ဤနေရာတွင် စီမံနိုင်သည်။ အကောင့်ဆက်တင်နှင့် အသိပေးချက်များကို နောက်မှ ထည့်မည်။',
    'Manage this demo here. Real account settings and notifications will be added later.',
    '이 예시 화면을 관리합니다. 실제 계정 설정과 알림은 나중에 추가합니다.',
  ),
  profile: L('နမူနာ ကျောင်းသား', 'Active Demo Profile', '예시 학생'),
  profileBody: L('နမူနာဒေတာသာ ဖြစ်ပြီး အကောင့်နှင့် ချိတ်ဆက်မထားပါ။', 'Demo data only. No account is connected.', '예시 데이터이며 계정과 연결되어 있지 않습니다.'),
  only: L('နမူနာသာ', 'Demo Only', '예시'),
  reset: L('တိုးတက်မှုကို မူလအတိုင်း ပြန်ထားရန်', 'Reset Local Demo Progress', '예시 진도 되돌리기'),
  resetBody: L('ပြီးကြောင်း မှတ်ထားသော သင်ခန်းစာနှင့် အချိန်ဇယားကို မူလအတိုင်း ပြန်ထားမည်။', 'Restore all demo lessons and study sessions to their default state.', '완료로 표시한 강의와 일정을 처음 상태로 되돌립니다.'),
  resetButton: L('ပြန်ထားရန်', 'Reset Demo Progress', '되돌리기'),
  resetDone: L('မူလအတိုင်း ပြန်ထားပြီးပါပြီ။', 'Demo lessons and study schedule have been reset.', '처음 상태로 되돌렸습니다.'),
}

export function NotesPlaceholderView() {
  const { t } = useLang()
  return (
    <section className="dash-section" aria-labelledby="notes-view-heading">
      <div className="dash-placeholder-banner">
        <span className="dash-placeholder-banner__tag">{t(NOTES.tag)}</span>
        <h1 id="notes-view-heading" className="dash-placeholder-banner__title">
          {t(NOTES.title)}
        </h1>
        <p className="dash-placeholder-banner__subtitle">{t(NOTES.body)}</p>
      </div>

      <div className="dash-notes-grid">
        {DEMO_STUDY_NOTES.map((note) => (
          <article key={note.id} className="dash-note-card">
            <div className="dash-note-card__top">
              <span className="pastel-tag pastel-tag--lavender">{note.course}</span>
              <span className="dash-note-card__date">{t(note.updatedAt)}</span>
            </div>
            <h2 className="dash-note-card__title">{t(note.title)}</h2>
            <p className="dash-note-card__excerpt">{t(note.excerpt)}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

export function SettingsPlaceholderView({ studentName, onResetDemoData, wasReset }) {
  const { t } = useLang()
  return (
    <section className="dash-section" aria-labelledby="settings-view-heading">
      <div className="dash-placeholder-banner dash-placeholder-banner--lavender">
        <span className="dash-placeholder-banner__tag">{t(SETTINGS.tag)}</span>
        <h1 id="settings-view-heading" className="dash-placeholder-banner__title">
          {t(SETTINGS.title)}
        </h1>
        <p className="dash-placeholder-banner__subtitle">{t(SETTINGS.body)}</p>
      </div>

      <div className="dash-settings-card">
        <div className="dash-settings-row">
          <div>
            <h2>
              {t(SETTINGS.profile)}: {studentName}
            </h2>
            <p>{t(SETTINGS.profileBody)}</p>
          </div>
          <span className="pastel-tag pastel-tag--powder">{t(SETTINGS.only)}</span>
        </div>

        <div className="dash-settings-row">
          <div>
            <h2>{t(SETTINGS.reset)}</h2>
            <p>{t(SETTINGS.resetBody)}</p>
          </div>
          <button type="button" className="btn btn-primary" onClick={onResetDemoData}>
            {t(SETTINGS.resetButton)}
          </button>
        </div>

        {wasReset && (
          <div className="dash-settings-feedback" role="status">
            <Icon name="check" size={16} />
            <span>{t(SETTINGS.resetDone)}</span>
          </div>
        )}
      </div>
    </section>
  )
}
