import { useEffect, useState } from 'react'
import { call, upload, useAction, useApi, useSession } from '../lib/account'
import { errorText } from '../lib/errors'
import { L, useLang } from '../lib/lang'
import { Action, ErrorNote, Field, Form, Loaded } from './Form'
import { LessonFields } from './MakerPages'
import MaterialEditor from './MaterialEditor'
import { KINDS, STATUS, courseTitle } from './words'

const TEXT = {
  work: L('သင်ခန်းစာ ပြုလုပ်ခြင်း', 'Lesson production', '강의 제작'),
  instructor: L('ဆရာ', 'Instructor', '강사'),
  note: L('ပြင်ရန် မှတ်ချက်', 'What to change', '수정 요청 내용'),
  video: L('ဗီဒီယို', 'Video', '영상'),
  noVideo: L('ဗီဒီယို မတင်ရသေးပါဘူး။', 'No video uploaded yet.', '아직 올린 영상이 없습니다.'),
  choose: L('MP4 ဒါမှမဟုတ် WebM ဖိုင် ရွေးပါ', 'Choose an MP4 or WebM file', 'MP4 또는 WebM 파일 선택'),
  link: L('ဆရာပို့ထားတဲ့ လင့်ခ်ကို ဖွင့်ရန်', 'Open the link from the instructor', '강사가 보낸 링크 열기'),
  transcript: L('သင်ခန်းစာ စာသား', 'Transcript', '강의 내용'),
  edit: L('သင်ခန်းစာကို ပြင်ရန်', 'Edit the lesson', '강의 수정'),
  save: L('သိမ်းရန်', 'Save', '저장'),
  resend: L('ပြန်ပို့ရန်', 'Send again', '다시 보내기'),
  materials: L('စာရွက်စာတမ်း ၄ မျိုး', 'The four materials', '자료 4종'),
  startFirst: L('ပြုလုပ်မှု စပြီးမှ ရေးလို့ရပါမယ်။', 'These can be written once production starts.', '제작을 시작하면 작성할 수 있습니다.'),
  none: L('မရေးရသေးပါ', 'Not written yet', '아직 없음'),
  draft: L('မူကြမ်း', 'Draft', '초안'),
  approved: L('အတည်ပြုပြီး', 'Approved', '승인됨'),
  rejected: L('ပယ်ချထားပါတယ်', 'Rejected', '반려됨'),
  byAi: L('AI မူကြမ်း', 'AI draft', 'AI 초안'),
  version: L('မူကွဲ', 'Version', '버전'),
  language: L('ရေးမယ့်ဘာသာစကား', 'Language to write in', '작성 언어'),
  generate: L('AI နဲ့ ရေးရန်', 'Write with AI', 'AI로 작성'),
  again: L('AI နဲ့ ပြန်ရေးရန်', 'Write again with AI', 'AI로 다시 작성'),
  minutes: L('မိနစ်အနည်းငယ် ကြာနိုင်ပါတယ်။ AI သုံးတိုင်း ကုန်ကျစရိတ် ရှိပါတယ်။', 'This can take a few minutes. Each run costs money.', '몇 분 걸릴 수 있고, 실행할 때마다 AI 비용이 듭니다.'),
  hand: L('ကိုယ်တိုင်ရေးရန်', 'Write by hand', '직접 작성'),
  change: L('ဖတ်ပြီး ပြင်ရန်', 'Read and edit', '읽고 수정'),
  close: L('ပိတ်ရန်', 'Close', '닫기'),
  approve: L('အတည်ပြုရန်', 'Approve', '승인'),
  reject: L('ပယ်ချရန်', 'Reject', '반려'),
  pdf: L('PDF ပြုလုပ်ရန်', 'Make the PDF', 'PDF 만들기'),
  openPdf: L('PDF ဖွင့်ရန်', 'Open the PDF', 'PDF 열기'),
  lastRun: L('နောက်ဆုံး AI ရလဒ်', 'Last AI run', '마지막 AI 실행'),
  evidence: L('သင်ခန်းစာစာသားထဲမှာ အထောက်အထား မတွေ့တဲ့ မေးခွန်းများ', 'Questions whose proof is not in the transcript', '강의 내용에서 근거를 찾지 못한 문제'),
  reviewer: L('စစ်ဆေးသူအတွက် မှတ်ချက်', 'Notes for the reviewer', '검토자 참고'),
  next: L('နောက်တစ်ဆင့်', 'Next step', '다음 단계'),
  start: L('ပြုလုပ်မှု စတင်ရန်', 'Start production', '제작 시작'),
  back: L('ပြုလုပ်မှုသို့ ပြန်သွားရန်', 'Return to production', '제작 단계로 돌아가기'),
  ready: L('ထုတ်ဝေရန် အသင့်ဟု သတ်မှတ်ရန်', 'Mark as ready to publish', '공개 준비 완료로 표시'),
  ask: L('ဆရာကို ပြင်ခိုင်းရန်', 'Ask the instructor for changes', '강사에게 수정 요청'),
  publish: L('ထုတ်ဝေရန်', 'Publish', '공개'),
  takeDown: L('ထုတ်ဝေမှု ရပ်ရန်', 'Take down', '공개 중지'),
  embed: L('ဗီဒီယိုဖွင့်မယ့် လင့်ခ် (အခမဲ့သင်ခန်းစာအတွက်ပဲ)', 'Player link (free lessons only)', '재생 링크 (맛보기 강의에만 사용)'),
  position: L('သင်တန်းရှိ အစဉ်', 'Order in the course', '강좌 안 순서'),
  free: L('အခမဲ့သင်ခန်းစာအဖြစ် လူတိုင်းကို ပြရန်', 'Free lesson: anyone can watch', '무료 강의로 누구나 보기'),
  view: L('ကျောင်းသားမြင်ရတဲ့အတိုင်း ကြည့်ရန်', 'See it as a student', '학생 화면으로 보기'),
  waiting: L('ဝန်ထမ်းတွေက ပြင်ဆင်နေပါတယ်။', 'Our staff are working on it.', '직원이 작업하고 있습니다.'),
}

