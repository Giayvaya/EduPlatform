/** Every allowed move of a lesson. Anything not listed here is refused. */
export const MOVES = {
  submitted: ['in_production', 'changes_requested'],
  changes_requested: ['submitted'],
  in_production: ['ready', 'changes_requested'],
  ready: ['published', 'in_production', 'changes_requested'],
  published: ['unpublished'],
  unpublished: ['published', 'in_production'],
}

export const KINDS = ['summary', 'handout', 'workbook', 'quiz']
export const TERMS_VERSION = '2026-12-draft'
// Raise it when the text on the register page (src/account/RegisterPage.jsx) changes.
export const PRIVACY_VERSION = '2026-12-draft'

export const canMove = (from, to) => MOVES[from]?.includes(to) ?? false

export const EXAMS = ['korean', 'ielts', 'ged', 'igcse']
export const LANGS = ['my', 'en', 'ko']
export const LEVELS = ['Beginner', 'Intermediate', 'Advanced']
export const STAFF = ['staff', 'admin']
export const isStaff = (user) => STAFF.includes(user?.role)

// Players we allow inside a lesson page.
export const EMBED_HOSTS = ['www.youtube-nocookie.com', 'iframe.mediadelivery.net']
