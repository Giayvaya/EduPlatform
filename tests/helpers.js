import { randomBytes, randomInt } from 'node:crypto'
import { mkdtemp, rm } from 'node:fs/promises'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { createApp } from '../server/app.js'
import { openDatabase } from '../server/db/index.js'
import { hashToken, newToken } from '../server/passwords.js'
import { openDiskStorage } from '../server/storage.js'
import { startPostgres } from './postgres.js'

/** Made fresh for every run, so no usable password is written in this repository. */
export const makePassword = () => `t-${randomBytes(12).toString('hex')}`
export const makePhone = () => `+9500${randomInt(10 ** 7, 10 ** 8)}`
export const makeEmail = () => `t${randomBytes(6).toString('hex')}@example.com`

export const TRANSCRIPT = `ဟန်ဂူးလ် စာလုံးတစ်လုံးကို ဗျည်းနှင့် သရ ပေါင်းပြီး ရေးပါသည်။ ㅎ နှင့် ㅏ ကို ပေါင်းလျှင် 하 ဖြစ်သည်။
အောက်ဗျည်း ㄴ ထည့်လျှင် 한 ဖြစ်သည်။ ㄱ နှင့် ㅏ ကို ပေါင်းလျှင် 가 ဖြစ်သည်။ ㄴ နှင့် ㅏ ကို ပေါင်းလျှင် 나 ဖြစ်သည်။
ㅁ နှင့် ㅜ ကို ပေါင်းလျှင် 무 ဖြစ်သည်။ သရသည် ဗျည်း၏ ညာဘက် သို့မဟုတ် အောက်ဘက်တွင် နေရာယူသည်။`

const evidence = 'ㅎ နှင့် ㅏ ကို ပေါင်းလျှင် 하 ဖြစ်သည်။'

/** Stands in for the AI. Written by hand for tests; not real AI output. */
export const SAMPLE = {
  summary: {
    title: 'ဟန်ဂူးလ် စာလုံးတည်ဆောက်ပုံ',
    coreIdea: 'ဗျည်းနှင့် သရကို ပေါင်းပြီး စာလုံးတစ်လုံး ဖြစ်လာသည်။',
    keyPoints: [
      { point: 'ဗျည်းက အရင်လာသည်', detail: 'ㅎ နှင့် ㅏ ကို ပေါင်းလျှင် 하 ဖြစ်သည်။' },
      { point: 'သရက ဒုတိယလိုက်သည်', detail: 'ညာဘက် သို့မဟုတ် အောက်ဘက်တွင် နေရာယူသည်။' },
      { point: 'အောက်ဗျည်း ထည့်နိုင်သည်', detail: '하 တွင် ㄴ ထည့်လျှင် 한 ဖြစ်သည်။' },
    ],
    mistakes: [{ wrong: 'ㅎㅏ ဟု ခွဲရေးခြင်း', right: '하 ဟု တစ်လုံးတည်း ရေးပါ။' }],
    terms: [{ term: '받침', meaning: 'စာလုံး၏ အောက်ဘက်ရှိ ဗျည်း' }],
    reviewNotes: ['Reviewer only note'],
  },
  handout: {
    title: 'ဟန်ဂူးလ် စာလုံးတည်ဆောက်ပုံ',
    goals: ['ဗျည်းနှင့် သရကို ပေါင်းပြီး ဖတ်တတ်မည်။'],
    sections: [
      {
        heading: 'စာလုံးတစ်လုံး ဖြစ်လာပုံ',
        body: 'ကိုရီးယားစာလုံးတစ်လုံးတွင် ဗျည်းနှင့် သရ ပါဝင်သည်။\n\nလိုအပ်လျှင် အောက်ဗျည်း ထည့်နိုင်သည်။',
        examples: [{ text: 'ㅎ + ㅏ = 하', note: 'ဗျည်းနှင့် သရ ပေါင်းခြင်း' }],
      },
    ],
    reviewNotes: [],
  },
  workbook: {
    title: 'အခန်း ၁ - စာလုံးတည်ဆောက်ခြင်း',
    intro: 'ဤအခန်းတွင် စာလုံးပေါင်းနည်းကို လေ့ကျင့်မည်။',
    units: [
      {
        heading: 'ဗျည်း + သရ',
        explanation: 'ဗျည်းကို အရင်ရေးပြီး သရကို ဆက်ရေးပါ။',
        exampleProblem: 'ㄱ နှင့် ㅏ ကို ပေါင်းပါ။',
        exampleSolution: 'ㄱ + ㅏ = 가',
        exercises: [
          { question: 'ㄴ + ㅏ = ?', answer: '나' },
          { question: 'ㅁ + ㅜ = ?', answer: '무' },
        ],
      },
    ],
    reviewNotes: [],
  },
  quiz: {
    title: 'ဉာဏ်စမ်း',
    questions: [0, 1, 2, 3, 0].map((answer, i) => ({
      question: `မေးခွန်း ${i + 1} - ㅎ နှင့် ㅏ ကို ပေါင်းလျှင် ဘာဖြစ်သနည်း။`,
      options: ['가', '나', '무', '한'].map((option, position) => (position === answer ? '하' : option)),
      answer,
      explanation: 'ဗျည်း ㅎ နှင့် သရ ㅏ ကို ပေါင်းလျှင် 하 ဖြစ်သည်။',
      evidence,
    })),
    reviewNotes: [],
  },
}

