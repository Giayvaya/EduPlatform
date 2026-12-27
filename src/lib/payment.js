/**
 * EduPlatform — Demo One-Time Course Payment System (Stage 1 + Stage 2)
 * ---------------------------------------------------------------------------
 * DEMO ONLY: Front-end simulation using localStorage.
 * No real payment processing, card numbers, CVVs, PINs, OTPs, or gateways.
 *
 * IMPORTANT:
 * - Real course prices in `src/data/courses.js` remain `null` / unset until
 *   actual MMK prices are officially decided.
 * - `DEMO_COURSE_PRICES` is a separate, clearly labelled test-only map.
 * - Courses without a configured demo price cannot be checked out.
 */

import { findCourse } from '../data/courses.js'
import { DEMO_STUDENT } from '../data/dashboardData.js'
import { L } from './lang.js'

export const DEMO_PURCHASES_STORAGE_KEY = 'eduplatform_demo_purchases_v1'

/**
 * Separate DEMO-ONLY MMK test pricing map.
 * Only selected courses are enabled for demo checkout testing.
 * Never copy these values into `src/data/courses.js`.
 */
export const DEMO_COURSE_PRICES = Object.freeze({
  'korean-basics': {
    amountMmk: 35000,
    currency: 'MMK',
    isDemoPrice: true,
  },
  'ielts-academic': {
    amountMmk: 65000,
    currency: 'MMK',
    isDemoPrice: true,
  },
  'ged-math': {
    amountMmk: 55000,
    currency: 'MMK',
    isDemoPrice: true,
  },
})

/**
 * Four supported demo payment methods (no official integration or partnership implied).
 */
export const PAYMENT_METHODS = [
  {
    id: 'visa',
    name: 'Visa',
    badge: 'VISA',
    accent: 'powder',
    description: L(
      'Visa ဘဏ်ကတ် (စမ်းသပ်ပုံစံသာ — တကယ့်ကတ်နံပါတ် မထည့်ရပါ)',
      'Visa card (Demo option — no real card details collected)',
      'Visa 카드 (예시 옵션 — 실제 카드 번호를 입력받지 않습니다)',
    ),
  },
  {
    id: 'mastercard',
    name: 'Mastercard',
    badge: 'MC',
    accent: 'peach',
    description: L(
      'Mastercard ဘဏ်ကတ် (စမ်းသပ်ပုံစံသာ — တကယ့်ကတ်နံပါတ် မထည့်ရပါ)',
      'Mastercard (Demo option — no real card details collected)',
      'Mastercard (예시 옵션 — 실제 카드 번호를 입력받지 않습니다)',
    ),
  },
  {
    id: 'mpu',
    name: 'MPU',
    badge: 'MPU',
    accent: 'lavender',
    description: L(
      'Myanmar Payment Union (စမ်းသပ်ပုံစံသာ — တရားဝင်ချိတ်ဆက်မှု မဟုတ်ပါ)',
      'Myanmar Payment Union card (Demo option — no official gateway connected)',
      'Myanmar Payment Union 카드 (예시 옵션 — 공식 결제 연동 아님)',
    ),
  },
  {
    id: 'kbzpay',
    name: 'KBZPay',
    badge: 'KPAY',
    accent: 'sage',
    description: L(
      'မိုဘိုင်းပိုက်ဆံအိတ် (စမ်းသပ်ပုံစံသာ — တရားဝင်မိတ်ဖက် ချိတ်ဆက်မှု မဟုတ်ပါ)',
      'Mobile wallet option (Demo option — no official integration or partnership)',
      '모바일 지갑 옵션 (예시 옵션 — 공식 제휴 또는 연동 아님)',
    ),
  },
]

export function findPaymentMethod(methodId) {
  if (typeof methodId !== 'string') return null
  if (methodId === 'visa_mastercard') {
    return PAYMENT_METHODS[0]
  }
  return PAYMENT_METHODS.find((item) => item.id === methodId) || null
}

/**
 * Returns the DEMO test price object for a course slug, or null if not configured.
 */
export function getDemoCoursePrice(courseSlug) {
  if (typeof courseSlug !== 'string' || !courseSlug.trim()) return null
  const entry = DEMO_COURSE_PRICES[courseSlug.trim()]
  if (!entry || typeof entry.amountMmk !== 'number' || entry.amountMmk <= 0) {
    return null
  }
  return { ...entry }
}

const toBurmeseDigits = (value) =>
  String(value).replace(/\d/g, (digit) => '၀၁၂၃၄၅၆၇၈၉'[digit])

/**
 * Formats an MMK amount cleanly for Burmese, English, or Korean display.
 */
export function formatMmk(amountMmk, lang = 'en') {
  if (typeof amountMmk !== 'number' || !Number.isFinite(amountMmk)) return ''
  const formatted = new Intl.NumberFormat('en-US').format(Math.round(amountMmk))
  if (lang === 'my') {
    return `${toBurmeseDigits(formatted)} ကျပ် (MMK)`
  }
  return `${formatted} MMK`
}

