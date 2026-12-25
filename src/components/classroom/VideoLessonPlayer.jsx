import { useRef, useState } from 'react'
import { InfoIcon } from '../Icons'
import { L, fill, useLang } from '../../lib/lang'
import { PauseIcon, PlayIcon, VideoOffIcon } from './ClassroomIcons'
import './VideoLessonPlayer.css'

const TEXT = {
  label: L('သင်ခန်းစာ ဗီဒီယို', 'Video lesson player', '강의 영상'),
  minutes: L('{minutes} မိနစ်ခန့်', 'Est. {minutes} min', '약 {minutes}분'),
  play: L('ဖွင့်မယ်', 'Play', '재생'),
  pause: L('ခဏရပ်မယ်', 'Pause', '일시정지'),
  seek: L('ဗီဒီယို နေရာရွေးရန်', 'Seek video progress', '영상 위치 이동'),
  watched: L('{percent}% ကြည့်ပြီး', '{percent}% watched', '{percent}% 봄'),
  notice: L(
    'ဒါက စမ်းသပ်ဖို့ ထည့်ထားတဲ့ နမူနာဗီဒီယိုပါ။ တကယ့်သင်ခန်းစာ ဗီဒီယိုကို နောက်ပိုင်းမှာ ထည့်ပေးပါမယ်။',
    'Sample demo video clip for HTML5 player demonstration. Replace with recorded course lectures when video hosting is connected.',
    '재생 화면을 보여 주는 예시 영상입니다. 실제 강의 영상은 나중에 연결합니다.',
  ),
  missing: L('ဒီသင်ခန်းစာအတွက် ဗီဒီယို မရှိသေးပါ', 'Video Not Available for This Lesson', '이 강의에는 볼 수 있는 영상이 없습니다'),
  failed: L(
    'ဗီဒီယို ဖွင့်လို့ မရပါ။ အင်တာနက် ပြတ်နေတာ ဖြစ်နိုင်ပါတယ်။ အောက်မှာ သင်ခန်းစာရည်ရွယ်ချက်ကို ဖတ်တာ၊ ဖိုင်ဒေါင်းလုဒ်လုပ်တာနဲ့ မှတ်စုရေးတာတော့ လုပ်နိုင်ပါသေးတယ်။',
    'The sample video source could not be loaded right now (for example, if you are offline). You can still review the lesson objectives, download course materials, and save notes below.',
    '지금은 예시 영상을 불러올 수 없습니다(인터넷이 끊겼을 수 있습니다). 아래에서 학습 목표를 보고, 자료를 내려받고, 노트를 쓸 수는 있습니다.',
  ),
  reading: L(
    'ဒါက စာဖတ်ပြီး ပြန်လှန်လေ့လာရတဲ့ သင်ခန်းစာမို့ ဗီဒီယို မပါပါ။ အောက်က အကျဉ်းချုပ်၊ ဖိုင်တွေနဲ့ မှတ်စုကို သုံးပြီး လေ့လာပါ။',
    'This demo lesson is a reading and review module with no attached video recording. Use the lesson overview, downloadable materials, and notes section below.',
    '읽고 복습하는 예시 강의라 영상이 없습니다. 아래 강의 소개, 내려받는 자료, 노트를 활용하세요.',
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
              setVideoError(false)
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
