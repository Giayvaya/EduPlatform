import { useRef, useState } from 'react'
import { InfoIcon } from '../Icons'
import { PauseIcon, PlayIcon, VideoOffIcon } from './ClassroomIcons'
import './VideoLessonPlayer.css'

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

export default function VideoLessonPlayer({ lesson }) {
  const videoRef = useRef(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [videoError, setVideoError] = useState(false)

  const hasVideoSource = Boolean(lesson?.videoUrl) && !videoError

  const handleTogglePlay = async () => {
    const videoEl = videoRef.current
    if (!videoEl || !hasVideoSource) return

    try {
      if (videoEl.paused) {
        await videoEl.play()
      } else {
        videoEl.pause()
      }
    } catch {
      setVideoError(true)
    }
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
    <section className="video-player-card" aria-label="Video lesson player">
      <div className="video-player-card__topbar">
        <div className="video-player-card__title-wrap">
          <span className="video-player-card__chapter">
            {lesson.chapterTitle}
          </span>
          <h2 className="video-player-card__title">{lesson.title}</h2>
        </div>
        <span className="video-player-card__duration-pill">
          Est. {lesson.duration}
        </span>
      </div>

      {hasVideoSource ? (
        <div className="video-player-card__stage">
          <video
            ref={videoRef}
            className="video-player-card__video"
            src={lesson.videoUrl}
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
              aria-label={isPlaying ? 'Pause video' : 'Play video'}
            >
              {isPlaying ? <PauseIcon size={16} /> : <PlayIcon size={16} />}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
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
                aria-label="Seek video progress"
                className="video-player-card__range"
              />
              <div className="video-player-card__time-row">
                <span>
                  {formatTime(currentTime)} / {formatTime(duration)}
                </span>
                <span>{progressPercent}% watched</span>
              </div>
            </div>
          </div>

          <div className="video-player-card__notice">
            <InfoIcon size={15} />
            <span>
              Sample demo video clip for HTML5 player demonstration. Replace
              with recorded course lectures when video hosting is connected.
            </span>
          </div>
        </div>
      ) : (
        <div className="video-player-card__unavailable" role="status">
          <div className="video-player-card__unavailable-icon">
            <VideoOffIcon size={28} />
          </div>
          <h3>Video Not Available for This Lesson</h3>
          <p>
            {videoError
              ? 'The sample video source could not be loaded right now (for example, if you are offline). You can still review the lesson objectives, download course materials, and save notes below.'
              : 'This demo lesson is a reading and review module with no attached video recording. Use the lesson overview, downloadable materials, and notes section below.'}
          </p>
        </div>
      )}
    </section>
  )
}