export default function WorkPage({ route }) {
  const work = useApi(`/submissions/${route.id}`)
  const { t } = useLang()
  const { reload } = work
  const writing = work.data?.runs.some((run) => run.status === 'running')
  // The AI may have been started in another window, or before this page was reloaded.
  useEffect(() => {
    if (!writing) return
    const timer = setInterval(reload, 10000)
    return () => clearInterval(timer)
  }, [writing, reload])
  return (
    <div className="wrap page">
      {!work.data && <h1>{t(TEXT.work)}</h1>}
      <Loaded from={work}>{(data) => <Work {...data} reload={reload} />}</Loaded>
    </div>
  )
}

function Work({ submission, files, materials, runs, lesson, reload }) {
  const { t } = useLang()
  const { user } = useSession()
  const staff = user.role !== 'instructor'
  const { id, status } = submission
  const video = files.find((file) => file.area === 'raw-video')
  const editable = ['submitted', 'changes_requested'].includes(status)
  // A recording that we bought: there is no instructor to ask, so staff write everything.
  const own = staff && submission.by_staff
  const writable = own ? ['submitted', 'changes_requested', 'in_production'].includes(status) : !staff && editable
  const move = (to, extra) => call(`/submissions/${id}/move`, { to, ...extra }).then(reload)

  return (
    <>
      <p>
        <span className={`status status--${status}`}>{t(STATUS[status])}</span>
      </p>
      <h1>{submission.title}</h1>
      <p className="lead">
        {t(courseTitle(submission))} | {t(TEXT.instructor)}: {submission.instructor}
      </p>
      {submission.staff_note && (
        <p className="empty pre">
          <strong>{t(TEXT.note)}:</strong> {submission.staff_note}
        </p>
      )}

      <div className="work">
        <div>
          <section className="panel">
            <h2>{t(TEXT.video)}</h2>
            {video ? (
              <video className="player" src={`/api/files/${video.id}`} controls preload="metadata" />
            ) : (
              <p>{t(TEXT.noVideo)}</p>
            )}
            {submission.video_link && (
              <a className="text-link" href={submission.video_link} target="_blank" rel="noreferrer noopener">
                {t(TEXT.link)}
              </a>
            )}
            {status !== 'published' && (staff || editable) && <Upload id={id} onDone={reload} />}
          </section>

          <section className="panel">
            <h2>{t(TEXT.materials)}</h2>
            {staff && status === 'submitted' && <p>{t(TEXT.startFirst)}</p>}
            {KINDS.map((kind) => (
              <Material
                key={kind.id}
                kind={kind}
                submissionId={id}
                courseLang={submission.course_lang}
                material={materials.find((item) => item.kind === kind.id)}
                run={runs.find((item) => item.kind === kind.id)}
                canWork={staff && status === 'in_production'}
                staff={staff}
                reload={reload}
              />
            ))}
          </section>

          <section className="panel">
            {writable ? (
              <>
                <h2>{t(TEXT.edit)}</h2>
                <Form submit={TEXT.save} onSend={(values) => call(`/submissions/${id}`, values).then(reload)}>
                  <LessonFields title={submission.title} transcript={submission.transcript} videoLink={submission.video_link ?? ''} own={own} />
                </Form>
              </>
            ) : (
              <details>
                <summary>{t(TEXT.transcript)}</summary>
                <p className="pre">{submission.transcript}</p>
              </details>
            )}
          </section>
        </div>

        <aside className="panel work__next">
          <h2>{t(TEXT.next)}</h2>
          {staff ? (
            <StaffSteps status={status} move={move} hasVideo={Boolean(video)} lesson={lesson} own={own} />
          ) : status === 'changes_requested' ? (
            <Action label={TEXT.resend} onRun={() => move('submitted')} />
          ) : (
            <p>{t(status === 'published' ? STATUS.published : TEXT.waiting)}</p>
          )}
          {lesson?.live && (
            <a className="text-link" href={`#/lesson/${lesson.id}`}>
              {t(TEXT.view)}
            </a>
          )}
        </aside>
      </div>
    </>
  )
}

