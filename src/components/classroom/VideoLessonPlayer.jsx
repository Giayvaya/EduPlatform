import { useState } from 'react'
import { InfoIcon } from '../Icons'
import VideoPlayer from '../VideoPlayer'
import { L, fill, useLang } from '../../lib/lang'
import { VideoOffIcon } from './ClassroomIcons'
import './VideoLessonPlayer.css'

const TEXT = {
  label: L('သင်ခန်းစာ ဗီဒီယို', 'Lesson video', '강의 영상'),
  minutes: L('{minutes} မိနစ်ခန့်', 'About {minutes} min', '약 {minutes}분'),
  notice: L(
    'ဒါက ဖွင့်ကြည့်ပုံကို ပြဖို့ ထည့်ထားတဲ့ နမူနာဗီဒီယိုပါ။ တကယ့် သင်ခန်းစာ ဗီဒီယိုတွေကို နောက်ပိုင်းမှာ ထည့်ပေးပါမယ်။',
    'This sample video only shows how the player works. Real lesson videos will be added later.',
    '재생 화면을 보여 주기 위한 예시 영상입니다. 실제 강의 영상은 나중에 추가됩니다.',
  ),
  missing: L('ဒီသင်ခန်းစာမှာ ဗီဒီယို မပါပါဘူး', 'This lesson has no video', '영상이 없는 강의입니다'),
  failed: L(
    'ဗီဒီယို ဖွင့်လို့မရပါဘူး။ အင်တာနက် ပြတ်နေတာ ဖြစ်နိုင်ပါတယ်။ အောက်မှာ သင်ခန်းစာအကြောင်း ဖတ်တာ၊ ဖိုင်တွေ ဒေါင်းလုဒ်လုပ်တာနဲ့ မှတ်စုရေးတာတော့ လုပ်လို့ရပါသေးတယ်။',
    'The video can’t be loaded right now. You may be offline. You can still read about the lesson, download the materials and write notes below.',
    '지금은 영상을 불러올 수 없습니다. 인터넷 연결이 끊겼을 수 있습니다. 아래에서 강의 소개를 읽고, 자료를 내려받고, 노트를 쓰는 것은 할 수 있습니다.',
  ),
  reading: L(
    'ဒါက စာဖတ်ပြီး ပြန်လှန်လေ့လာရတဲ့ သင်ခန်းစာမို့ ဗီဒီယို မပါပါဘူး။ အောက်က သင်ခန်းစာအကြောင်း၊ ဖိုင်တွေနဲ့ မှတ်စုကို သုံးပြီး လေ့လာပါ။',
    'This is a reading and review lesson, so it has no video. Use the lesson description, materials and notes below.',
    '읽으면서 복습하는 강의라 영상이 없습니다. 아래의 강의 소개와 자료, 노트를 활용하세요.',
  ),
}

export default function VideoLessonPlayer({ lesson }) {
  const { t, n } = useLang()
  const [videoError, setVideoError] = useState(false)

  const hasVideoSource = Boolean(lesson?.videoUrl) && !videoError

  return (
    <section className="video-player-card" aria-label={t(TEXT.label)}>
      <div className="video-player-card__topbar">
        <div className="video-player-card__title-wrap">
          <span className="video-player-card__chapter">
            {t(lesson.chapterTitle)}
          </span>
          <h2 className="video-player-card__title">{t(lesson.title)}</h2>
        </div>
        <span className="video-player-card__duration-pill">
          {fill(t(TEXT.minutes), { minutes: n(lesson.minutes) })}
        </span>
      </div>

      {hasVideoSource ? (
        <div className="video-player-card__stage">
          <VideoPlayer
            src={`${import.meta.env.BASE_URL}${lesson.videoUrl}`}
            // An iPhone shows no picture before the video starts.
            poster={`${import.meta.env.BASE_URL}${lesson.videoUrl.replace('.mp4', '.jpg')}`}
            preload="metadata"
            onFail={() => setVideoError(true)}
          />
          <div className="video-player-card__notice">
            <InfoIcon size={15} />
            <span>{t(TEXT.notice)}</span>
          </div>
        </div>
      ) : (
        <div className="video-player-card__unavailable" role="status">
          <div className="video-player-card__unavailable-icon">
            <VideoOffIcon size={28} />
          </div>
          <h3>{t(TEXT.missing)}</h3>
          <p>{t(videoError ? TEXT.failed : TEXT.reading)}</p>
        </div>
      )}
    </section>
  )
}
