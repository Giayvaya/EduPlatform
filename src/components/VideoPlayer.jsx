import { useEffect, useRef, useState } from 'react'
import { L, fill, useLang } from '../lib/lang'
import { load, save } from '../lib/storage'
import Icon from '../study/Icons'
import './VideoPlayer.css'

const TEXT = {
  video: L('သင်ခန်းစာ ဗီဒီယို', 'Lesson video', '강의 영상'),
  play: L('ဖွင့်ရန်', 'Play', '재생'),
  pause: L('ခဏရပ်ရန်', 'Pause', '일시 정지'),
  back: L('{count} စက္ကန့် နောက်ဆုတ်ရန်', 'Back {count} seconds', '{count}초 뒤로'),
  ahead: L('{count} စက္ကန့် ရှေ့တိုးရန်', 'Forward {count} seconds', '{count}초 앞으로'),
  seek: L('ဗီဒီယို နေရာရွေးရန်', 'Video position', '재생 위치'),
  speed: L('အမြန်နှုန်း', 'Speed', '재생 속도'),
  mute: L('အသံပိတ်ရန်', 'Mute', '음소거'),
  sound: L('အသံဖွင့်ရန်', 'Unmute', '음소거 해제'),
  full: L('မျက်နှာပြင်အပြည့်', 'Full screen', '전체 화면'),
  failed: L('ဗီဒီယို ဖွင့်လို့မရပါဘူး။ အင်တာနက်ကို စစ်ပြီး ထပ်ကြိုးစားကြည့်ပါ။', 'The video can’t be played. Check your internet connection and try again.', '영상을 재생할 수 없습니다. 인터넷 연결을 확인하고 다시 시도하세요.'),
  retry: L('ထပ်ကြိုးစားရန်', 'Try again', '다시 시도'),
  elsewhere: L('တခြားစက်မှာ ဖွင့်ထားလို့ ဒီမှာ ရပ်ထားပါတယ်။', 'This lesson is playing on another device, so it has stopped here.', '다른 기기에서 재생 중이라 여기서는 멈췄습니다.'),
  here: L('ဒီစက်မှာ ကြည့်ရန်', 'Watch on this device', '이 기기에서 보기'),
}

const SPEEDS = [0.75, 1, 1.25, 1.5, 2]
const SPEED_KEY = 'miristudy-speed'
const JUMP = 10
// Where the viewer's number stands, in percent of the picture. It moves on every 20 seconds.
const PLACES = [[6, 10], [58, 22], [30, 72], [64, 62], [8, 46]]

const savedSpeed = () => {
  const speed = load(SPEED_KEY)
  return SPEEDS.includes(speed) ? speed : 1
}