/**
 * Generates a unique, clearly labelled demo transaction ID.
 */
export function generateDemoTransactionId() {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  const timePart = now.getTime().toString(36).slice(-4).toUpperCase()
  const randomPart = Math.random().toString(36).slice(2, 6).toUpperCase()
  return `DEMO-TXN-${y}${m}${d}-${timePart}${randomPart}`
}

/**
 * Resolves the current user identifier from the demo student profile
 * (or an authenticated session user if provided).
 */
export function getCurrentDemoUserId(sessionUser = null) {
  if (sessionUser?.id) return String(sessionUser.id)
  if (sessionUser?.email) return String(sessionUser.email)
  return DEMO_STUDENT.id
}

/**
 * Validates that a demo purchase record has the expected safe shape.
 */
export function isValidDemoPurchaseRecord(record) {
  if (!record || typeof record !== 'object') return false
  if (record.isDemo !== true) return false
  if (typeof record.transactionId !== 'string' || !record.transactionId.trim()) {
    return false
  }
  const slug = record.courseId || record.courseSlug
  if (typeof slug !== 'string' || !slug.trim()) return false
  const amount =
    typeof record.demoPrice === 'number' ? record.demoPrice : record.amountMmk
  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
    return false
  }
  if (!findPaymentMethod(record.paymentMethod)) return false
  return true
}

/**
 * Normalizes records (including Stage 1 records) to the complete Stage 2 shape.
 */
function normalizePurchaseRecord(record) {
  const courseId = record.courseId || record.courseSlug
  const course = findCourse(courseId)
  const method = findPaymentMethod(record.paymentMethod)
  const demoPrice =
    typeof record.demoPrice === 'number' ? record.demoPrice : record.amountMmk
  const paymentStatus = record.paymentStatus || record.status || 'pending_demo'

  return {
    transactionId: record.transactionId,
    userId: record.userId || DEMO_STUDENT.id,
    courseId,
    courseSlug: courseId,
    courseCode: record.courseCode || course?.code || 'EDU',
    courseName: record.courseName || course?.title?.en || courseId,
    demoPrice,
    amountMmk: demoPrice,
    currency: 'MMK',
    paymentMethod: method ? method.id : record.paymentMethod,
    paymentMethodName: record.paymentMethodName || method?.name || record.paymentMethod,
    paymentStatus,
    purchaseDate: record.purchaseDate || record.createdAt || new Date().toISOString(),
    isDemo: true,
  }
}

/**
 * Safely reads all valid demo purchase records from localStorage.
 */
export function loadDemoPurchases() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return []
    const raw = window.localStorage.getItem(DEMO_PURCHASES_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter(isValidDemoPurchaseRecord)
      .map(normalizePurchaseRecord)
  } catch {
    return []
  }
}

/**
 * Returns only successful completed demo purchase records (for access & receipts).
 */
export function loadSuccessfulPurchases() {
  return loadDemoPurchases().filter(
    (item) => item.paymentStatus === 'successful',
  )
}

/**
 * Returns true ONLY if the course has a successful demo purchase record.
 * Failed or pending transactions never grant course access.
 */
export function hasPurchasedCourse(courseSlug) {
  if (typeof courseSlug !== 'string' || !courseSlug.trim()) return false
  return loadSuccessfulPurchases().some(
    (item) => item.courseId === courseSlug.trim(),
  )
}

/**
 * Finds the successful purchase record for a specific course, if any.
 */
export function getCoursePurchaseRecord(courseSlug) {
  if (typeof courseSlug !== 'string' || !courseSlug.trim()) return null
  return (
    loadSuccessfulPurchases().find(
      (item) => item.courseId === courseSlug.trim(),
    ) || null
  )
}

/**
 * Finds a single purchase record by transaction ID (for confirmation/receipt view).
 */
export function getPurchaseByTransactionId(transactionId) {
  if (typeof transactionId !== 'string' || !transactionId.trim()) return null
  return (
    loadDemoPurchases().find(
      (item) => item.transactionId === transactionId.trim(),
    ) || null
  )
}

/**
 * Validates and saves a demo purchase record to localStorage.
 * Prevents duplicate transaction IDs and duplicate successful course purchases.
 */