export const fakeDraft = async ({ kind }) => ({
  content: structuredClone(SAMPLE[kind]),
  model: 'test-stand-in',
  inputTokens: 1,
  outputTokens: 1,
})

/**
 * Starts the real app on a free port with a new, empty database.
 * With TEST_DRIVER=pg it goes through the driver that the public site uses. That is slower.
 */
export async function startTestApp(overrides = {}) {
  const folder = await mkdtemp(path.join(tmpdir(), 'eduplatform-test-'))
  const postgres = process.env.TEST_DRIVER === 'pg' ? await startPostgres() : null
  const db = await openDatabase({ url: postgres?.url })
  let address = '10.0.0.1'
  // In place of a mail service: every letter that was sent, the newest last.
  const mails = []
  const deps = {
    db,
    storage: openDiskStorage(folder),
    draft: fakeDraft,
    printPdf: async () => Buffer.from('%PDF-1.7 test'),
    secret: newToken(),
    registering: true,
    sendMail: async (mail) => mails.push(mail),
    payments: 'test',
    addressOf: () => address,
    ...overrides,
  }
  const server = createServer(await createApp(deps))
  await new Promise((done) => server.listen(overrides.port ?? 0, '127.0.0.1', done))
  const origin = `http://127.0.0.1:${server.address().port}`

  /** A browser-like visitor that keeps its own cookie. */
  function visitor() {
    let cookie = ''
    const send = async (method, url, body, headers = {}) => {
      const isJson = body !== undefined && !Buffer.isBuffer(body)
      const response = await fetch(`${origin}/api${url}`, {
        method,
        headers: { Origin: origin, Cookie: cookie, ...(isJson && { 'Content-Type': 'application/json' }), ...headers },
        body: isJson ? JSON.stringify(body) : body,
      })
      const set = response.headers.get('set-cookie')
      if (set) cookie = set.split(';')[0]
      const raw = Buffer.from(await response.arrayBuffer())
      const isReply = response.headers.get('content-type')?.startsWith('application/json')
      return { status: response.status, headers: response.headers, raw, data: isReply ? JSON.parse(raw) : null, code: isReply ? JSON.parse(raw).error?.code : undefined }
    }
    return {
      send,
      get: (url, headers) => send('GET', url, undefined, headers),
      post: (url, body = {}, headers) => send('POST', url, body, headers),
      put: (url, body, headers) => send('PUT', url, body, headers),
      cookie: () => cookie,
    }
  }

  async function join(token, extra = {}) {
    const person = visitor()
    const password = makePassword()
    const reply = await person.post(`/invites/${token}`, { password, acceptTerms: true, ...extra })
    if (reply.status !== 200) throw new Error(`join failed: ${reply.code}`)
    return Object.assign(person, { password })
  }

  /** The first admin, made the same way as `npm run admin`. */
  async function admin() {
    const token = newToken()
    const email = makeEmail()
    await db.query(
      `INSERT INTO invites (token_hash, purpose, role, email, display_name, expires_at)
       VALUES ($1, 'join', 'admin', $2, 'Admin', now() + interval '1 day')`,
      [hashToken(token), email],
    )
    return Object.assign(await join(token), { email })
  }

  async function invite(by, role, extra = {}) {
    const email = makeEmail()
    const reply = await by.post('/people', { role, name: `Test ${role}`, email, ...extra })
    if (reply.status !== 200) throw new Error(`invite failed: ${reply.code}`)
    return { email, token: reply.data.token }
  }

  const member = async (by, role, extra) => {
    const { email, token } = await invite(by, role, extra)
    return Object.assign(await join(token), { email })
  }

  /** The code in the newest letter to this address. */
  const codeFor = (email) => mails.findLast((mail) => mail.to === email)?.subject.slice(0, 6)

  return {
    mails, codeFor, db, storage: deps.storage, origin, folder, visitor, join, admin, invite, member,
    setAddress: (value) => (address = value),
    async close() {
      server.closeAllConnections()
      await new Promise((done) => server.close(done))
      await db.close()
      await postgres?.close()
      await rm(folder, { recursive: true, force: true })
    },
  }
}
