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

export const canMove = (from, to) => MOVES[from]?.includes(to) ?? false
