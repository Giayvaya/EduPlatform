import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import { load, save } from './storage.js'

/** Accounts exist only in builds made with VITE_ACCOUNTS=1. See .env.example. */
export const ACCOUNTS = import.meta.env.VITE_ACCOUNTS === '1'

async function read(response) {
  const data = await response.json().catch(() => null)
  if (response.ok && data) return data
  // A static copy of the site has no server at all; a broken server answers with a 5xx page.
  throw Object.assign(new Error('request failed'), data?.error ?? { code: response.status >= 500 ? 'server_error' : 'not_open' })
}

/** Failures that can pass by themselves, so trying again later makes sense. */
export const passing = (error) => ['offline', 'server_error'].includes(error.code)

// Answers in place of the server while this site has no database. Loaded only then, and asked again after a reload.
let demo = null

/** Calls the server. A failure is an Error with the server's `code`. `last`: also finishes while the page is being closed. */
export async function call(url, body, options) {
  if (demo) return demo(url, body)
  try {
    return await ask(url, body, options)
  } catch (error) {
    if (!ACCOUNTS || error.code !== 'not_open') throw error
    ;({ answer: demo } = await import('./demo.js').catch(() => {
      throw offline()
    }))
    return demo(url, body)
  }
}

const offline = () => Object.assign(new Error('offline'), { code: 'offline' })

async function ask(url, body, { last = false } = {}) {
  let response
  try {
    response = await fetch(`/api${url}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      keepalive: last,
    })
  } catch {
    throw offline()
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
 * and also when the connection or the server fails, so nothing typed on the page is lost.
 * Nothing is loaded while `url` is null. `who`: the person the answer is for; it is asked again for another one.
 */
export function useApi(url, who = '') {
  const key = `${who} ${url}`
  const [state, setState] = useState({ key: null, data: null, error: null })
  const [turn, setTurn] = useState(0)
  useEffect(() => {
    if (url === null) return
    let current = true
    call(url).then(
      (data) => current && setState({ key, data, error: null }),
      (error) => {
        if (!current) return
        setState((old) => ({ key, data: old.key === key && passing(error) ? old.data : null, error }))
        // Perhaps signed out meanwhile, on another device or by time. The page then offers to sign in.
        if (['login_needed', 'course_needed'].includes(error.code) && session.user) refreshSession()
      },
    )
    return () => {
      current = false
    }
  }, [url, key, turn])
  const reload = useCallback(() => setTurn((value) => value + 1), [])
  const fresh = state.key === key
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

// Who is signed in, shared by every component. `closed` means this site has no database yet: then src/lib/demo.js answers.
// `mail`: the site can send a code, so a forgotten password can be changed alone.
// `payments` is 'off' until a payment service is connected, or 'test' where no money moves.
// `signedOut` counts the devices that this sign-in closed.
// `may` is what staff have opened for a teacher: { materials, answers }.
const NOBODY = { ready: false, user: null, may: {}, recruiting: false, registering: false, mail: false, payments: 'off', signedOut: 0, closed: false, error: null }
let session = NOBODY
// Someone was signed in here the last time, so the menu keeps their place free until the answer comes.
const MEMBER = 'miristudy-member'
export const wasSignedIn = () => load(MEMBER) === true
const listeners = new Set()
let started = false

/** Asks who is signed in. A lost connection is kept as `error`; it does not sign anyone out. */
export async function refreshSession({ signedOut = session.signedOut } = {}) {
  try {
    const { user, may, recruiting, registering, mail, payments } = await call('/me')
    session = { ready: true, user, may, recruiting, registering, mail, payments, signedOut, closed: demo !== null, error: null }
    save(MEMBER, user ? true : null)
  } catch (error) {
    session = { ...session, ready: true, closed: error.code === 'not_open', error }
  }
  listeners.forEach((listener) => listener())
}

/** Typed in the sign-in form, these open the example student. Only where payments are tests: a real server refuses `/sample-student`. */
export const TRIAL = { id: '123456', password: '123456' }

export async function enterTrial() {
  await call('/sample-student', {})
  await refreshSession({ signedOut: 0 })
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

/** After signing in: back to the page that asked for it (`?next=#/…`). Going back later skips the sign-in. The # keeps it on this site. */
export const goOn = (route, role) =>
  window.location.replace(`#${(route.query.get('next') ?? homeOf(role)).replace(/^#/, '')}`)