/** `lesson` holds the choices from the last time it was published, if any. */
function StaffSteps({ status, move, hasVideo, lesson, own }) {
  const { t } = useLang()
  const publishing = status === 'ready' || status === 'unpublished'
  return (
    <div className="steps-list">
      {status === 'submitted' && <Action label={TEXT.start} onRun={() => move('in_production')} />}
      {status === 'in_production' && <Action label={TEXT.ready} onRun={() => move('ready')} />}
      {publishing && (
        <Form
          submit={TEXT.publish}
          onSend={(values) =>
            move('published', {
              position: Number(values.position),
              isFree: values.free === 'on',
              videoEmbed: values.videoEmbed,
            })
          }
        >
          <Field label={TEXT.position}>
            <input name="position" type="number" min={1} max={999} defaultValue={lesson?.position ?? 1} required />
          </Field>
          <Field label={TEXT.embed}>
            <input name="videoEmbed" type="url" placeholder="https://" defaultValue={lesson?.video_embed ?? ''} required={!hasVideo} />
          </Field>
          <label className="check">
            <input type="checkbox" name="free" defaultChecked={lesson?.is_free ?? false} />
            {t(TEXT.free)}
          </label>
        </Form>
      )}
      {publishing && <Action plain label={TEXT.back} onRun={() => move('in_production')} />}
      {status === 'published' && <Action plain label={TEXT.takeDown} onRun={() => move('unpublished')} />}
      {!own && ['submitted', 'in_production', 'ready'].includes(status) && (
        <details>
          <summary>{t(TEXT.ask)}</summary>
          <Form submit={TEXT.ask} onSend={(values) => move('changes_requested', values)}>
            <Field label={TEXT.note}>
              <textarea name="note" rows={4} required maxLength={2000} />
            </Field>
          </Form>
        </details>
      )}
      {status === 'changes_requested' && <p>{t(STATUS.changes_requested)}</p>}
    </div>
  )
}

const MAX_VIDEO_BYTES = 4 * 1024 ** 3 // The same limit as server/app.js.

function Upload({ id, onDone }) {
  const { t } = useLang()
  const [progress, setProgress] = useState(0)
  const { busy, error, run } = useAction(async (file) => {
    // Checked here too, so nobody uploads for an hour and is then refused.
    if (file.size > MAX_VIDEO_BYTES) throw Object.assign(new Error('file too large'), { code: 'file_large' })
    setProgress(0)
    await upload(`/submissions/${id}/video`, file, setProgress)
    onDone()
  })
  return (
    <div className="upload">
      <Field label={TEXT.choose}>
        <input
          type="file"
          accept="video/mp4,video/webm"
          disabled={busy}
          onChange={(event) => {
            const [file] = event.target.files
            // Cleared, so the same file can be chosen again after a failed upload.
            event.target.value = ''
            if (file) run(file)
          }}
        />
      </Field>
      {busy && <progress value={progress} max={1} aria-label={t(TEXT.video)} />}
      <ErrorNote error={error} />
    </div>
  )
}

