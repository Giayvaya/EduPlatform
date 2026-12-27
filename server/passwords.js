import { createHash, createHmac, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const derive = promisify(scrypt)
const COST = { N: 2 ** 16, r: 8, p: 1, maxmem: 128 * 1024 * 1024 }
const KEY_BYTES = 32

/** Turns a password into text that cannot be turned back into the password. */
export async function hashPassword(password) {
  const salt = randomBytes(16)
  const key = await derive(password.normalize('NFKC'), salt, KEY_BYTES, COST)
  return ['scrypt', COST.N, COST.r, COST.p, salt.toString('base64'), key.toString('base64')].join('$')
}

export async function checkPassword(password, stored) {
  const [, N, r, p, salt, key] = stored.split('$')
  const expected = Buffer.from(key, 'base64')
  const actual = await derive(password.normalize('NFKC'), Buffer.from(salt, 'base64'), expected.length, {
    N: Number(N),
    r: Number(r),
    p: Number(p),
    maxmem: COST.maxmem,
  })
  return timingSafeEqual(actual, expected)
}

const COMMON = new Set([
  '1234567890', '0123456789', '0987654321', '1111111111', '0000000000', '12345678910', '123456789a',
  'password12', 'password123', 'password1234', 'qwertyuiop', 'qwerty12345', 'iloveyou12', 'iloveyou123',
  'myanmar123', 'myanmar1234', 'yangon1234', 'mandalay123', 'eduplatform', 'eduplatform1', 'miristudy1', 'miristudy123',
])

/** Returns an error code, or null when the password is acceptable. */
export function passwordProblem(password, phone) {
  if (password.length < 10) return 'password_short'
  if (password.length > 200) return 'password_long'
  const plain = password.toLowerCase()
  const digits = password.replace(/\D/g, '')
  const isPhone = /^[\d\s+()-]+$/.test(password) && digits.length > 7 && phone.endsWith(digits.replace(/^(95|0)/, ''))
  if (COMMON.has(plain) || new Set(plain).size < 4 || isPhone) return 'password_common'
  return null
}

export const newToken = () => randomBytes(32).toString('base64url')
export const hashToken = (token) => createHash('sha256').update(token).digest('hex')
export const keyed = (secret, value) => createHmac('sha256', secret).update(value).digest('hex')

/** "09 123 456 789", "959…", "+959…" and "+95 09…" are one account. Returns null if it is not a phone number. */
export function normalisePhone(input) {
  if (typeof input !== 'string') return null
  const text = input
    .replace(/[၀-၉]/g, (digit) => String('၀၁၂၃၄၅၆၇၈၉'.indexOf(digit)))
    .replace(/[\s().-]/g, '')
  let phone = text
  if (text.startsWith('00')) phone = `+${text.slice(2)}`
  else if (text.startsWith('0')) phone = `+95${text.slice(1)}`
  else if (text.startsWith('95')) phone = `+${text}`
  phone = phone.replace(/^\+9509/, '+959')
  return /^\+[1-9]\d{7,14}$/.test(phone) ? phone : null
}
