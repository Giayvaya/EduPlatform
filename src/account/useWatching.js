import { useCallback, useEffect, useRef, useState } from 'react'
import { call, passing } from '../lib/account'
import { load, save } from '../lib/storage'

const EVERY = 15000 // How often the place is saved while playing.
const DONE_AT = 0.9

/**
 * Keeps the place and the finished mark of one lesson on the server.
 * `guarded`: a paid lesson of a student, which plays on one device at a time.
 */
export function useWatching({ lessonId, userId, saved, guarded }) {
  const key = `miristudy-place-${userId}-${lessonId}` // What could not be sent while the connection was lost.
  const [first] = useState(() => ({ seconds: 0, done: false, ...saved, ...(userId && load(key)) }))
  const [done, setDone] = useState(first.done)
  const [stopped, setStopped] = useState(false)
  const [error, setError] = useState(null)
  const now = useRef({ seconds: first.seconds, sentAt: 0, changed: false, claimed: !guarded, finished: first.done })

  const send = useCallback(
    async (values) => {
      if (!userId) return
      const body = { seconds: now.current.seconds, ...values }
      Object.assign(now.current, { sentAt: Date.now(), changed: false })
      try {
        await call(`/lessons/${lessonId}/progress`, body, { last: true })
        save(key, null)
        setError(null)
      } catch (problem) {
        if (problem.code === 'playing_elsewhere') {
          now.current.claimed = false
          setStopped(true)
        } else if (passing(problem)) {
          save(key, { ...load(key), ...(body.seconds !== undefined && { seconds: body.seconds }), ...(body.done !== undefined && { done: body.done }) })
        } else setError(problem)
      }
    },
    [lessonId, userId, key],
  )

  // A device that was stopped must not move the place of the other one. It may not know yet, so the server checks `playing`.
  const flush = useCallback(() => {
    if (now.current.changed && now.current.claimed) send({ playing: true })
  }, [send])

  useEffect(() => {
    const resend = () => {
      const kept = userId && load(key)
      if (kept) send({ seconds: kept.seconds, done: kept.done })
    }
    queueMicrotask(resend)
    window.addEventListener('online', resend)
    const onHide = () => document.visibilityState === 'hidden' && flush()
    document.addEventListener('visibilitychange', onHide)
    return () => {
      window.removeEventListener('online', resend)
      document.removeEventListener('visibilitychange', onHide)
      flush()
    }
  }, [key, userId, send, flush])

  const claim = async () => {
    now.current.sentAt = Date.now()
    if (!guarded) return
    try {
      await call(`/lessons/${lessonId}/play`, {})
      now.current.claimed = true
      setStopped(false)
      setError(null)
    } catch (problem) {
      if (!passing(problem)) setError(problem)
    }
  }

  const mark = (value) => {
    now.current.finished = true // From here on the person decides, not the clock.
    setDone(value)
    // A device that is not the one playing knows only an old place, so it leaves the place alone.
    return send({ done: value, ...(!now.current.claimed && { seconds: undefined }) })
  }

  const onTick = (seconds, length) => {
    Object.assign(now.current, { seconds, changed: true })
    if (!now.current.claimed) {
      if (Date.now() - now.current.sentAt > EVERY) claim()
    } else if (!now.current.finished && length && seconds / length >= DONE_AT) {
      now.current.finished = true
      setDone(true)
      send({ playing: true, done: true })
    } else if (Date.now() - now.current.sentAt > EVERY) send({ playing: true })
  }

  return { done, mark, error, player: { startAt: first.seconds, stopped, onPlay: claim, onTick, onPause: flush } }
}
