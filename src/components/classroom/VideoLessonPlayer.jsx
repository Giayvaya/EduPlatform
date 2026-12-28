import { useRef, useState } from 'react'
import { InfoIcon } from '../Icons'
import { L, fill, useLang } from '../../lib/lang'
import { PauseIcon, PlayIcon, VideoOffIcon } from './ClassroomIcons'
import './VideoLessonPlayer.css'

const TEXT = {
  label: L('သင်ခန်းစာ ဗီဒီယို', 'Lesson video', '강의 영상'),
  minutes: L('{minutes} မိနစ်ခန့်', 'About {minutes} min', '약 {minutes}분'),
  play: L('ဖွင့်ရန်', 'Play', '재생'),
  pause: L('ခဏရပ်ရန်', 'Pause', '일시 정지'),
  seek: L('ဗီဒီယို နေရာရွေးရန်', 'Video position', '재생 위치'),
  watched: L('{percent}% ကြည့်ပြီး', '{percent}% watched', '{percent}% 시청'),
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

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

export default function VideoLessonPlayer({ lesson }) {
  const { t, n } = useLang()
  const videoRef = useRef(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [videoError, setVideoError] = useState(false)

  const hasVideoSource = Boolean(lesson?.videoUrl) && !videoError

  const handleTogglePlay = () => {
    const videoEl = videoRef.current
    if (!videoEl || !hasVideoSource) return

    // Pausing quickly also ends play() with an error. A broken video is reported by onError.
    if (videoEl.paused) videoEl.play().catch(() => {})
    else videoEl.pause()
  }

  const handleSeek = (event) => {
    const videoEl = videoRef.current
    if (!videoEl || !duration) return
    const nextTime = Number(event.target.value)
    videoEl.currentTime = nextTime
    setCurrentTime(nextTime)
  }

  const progressPercent =
    duration > 0 ? Math.min(100, Math.round((currentTime / duration) * 100)) : 0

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
          <video
            ref={videoRef}
            className="video-player-card__video"
            src={`${import.meta.env.BASE_URL}${lesson.videoUrl}`}
            preload="metadata"
            playsInline
            controls
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onEnded={() => setIsPlaying(false)}
            onTimeUpdate={(event) => setCurrentTime(event.target.currentTime)}
            onLoadedMetadata={(event) => {
              setDuration(event.target.duration || 0)
            }}
            onError={() => {
              setIsPlaying(false)
              setVideoError(true)
            }}
          />

          {/* Clean custom playback control bar */}
          <div className="video-player-card__controls">
            <button
              type="button"
              className="btn btn-primary video-player-card__play-btn"
              onClick={handleTogglePlay}
            >
              {isPlaying ? <PauseIcon size={16} /> : <PlayIcon size={16} />}
              <span>{t(isPlaying ? TEXT.pause : TEXT.play)}</span>
            </button>

            <div className="video-player-card__scrubber">
              <input
                type="range"
                min={0}
                max={duration || 0}
                step={0.1}
                value={currentTime}
                onChange={handleSeek}
                disabled={!duration}
                aria-label={t(TEXT.seek)}
                className="video-player-card__range"
              />
              <div className="video-player-card__time-row">
                <span>
                  {n(formatTime(currentTime))} / {n(formatTime(duration))}
                </span>
                <span>{fill(t(TEXT.watched), { percent: n(progressPercent) })}</span>
              </div>
            </div>
          </div>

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