export function saveDemoPurchaseRecord(record) {
  if (!isValidDemoPurchaseRecord(record)) {
    return { saved: false, error: 'Invalid demo purchase record.' }
  }

  const normalized = normalizePurchaseRecord(record)

  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { saved: false, error: 'localStorage is unavailable.' }
    }
    const existing = loadDemoPurchases()

    // Prevent duplicate successful purchases of the same course
    if (normalized.paymentStatus === 'successful') {
      const alreadyOwned = existing.find(
        (item) =>
          item.courseId === normalized.courseId &&
          item.paymentStatus === 'successful',
      )
      if (alreadyOwned) {
        return {
          saved: false,
          duplicate: true,
          existingRecord: alreadyOwned,
          error: 'This course has already been purchased in demo mode.',
        }
      }
    }

    const withoutDupId = existing.filter(
      (item) => item.transactionId !== normalized.transactionId,
    )
    const next = [normalized, ...withoutDupId]
    window.localStorage.setItem(
      DEMO_PURCHASES_STORAGE_KEY,
      JSON.stringify(next),
    )
    return { saved: true, record: normalized }
  } catch {
    return {
      saved: false,
      error: 'Could not save demo purchase to localStorage.',
    }
  }
}

/**
 * Checks whether a course is eligible for demo checkout.
 */
export function checkCoursePurchaseEligibility(courseSlug) {
  const course = findCourse(courseSlug)
  if (!course) {
    return {
      eligible: false,
      reason: 'not_found',
      course: null,
      demoPrice: null,
      existingPurchase: null,
    }
  }

  const demoPrice = getDemoCoursePrice(course.slug)
  if (!demoPrice) {
    return {
      eligible: false,
      reason: 'price_not_announced',
      course,
      demoPrice: null,
      existingPurchase: null,
    }
  }

  const existingPurchase = getCoursePurchaseRecord(course.slug)
  if (existingPurchase) {
    return {
      eligible: false,
      reason: 'already_purchased',
      course,
      demoPrice,
      existingPurchase,
    }
  }

  return {
    eligible: true,
    reason: 'eligible',
    course,
    demoPrice,
    existingPurchase: null,
  }
}

/**
 * Creates a validated demo transaction object (no real payment).
 */
export function createDemoTransaction({
  courseSlug,
  paymentMethodId,
  sessionUser = null,
  paymentStatus = 'successful',
}) {
  const eligibility = checkCoursePurchaseEligibility(courseSlug)
  if (!eligibility.eligible) {
    return {
      ok: false,
      reason: eligibility.reason,
      existingPurchase: eligibility.existingPurchase,
      error:
        eligibility.reason === 'not_found'
          ? 'Course not found.'
          : eligibility.reason === 'already_purchased'
            ? 'You have already purchased this course (Demo).'
            : 'Demo pricing is not available for this course.',
      transaction: null,
    }
  }

  const method = findPaymentMethod(paymentMethodId)
  if (!method) {
    return {
      ok: false,
      reason: 'invalid_method',
      error: 'Please select a valid payment method.',
      transaction: null,
    }
  }

  const transaction = normalizePurchaseRecord({
    transactionId: generateDemoTransactionId(),
    userId: getCurrentDemoUserId(sessionUser),
    courseId: eligibility.course.slug,
    courseSlug: eligibility.course.slug,
    courseCode: eligibility.course.code,
    courseName: eligibility.course.title.en,
    demoPrice: eligibility.demoPrice.amountMmk,
    amountMmk: eligibility.demoPrice.amountMmk,
    currency: 'MMK',
    paymentMethod: method.id,
    paymentMethodName: method.name,
    paymentStatus,
    purchaseDate: new Date().toISOString(),
    isDemo: true,
  })

  return { ok: true, reason: null, error: null, transaction }
}

/**
 * Completes a simulated one-time demo purchase and persists it to localStorage.
 * If `simulateFailure` is true, records a failed attempt and grants NO access.
 */
export function completeDemoPurchase({
  courseSlug,
  paymentMethodId,
  sessionUser = null,
  simulateFailure = false,
}) {
  const created = createDemoTransaction({
    courseSlug,
    paymentMethodId,
    sessionUser,
    paymentStatus: simulateFailure ? 'failed' : 'successful',
  })

  if (!created.ok) {
    return {
      ok: false,
      reason: created.reason,
      error: created.error,
      transaction: created.existingPurchase || null,
    }
  }

  if (simulateFailure) {
    // Failed transactions never grant course access
    return {
      ok: false,
      reason: 'payment_failed',
      error: 'Simulated demo payment failed. No course access was granted.',
      transaction: created.transaction,
    }
  }

  const saved = saveDemoPurchaseRecord(created.transaction)
  if (!saved.saved) {
    return {
      ok: false,
      reason: saved.duplicate ? 'already_purchased' : 'storage_error',
      error: saved.error,
      transaction: saved.existingRecord || null,
    }
  }

  return {
    ok: true,
    reason: null,
    error: null,
    transaction: saved.record,
  }
}

/**
 * Clears all demo purchase records from localStorage (used by Dashboard Reset).
 */
export function clearDemoPurchases() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(DEMO_PURCHASES_STORAGE_KEY)
    }
  } catch {
    // Ignore storage errors
  }
}
