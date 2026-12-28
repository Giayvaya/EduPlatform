import { ADULT, ageOf } from './shapes.js'

/*
 * What an account may look like. Nothing here needs a database or Node, so the pages and src/lib/demo.js use it too.
 */

export const PASSWORD_MIN = 10

const COMMON = new Set([
  '1234567890', '0123456789', '0987654321', '1111111111', '0000000000', '12345678910', '123456789a',
  'password12', 'password123', 'password1234', 'qwertyuiop', 'qwerty12345', 'iloveyou12', 'iloveyou123',
  'myanmar123', 'myanmar1234', 'yangon1234', 'mandalay123', 'eduplatform', 'eduplatform1', 'miristudy1', 'miristudy123',
])

/** Returns an error code, or null when the password is acceptable. `phone` may be missing. */
export function passwordProblem(password, email, phone) {
  if (password.length < PASSWORD_MIN) return 'password_short'
  if (password.length > 200) return 'password_long'
  const plain = password.toLowerCase()
  const digits = password.replace(/\D/g, '')
  const isPhone = Boolean(phone) && /^[\d\s+()-]+$/.test(password) && digits.length > 7 && phone.endsWith(digits.replace(/^(95|0)/, ''))
  if (COMMON.has(plain) || new Set(plain).size < 4 || isPhone) return 'password_common'
  // "kyawzin1990" for kyawzin@gmail.com is the first thing a stranger tries.
  const [name] = email.split('@')
  if (plain === email || (name.length > 3 && /^[\d\W_]*$/.test(plain.replace(name, '')))) return 'password_email'
  return null
}

const EMAIL = /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]*[a-z0-9]$/

/** One spelling for one address. Returns null if it is not an email address that can get mail. */
export function normaliseEmail(input) {
  if (typeof input !== 'string') return null
  const email = input.trim().toLowerCase()
  const right = email.length <= 254 && email.indexOf('@') <= 64 && EMAIL.test(email) && !email.endsWith('.invalid')
  return right ? email : null
}

const BIG = ['gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com', 'icloud.com', 'naver.com']
const SLIPS = {
  'gmail.con': 0, 'gmail.co': 0, 'gmail.cm': 0, 'gmail.om': 0, 'gmai.com': 0, 'gmial.com': 0, 'gmal.com': 0, 'gamil.com': 0, 'gnail.com': 0, 'gmaill.com': 0, 'gmail.comm': 0, 'gmil.com': 0,
  'yahoo.con': 1, 'yaho.com': 1, 'yahooo.com': 1, 'outlook.con': 2, 'outlok.com': 2, 'hotmail.con': 3, 'hotmial.com': 3, 'hotmai.com': 3, 'icloud.con': 4, 'iclod.com': 4, 'naver.con': 5,
}

/** The address that was probably meant, when the part after @ is a usual slip. The code would never arrive there. */
export function meantEmail(input) {
  const [name, host, more] = String(input).trim().toLowerCase().split('@')
  return name && more === undefined && Object.hasOwn(SLIPS, host ?? '') ? `${name}@${BIG[SLIPS[host]]}` : null
}

/** "09 123 456 789", "959…", "+959…" and "+95 09…" are one number. Returns null if it is not a phone number. */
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

const isEmpty = (value) => typeof value !== 'string' || !value.trim()

/** The six digits of a code, however they were typed. */
export const codeDigits = (value) =>
  (typeof value === 'string' ? value : '').replace(/[၀-၉]/g, (digit) => digit.charCodeAt(0) - 0x1040).replace(/\D/g, '')

/** What is wrong with a registration, as an error code, or null. The name is checked apart. */
export function registrationProblem({ email, password, phone, birthDate, guardian, acceptTerms, acceptPrivacy }) {
  const address = normaliseEmail(email)
  if (!address) return 'email_wrong'
  const problem = passwordProblem(typeof password === 'string' ? password : '', address, normalisePhone(phone))
  if (problem) return problem
  // A learner who typed this year by mistake is told so.
  const age = ageOf(birthDate)
  if (age === null || age < 7 || age > 110) return 'birth_wrong'
  // The number may be left empty, but not wrong.
  if (!isEmpty(phone) && !normalisePhone(phone)) return 'phone_wrong'
  if (acceptTerms !== true || acceptPrivacy !== true) return 'terms_needed'
  return age < ADULT && guardian !== true ? 'guardian_needed' : null
}
