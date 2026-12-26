import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'

/** Accounts exist only in builds made with VITE_ACCOUNTS=1. See .env.example. */
export const ACCOUNTS = import.meta.env.VITE_ACCOUNTS === '1'

async function read(response) {
  const data = await response.json().catch(() => null)
  if (response.ok && data) return data
  throw Object.assign(new Error('request failed'), data?.error ?? { code: 'not_open' })
}

/** Calls the server. A failure is an Error with the server's `code`. */
export async function call(url, body) {
  let response
  try {
    response = await fetch(`/api${url}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw Object.assign(new Error('offline'), { code: 'offline' })
  }
  return read(response)
}

/** Sends one large file and reports progress from 0 to 1. */
export function upload(url, file, onProgress) {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest()
    const fail = (error) => reject(Object.assign(new Error('upload failed'), error))
    request.open('PUT', `/api${url}`)
    request.setRequestHeader('X-File-Name', encodeURIComponent(file.name))
    request.upload.onprogress = (event) => event.lengthComputable && onProgress(event.loaded / event.total)
    request.onerror = () => fail({ code: 'offline' })
    request.onload = () => {
      let data = null
      try {
        data = JSON.parse(request.responseText)
      } catch {
        // Not JSON, so there is no more to learn from it.
      }
      if (request.status === 200 && data) resolve(data)
      else fail(data?.error ?? { code: 'server_error' })
    }
    request.send(file)
  })
}

/**
 * Loads one address. `reload` fetches it again and keeps the old data meanwhile,
 * and also when the connection fails, so nothing typed on the page is lost.
 */
export function useApi(url) {
  const [state, setState] = useState({ url: null, data: null, error: null })
  const [turn, setTurn] = useState(0)
  useEffect(() => {
    let current = true
    call(url).then(
      (data) => current && setState({ url, data, error: null }),
      (error) =>
        current &&
        setState((old) => ({ url, data: old.url === url && error.code === 'offline' ? old.data : null, error })),
    )
    return () => {
      current = false
    }
  }, [url, turn])
  const reload = useCallback(() => setTurn((value) => value + 1), [])
  const fresh = state.url === url
  return { data: fresh ? state.data : null, error: fresh ? state.error : null, reload }
}

/** Runs one action at a time and keeps its error. */
export function useAction(action) {
  const [state, setState] = useState({ busy: false, error: null })
  const run = async (...args) => {
    setState({ busy: true, error: null })
    try {
      await action(...args)
      setState({ busy: false, error: null })
    } catch (error) {
      setState({ busy: false, error })
    }
  }
  return { ...state, run }
}

// Who is signed in, shared by every component. `closed` means this site has no database yet.
// `payments` is 'off' until a payment service is connected, or 'test' where no money moves.
// `signedOut` counts the devices that this sign-in closed.
// `may` is what staff have opened for a teacher: { materials, answers }.
const NOBODY = { ready: false, user: null, may: {}, recruiting: false, registering: false, payments: 'off', signedOut: 0, closed: false, error: null }
let session = NOBODY
const listeners = new Set()
let started = false

/** Asks who is signed in. A lost connection is kept as `error`; it does not sign anyone out. */
export async function refreshSession({ signedOut = session.signedOut } = {}) {
  try {
    const { user, may, recruiting, registering, payments } = await call('/me')
    session = { ready: true, user, may, recruiting, registering, payments, signedOut, closed: false, error: null }
  } catch (error) {
    session = { ...session, ready: true, closed: error.code === 'not_open', error }
  }
  listeners.forEach((listener) => listener())
}

export async function signOut() {
  await call('/logout', {})
  session = NOBODY
  await refreshSession()
}

function subscribe(listener) {
  listeners.add(listener)
  if (ACCOUNTS && !started) {
    started = true
    refreshSession()
  }
  return () => listeners.delete(listener)
}

export const useSession = () => useSyncExternalStore(subscribe, () => session)

/** Where each role starts after signing in. */
export const homeOf = (role) =>
  ({ student: '#/learn', instructor: '#/studio', staff: '#/staff', admin: '#/staff' })[role]
