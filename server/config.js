import path from 'node:path'
import { createAi } from './ai.js'
import { createApp } from './app.js'
import { openDatabase } from './db/index.js'
import { printLetter } from './mail.js'
import { printPdf } from './pdf.js'
import { openDiskStorage } from './storage.js'

const DATA = path.resolve(process.env.DATA_DIR ?? '.data')

export const openConfiguredDatabase = () =>
  openDatabase({ url: process.env.DATABASE_URL, folder: path.join(DATA, 'database') })

export const openConfiguredStorage = () => openDiskStorage(path.join(DATA, 'files'))

/**
 * No payment service is connected yet. A test payment opens a course for nothing,
 * so it needs its own switch and never works on a public site.
 */
export const paymentMode = (env) =>
  env.TEST_PAYMENTS === '1' && env.NODE_ENV !== 'production' && !env.VERCEL ? 'test' : 'off'

/** Builds the real app from environment variables. See .env.example. */
export async function startApp() {
  const production = process.env.NODE_ENV === 'production'
  const secret = process.env.APP_SECRET
  if (production && (!secret || secret.length < 32 || !process.env.DATABASE_URL)) {
    throw new Error('DATABASE_URL and an APP_SECRET of 32 or more characters are required in production.')
  }
  let ai
  return createApp({
    db: await openConfiguredDatabase(),
    storage: openConfiguredStorage(),
    draft: (input) => (ai ??= createAi())(input),
    printPdf,
    secret: secret ?? 'local-development-only',
    secure: production,
    payments: paymentMode(process.env),
    recruiting: process.env.RECRUITING_OPEN === '1',
    registering: process.env.REGISTRATION_OPEN !== '0',
    // No mail service is chosen yet, so on the public site nobody can register or ask for a new password alone.
    sendMail: production ? null : printLetter,
    answerAfter: 1500,
    // On Vercel every request comes through its proxy, which sets this header itself.
    addressOf: (req) => (process.env.VERCEL && req.headers['x-real-ip']) || req.socket.remoteAddress || '',
  })
}