/** 75 → "1:15" */
const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`

function Mark({ text }) {
  const [turn, setTurn] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => setTurn((value) => value + 1), 20000)
    return () => clearInterval(timer)
  }, [])
  const [left, top] = PLACES[turn % PLACES.length]
  return (
    <span className="player-box__mark" style={{ left: `${left}%`, top: `${top}%` }} aria-hidden="true">
      {text}
    </span>
  )
}

/**
 * The site's own player. Its full screen holds the whole box, so `mark` (the viewer's number)
 * stays on the picture there too. `stopped` pauses it because another device is playing.
 * `onFail` lets the page find out why a video could not be played.
 */
export default function VideoPlayer({ src, poster, preload, mark, startAt = 0, stopped = false, onPlay, onTick, onPause, onFail }) {
  const { t, n } = useLang()
  const box = useRef(null)
  const video = useRef(null)
  const last = useRef(startAt) // The place to go on from when the video is loaded again.
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(startAt)
  const [length, setLength] = useState(0)
  const [muted, setMuted] = useState(false)
  const [speed, setSpeed] = useState(savedSpeed)
  const [failed, setFailed] = useState(false)
  // iPhones cannot show a page element in full screen, so there the box covers the page instead.
  const [cover, setCover] = useState(false)

  useEffect(() => {
    if (stopped) video.current?.pause()
  }, [stopped])

  const play = () => video.current.play().catch(() => {})
  const toggle = () => (video.current.paused ? play() : video.current.pause())
  const seek = (seconds) => {
    if (!length) return
    video.current.currentTime = Math.min(Math.max(seconds, 0), length)
    setTime(video.current.currentTime)
  }
  const jump = (seconds) => seek(video.current.currentTime + seconds)
  const changeSpeed = (value) => {
    setSpeed(value)
    save(SPEED_KEY, value)
    video.current.playbackRate = value
  }
  const full = () => {
    if (document.fullscreenElement) document.exitFullscreen()
    else if (cover || !box.current.requestFullscreen) setCover(!cover)
    else box.current.requestFullscreen().catch(() => setCover(true))
  }
  const onKeyDown = (event) => {
    if (event.key === 'Escape' && cover) return setCover(false)
    // Buttons, the speed list and the slider use these keys themselves.
    if (event.target !== video.current) return
    const action = { ' ': toggle, ArrowLeft: () => jump(-JUMP), ArrowRight: () => jump(JUMP), f: full }[event.key]
    if (!action) return
    event.preventDefault()
    action()
  }

  return (
    <div ref={box} className={`player-box ${cover ? 'player-box--cover' : ''}`} onKeyDown={onKeyDown}>
      <div className="player-box__frame">
        <video
          ref={video}
          src={src}
          poster={poster}
          preload={preload}
          aria-label={t(TEXT.video)}
          tabIndex={0}
          playsInline
          onClick={toggle}
          onContextMenu={(event) => mark && event.preventDefault()}
          onLoadedMetadata={({ currentTarget: item }) => {
            setLength(Number.isFinite(item.duration) ? item.duration : 0)
            setFailed(false)
            item.playbackRate = speed
            // Someone who had reached the end starts from the beginning.
            if (item.currentTime === 0 && last.current > 0 && last.current < item.duration - 5) item.currentTime = last.current
            else setTime(item.currentTime)
          }}
          onPlay={() => {
            setPlaying(true)
            onPlay?.()
          }}
          onPause={() => {
            setPlaying(false)
            onPause?.()
          }}
          onSeeking={({ currentTarget: item }) => {
            // Kept at once: on a slow connection the loading can fail before the new place is reached.
            if (item.readyState > 0) last.current = item.currentTime
          }}
          onTimeUpdate={({ currentTarget: item }) => {
            if (item.readyState === 0) return // Loading again puts the time to 0 for a moment.
            last.current = item.currentTime
            setTime(item.currentTime)
            if (!item.paused) onTick?.(item.currentTime, item.duration)
          }}
          onDurationChange={({ currentTarget: item }) => setLength(Number.isFinite(item.duration) ? item.duration : 0)}
          onVolumeChange={({ currentTarget: item }) => setMuted(item.muted)}
          onError={() => {
            setFailed(true)
            onFail?.()
          }}
        />
        {mark && <Mark text={mark} />}
        {!playing && !stopped && !failed && (
          <span className="player-box__start" aria-hidden="true">
            <Icon name="play" size={34} />
          </span>
        )}
        {(stopped || failed) && (
          <div className="player-box__message" role="alert">
            <p>{t(stopped ? TEXT.elsewhere : TEXT.failed)}</p>
            <button
              type="button"
              className="button"
              onClick={() => {
                if (failed) video.current.load()
                play()
              }}
            >
              {t(stopped ? TEXT.here : TEXT.retry)}
            </button>
          </div>
        )}
      </div>
      <div className="player-box__controls">
        <input
          type="range"
          min={0}
          max={Math.ceil(length)}
          step={1}
          value={Math.floor(time)}
          disabled={!length}
          aria-label={t(TEXT.seek)}
          aria-valuetext={clock(time)}
          style={{ '--played': `${length ? (time / length) * 100 : 0}%` }}
          onChange={(event) => seek(Number(event.target.value))}
        />
        <button type="button" onClick={toggle} aria-label={t(playing ? TEXT.pause : TEXT.play)}>
          <Icon name={playing ? 'pause' : 'play'} size={22} />
        </button>
        <button type="button" onClick={() => jump(-JUMP)} aria-label={fill(t(TEXT.back), { count: n(JUMP) })}>
          −{n(JUMP)}
        </button>
        <button type="button" onClick={() => jump(JUMP)} aria-label={fill(t(TEXT.ahead), { count: n(JUMP) })}>
          +{n(JUMP)}
        </button>
        <span className="player-box__time">
          {n(length ? `${clock(time)} / ${clock(length)}` : clock(time))}
        </span>
        <select value={speed} aria-label={t(TEXT.speed)} onChange={(event) => changeSpeed(Number(event.target.value))}>
          {SPEEDS.map((value) => (
            <option key={value} value={value}>
              {n(value)}×
            </option>
          ))}
        </select>
        <button type="button" className="player-box__sound" onClick={() => (video.current.muted = !muted)} aria-label={t(muted ? TEXT.sound : TEXT.mute)}>
          <Icon name={muted ? 'mute' : 'sound'} size={22} />
        </button>
        <button type="button" onClick={full} aria-label={t(TEXT.full)}>
          <Icon name="full" size={22} />
        </button>
      </div>
    </div>
  )
}