function Material({ kind, material, run, submissionId, courseLang, canWork, staff, reload }) {
  const { t, n } = useLang()
  const [open, setOpen] = useState(false)
  const [writeIn, setWriteIn] = useState(material?.lang ?? courseLang)
  const base = `/submissions/${submissionId}/materials/${kind.id}`
  const generator = useAction(() => call(`${base}/generate`, { lang: writeIn }).finally(reload))
  const writing = generator.busy || run?.status === 'running'
  const review = (status) => () => call(`/materials/${material.id}/review`, { status }).then(reload)
  const flagged = material?.warnings.map((warning) => n(warning.question)).join(', ')
  const notes = material?.content.reviewNotes ?? []

  return (
    <div className="material">
      <div className="material__head">
        <h3>{t(kind.name)}</h3>
        <span className={`status status--${material?.status ?? 'none'}`}>{t(material ? TEXT[material.status] : TEXT.none)}</span>
      </div>
      {material && (
        <p className="small">
          {t(TEXT.version)} {n(material.version)}
          {material.source === 'ai' && ` | ${t(TEXT.byAi)}`}
        </p>
      )}
      {staff && run?.status === 'failed' && (
        <p className="small">
          {t(TEXT.lastRun)}: {t(errorText({ code: run.error_code }))}
        </p>
      )}
      {staff && flagged && (
        <p className="error-note">
          {t(TEXT.evidence)}: {flagged}
        </p>
      )}
      {staff && notes.length > 0 && material.status === 'draft' && (
        <div className="empty">
          <strong>{t(TEXT.reviewer)}</strong>
          <ul className="facts">
            {notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </div>
      )}
      <div className="actions">
        {canWork && (
          <>
            {material?.status === 'draft' && <Action label={TEXT.approve} onRun={review('approved')} />}
            {material?.status === 'draft' && <Action plain label={TEXT.reject} onRun={review('rejected')} />}
          </>
        )}
        {staff && material?.status === 'approved' && !material.pdf_file_id && (
          <Action label={TEXT.pdf} onRun={() => call(`/materials/${material.id}/pdf`, {}).then(reload)} />
        )}
        {material?.pdf_file_id && (
          <a className="button button--quiet" href={`/api/files/${material.pdf_file_id}`} target="_blank" rel="noreferrer">
            {t(TEXT.openPdf)}
          </a>
        )}
        {(canWork || material) && (
          <button type="button" className="button button--quiet" aria-expanded={open} onClick={() => setOpen(!open)}>
            {t(open ? TEXT.close : material ? TEXT.change : TEXT.hand)}
          </button>
        )}
      </div>
      {canWork && (
        <div className="generate">
          <label className="field">
            {t(TEXT.language)}
            <select value={writeIn} onChange={(event) => setWriteIn(event.target.value)}>
              <option value="my">{t(LANGUAGE_NAMES.my)}</option>
              <option value="en">{t(LANGUAGE_NAMES.en)}</option>
              <option value="ko">{t(LANGUAGE_NAMES.ko)}</option>
            </select>
          </label>
          <button type="button" className="button button--quiet" disabled={writing} onClick={() => generator.run()}>
            {t(material ? TEXT.again : TEXT.generate)}
          </button>
          <p className="small">{t(TEXT.minutes)}</p>
          {writing && <progress aria-label={t(TEXT.generate)} />}
          <ErrorNote error={generator.error} />
        </div>
      )}
      {open && (
        <MaterialEditor
          key={material?.id}
          kind={kind.id}
          content={material?.content}
          readOnly={!canWork}
          onSave={async (content) => {
            await call(base, { lang: writeIn, content })
            setOpen(false)
            reload()
          }}
        />
      )}
    </div>
  )
}

const LANGUAGE_NAMES = {
  my: L('မြန်မာ', 'Burmese', '미얀마어'),
  en: L('အင်္ဂလိပ်', 'English', '영어'),
  ko: L('ကိုရီးယား', 'Korean', '한국어'),
}
