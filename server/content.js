/**
 * The shape of the four materials and of the course test. The same schema is sent to the AI and used
 * to check what comes back, and what staff type by hand.
 */
const text = (description) => ({ type: 'string', description })
const list = (items, description) => ({ type: 'array', items, description })
const object = (properties) => ({
  type: 'object',
  properties,
  required: Object.keys(properties),
  additionalProperties: false,
})

const reviewNotes = list(
  text('One doubt or gap'),
  'For the reviewer only: anything unclear, possibly wrong, or missing from the transcript. Empty if none.',
)

export const SCHEMAS = {
  summary: object({
    title: text('Short title'),
    coreIdea: text('The one thing to remember, in one or two sentences'),
    keyPoints: list(object({ point: text('The point'), detail: text('One or two sentences on it') }), '3 to 7 key points'),
    mistakes: list(object({ wrong: text('The mistake'), right: text('The correction') }), 'Common mistakes the lesson mentions. Empty if none.'),
    terms: list(object({ term: text('Word in its original script'), meaning: text('Plain meaning') }), 'Terms the lesson introduces'),
    reviewNotes,
  }),
  handout: object({
    title: text('Short title'),
    goals: list(text('One goal'), 'What the student can do after the lesson'),
    sections: list(
      object({
        heading: text('Section heading'),
        body: text('Explanation in short paragraphs, separated by a blank line'),
        examples: list(object({ text: text('The example'), note: text('What it shows') }), 'Examples used in the lesson'),
      }),
      'Follows the order of the lesson',
    ),
    reviewNotes,
  }),
  workbook: object({
    title: text('Chapter title'),
    intro: text('What this chapter covers'),
    units: list(
      object({
        heading: text('Unit heading'),
        explanation: text('Explanation in short paragraphs, separated by a blank line'),
        exampleProblem: text('A worked example'),
        exampleSolution: text('The solution, step by step'),
        exercises: list(object({ question: text('Exercise'), answer: text('Full answer') }), '3 to 6 exercises, easiest first'),
      }),
      'One unit for each main idea',
    ),
    reviewNotes,
  }),
  quiz: object({
    title: text('Short title'),
    questions: list(
      object({
        question: text('The question'),
        options: list(text('One option'), 'Exactly four different options'),
        answer: { type: 'integer', description: 'Position of the only correct option, counted from 0' },
        explanation: text('Why it is correct'),
        evidence: text('Words copied exactly from the transcript that prove the answer'),
      }),
      '5 to 10 questions',
    ),
    reviewNotes,
  }),
  // Staff write the test. The AI is never asked for it.
  exam: object({
    title: text('Short title'),
    questions: list(
      object({
        question: text('The question'),
        options: list(text('One option'), 'Exactly four different options'),
        answer: { type: 'integer', description: 'Position of the only correct option, counted from 0' },
        explanation: text('Why it is correct'),
      }),
      '5 to 50 questions',
    ),
  }),
}

// Text that may be left empty: staff may have no transcript quotation for a question they wrote.
const OPTIONAL_TEXT = new Set(['evidence', 'note'])
const MAX_TEXT = 12000

function check(schema, value, path, key, problems) {
  if (schema.type === 'string') {
    if (typeof value !== 'string') problems.push(`${path}: text expected`)
    else if (!value.trim() && !OPTIONAL_TEXT.has(key)) problems.push(`${path}: empty`)
    else if (value.length > MAX_TEXT) problems.push(`${path}: too long`)
  } else if (schema.type === 'integer') {
    if (!Number.isInteger(value)) problems.push(`${path}: whole number expected`)
  } else if (schema.type === 'array') {
    if (!Array.isArray(value)) problems.push(`${path}: list expected`)
    else if (value.length > 60) problems.push(`${path}: too many items`)
    else value.forEach((item, i) => check(schema.items, item, `${path}[${i + 1}]`, key, problems))
  } else {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      problems.push(`${path}: fields expected`)
      return
    }
    for (const [name, part] of Object.entries(schema.properties)) {
      check(part, value[name], path ? `${path}.${name}` : name, name, problems)
    }
    for (const name of Object.keys(value)) {
      if (!schema.properties[name]) problems.push(`${path}.${name}: unknown field`)
    }
  }
}

const COUNTS = {
  summary: ['keyPoints', 3, 7],
  handout: ['sections', 1, 30],
  workbook: ['units', 1, 30],
  quiz: ['questions', 5, 10],
  exam: ['questions', 5, 50],
}

/** Returns a list of problems. An empty list means the content can be stored. */
export function contentProblems(kind, content) {
  const problems = []
  check(SCHEMAS[kind], content, '', '', problems)
  if (problems.length) return problems
  const [field, min, max] = COUNTS[kind]
  const count = content[field].length
  if (count < min || count > max) problems.push(`${field}: ${min}–${max} needed, found ${count}`)
  if (kind === 'quiz' || kind === 'exam') {
    content.questions.forEach((item, i) => {
      const options = new Set(item.options.map((option) => option.trim()))
      if (item.options.length !== 4 || options.size !== 4) {
        problems.push(`questions[${i + 1}].options: four different options needed`)
      }
      if (item.answer < 0 || item.answer > 3) problems.push(`questions[${i + 1}].answer: 0–3 needed`)
    })
  }
  return problems
}

const squash = (value) => value.normalize('NFC').replace(/[\s\p{P}\u200b\u2060]+/gu, '').toLowerCase()

/** Quiz questions whose quotation is not really in the transcript. */
export function evidenceWarnings(kind, content, transcript) {
  if (kind !== 'quiz') return []
  const source = squash(transcript)
  return content.questions.flatMap((item, i) => {
    const quote = squash(item.evidence)
    return quote.length > 3 && source.includes(quote) ? [] : [{ code: 'evidence_missing', question: i + 1 }]
  })
}

/** What a student may receive: no reviewer notes, and no answers. */
export function forStudent(kind, content) {
  const { reviewNotes: _notes, ...rest } = content
  if (kind !== 'quiz' && kind !== 'exam') return rest
  return {
    ...rest,
    questions: rest.questions.map(({ question, options }) => ({ question, options })),
  }
}
