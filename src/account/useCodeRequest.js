import { useState } from 'react'
import { load, save } from '../lib/storage'

const HOUR = 3600000

/**
 * The code that this tab is waiting for. A phone may close the page while its owner looks into the mailbox,
 * so it is kept for the visit. Only the address and the number of the request: never a password.
 */
export function useCodeRequest(kind) {
  const key = `miristudy-code-${kind}`
  const [request, setRequest] = useState(() => {
    const kept = load(key, { visit: true })
    return kept && Date.now() < kept.start + HOUR ? kept : null
  })
  const keep = (value) => {
    save(key, value, { visit: true })
    setRequest(value)
  }
  /** `reply`: the server's answer when it sent a code. */
  const start = (email, reply) => keep({ email, ...reply, start: Date.now(), at: Date.now() })
  return { request, keep, start, clear: () => keep(null) }
}
