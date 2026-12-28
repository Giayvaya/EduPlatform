import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { readFile, readdir } from 'node:fs/promises'
import { test } from 'node:test'
import Anthropic from '@anthropic-ai/sdk'
import * as espree from 'espree'
import { createAi } from '../server/ai.js'
import { contentProblems, evidenceWarnings } from '../server/content.js'
import { materialHtml } from '../server/pdf.js'
import { COURSES } from '../src/data/courses.js'
import { POPULAR_SEARCHES } from '../src/data/homepageData.js'
import { DEMO_QUIZZES, findOption } from '../src/data/quizzesData.js'
import { keepWords, matches } from '../src/lib/lang.js'
import { SAMPLE, TRANSCRIPT } from './helpers.js'

test('the sample materials pass the content check, and broken ones do not', () => {
  for (const [kind, content] of Object.entries(SAMPLE)) assert.deepEqual(contentProblems(kind, content), [])
  const broken = (change) => {
    const quiz = structuredClone(SAMPLE.quiz)
    change(quiz)
    return contentProblems('quiz', quiz).length
  }
  assert.ok(broken((quiz) => (quiz.questions[0].answer = 4)))
  assert.ok(broken((quiz) => (quiz.questions[0].options[1] = quiz.questions[0].options[0])))
  assert.ok(broken((quiz) => (quiz.questions[0].question = ' ')))
  assert.ok(broken((quiz) => (quiz.questions.length = 4)))
  assert.ok(broken((quiz) => (quiz.extra = 'x')))
  assert.deepEqual(evidenceWarnings('quiz', SAMPLE.quiz, TRANSCRIPT), [])
})

test('text in a PDF cannot become HTML', () => {
  const content = { ...SAMPLE.summary, title: '<script>alert(1)</script>' }
  assert.ok(!materialHtml({ kind: 'summary', lang: 'my', content, course: 'x' }).includes('<script>'))
})

test('AI request: the current model, a schema, and every kind of ending', async () => {
  let request
  const ai = (message) =>
    createAi({
      beta: { messages: { stream: (body) => ((request = body), { finalMessage: async () => message() }) } },
    })({ kind: 'quiz', lang: 'my', title: 'T', course: 'C', transcript: TRANSCRIPT })
  const reply = (stop_reason, text = JSON.stringify(SAMPLE.quiz)) => () => ({
    stop_reason, model: 'm', content: [{ type: 'text', text }], usage: { input_tokens: 1, output_tokens: 2 },
  })
  const code = (name) => (error) => error.code === name

  assert.deepEqual((await ai(reply('end_turn'))).content, SAMPLE.quiz)
  assert.equal(request.model, 'claude-opus-5-6')
  assert.equal(request.output_config.format.type, 'json_schema')
  assert.ok(request.messages[0].content.includes('Myanmar script'))
  await assert.rejects(ai(reply('refusal')), code('ai_refused'))
  await assert.rejects(ai(reply('max_tokens')), code('ai_too_long'))
  await assert.rejects(ai(reply('schema_enforcement_failed')), code('ai_bad_output'))
  await assert.rejects(ai(reply('end_turn', '{"half":')), code('ai_bad_output'))
  const failing = (error) => () => { throw error }
  await assert.rejects(ai(failing(new Anthropic.AnthropicError('no credentials'))), code('ai_not_connected'))
  // In the middle of an answer the error has a type but no status.
  await assert.rejects(ai(failing(new Anthropic.APIError(undefined, { type: 'error', error: { type: 'overloaded_error', message: 'x' } }, undefined, undefined))), code('ai_busy'))
  await assert.rejects(ai(failing(new Anthropic.APIConnectionError({ message: 'offline' }))), code('ai_unreachable'))
})

// ----------------------------------------------------------- translations

function* walk(node) {
  if (!node || typeof node !== 'object') return
  if (Array.isArray(node)) {
    for (const item of node) yield* walk(item)
    return
  }
  if (node.type) yield node
  for (const [key, value] of Object.entries(node)) if (key !== 'loc') yield* walk(value)
}

async function sources() {
  const root = new URL('../src/', import.meta.url)
  const names = (await readdir(root, { recursive: true })).filter((name) => /\.jsx?$/.test(name))
  return Promise.all(
    names.map(async (name) => {
      const code = await readFile(new URL(name.replaceAll('\\', '/'), root), 'utf8')
      return { name, code, tree: espree.parse(code, { ecmaVersion: 'latest', sourceType: 'module', loc: true, ecmaFeatures: { jsx: true } }) }
    }),
  )
}

// Shown the same way in every language.
const NAMES = /^(Writing Task|Speaking Part|IELTS|GED|IGCSE|TOPIK|EPS|PDF|MB|\{name\}|[\d\s.,:–-])+$/

test('every text on screen has Burmese, English and Korean', async () => {
  let count = 0
  const faults = []
  for (const { name, tree } of await sources()) {
    for (const node of walk(tree)) {
      if (node.type !== 'CallExpression' || node.callee.name !== 'L') continue
      count++
      const [my, en, ko] = node.arguments.map((item) => item.value)
      const where = `${name}:${node.loc.start.line}`
      if (node.arguments.length !== 3 || ![my, en, ko].every((item) => typeof item === 'string' && item.trim())) faults.push(`${where} incomplete`)
      else if (!/[\u1000-\u109f]/.test(my) && !NAMES.test(my) && my !== en) faults.push(`${where} no Burmese: ${my}`)
      else if (my === en && !NAMES.test(my)) faults.push(`${where} untranslated: ${my}`)
      // Zawgyi-only or badly ordered text: a vowel sign or medial with nothing before it.
      else if (/(^|[\s“(])[\u102b-\u103e]/.test(my)) faults.push(`${where} broken Burmese: ${my}`)
      else if (/[\u1031][\u103b-\u103e]/.test(my)) faults.push(`${where} Zawgyi order: ${my}`)
      // Students read the polite spoken style (-ပါတယ်), not the literary one (-သည်).
      else if (/(သည်|မည်)။|ဤ|ကျွန်ုပ်|၏/.test(my)) faults.push(`${where} literary Burmese: ${my}`)
      else if (/[가-힣]/.test(en) && !/[가-힣]/.test(my)) faults.push(`${where} Korean example missing in Burmese`)
    }
  }
  assert.deepEqual(faults, [])
  assert.ok(count > 200, `only ${count} texts found`)
})

test('the invisible joiners change nothing but the line breaks', async () => {
  const places = (text) => (text.match(/\{[^}]*\}/g) ?? []).sort()
  for (const { tree } of await sources()) {
    for (const node of walk(tree)) {
      if (node.type !== 'CallExpression' || node.callee.name !== 'L') continue
      const [my, en, ko] = node.arguments.map((item) => item.value)
      const kept = keepWords(my)
      assert.equal(kept.replaceAll('\u2060', '').replaceAll('\u00a0', ' '), my.replaceAll('\u00a0', ' '))
      assert.deepEqual(places(kept), places(my))
      // The three languages tell the same facts. English may leave out a plural form.
      const names = (text) => [...new Set(places(text).map((place) => place.match(/\w+/)[0]))].sort()
      assert.deepEqual([names(en), names(ko)], [names(my), names(my)], my)
    }
  }
  assert.equal(keepWords('help@example.com'), 'help@example.com')
})

test('no visible text is written outside the translations', async () => {
  const faults = []
  for (const { name, tree } of await sources()) {
    for (const node of walk(tree)) {
      if (node.type === 'JSXText' && /[A-Za-z\u1000-\u109f가-힣]{2,}/.test(node.value) && !/^\s*(MiriStudy\.?|Miri|Study|MB|PDF)\s*$/.test(node.value)) {
        faults.push(`${name}:${node.loc.start.line} ${node.value.trim()}`)
      }
    }
  }
  assert.deepEqual(faults, [])
})

test('popular searches find a course, and every quiz can be answered', () => {
  for (const query of POPULAR_SEARCHES) assert.ok(COURSES.some((course) => matches(query, course.title, course.summary)), `nothing found for ${query}`)
  for (const quiz of DEMO_QUIZZES) {
    for (const question of quiz.questions) assert.ok(findOption(question, question.correctAnswer), `${quiz.id}: ${question.id} has no right answer`)
  }
})

test('every error the server can send has a translated message', async () => {
  const folder = new URL('../server/', import.meta.url)
  const names = (await readdir(folder)).filter((name) => name.endsWith('.js'))
  const code = (await Promise.all(names.map((name) => readFile(new URL(name, folder), 'utf8')))).join('\n')
  const sent = new Set([...code.matchAll(/new Problem\(\s*[^,]+,\s*(?:[^,'()]*\? )?'(\w+)'/g)].map((m) => m[1]))
  for (const [, name] of code.matchAll(/return '(password_\w+)'/g)) sent.add(name)
  for (const [, name] of code.matchAll(/(?:'|: )'?(ai_\w+)'/g)) sent.add(name)
  const messages = await readFile(new URL('../src/lib/errors.js', import.meta.url), 'utf8')
  assert.ok(sent.size > 30)
  assert.deepEqual([...sent].filter((name) => !messages.includes(`${name}:`)), [])
})

test('the tab icon and the PDFs show the same mark as the logo', async () => {
  const [logo, icon, pdf] = await Promise.all(['src/components/Logo.jsx', 'public/miristudy-icon.svg', 'server/pdf.js'].map((name) => readFile(new URL(`../${name}`, import.meta.url), 'utf8')))
  const mark = [...logo.matchAll(/<path d="M[^"]+"|<circle cx="\d+" cy="\d+" r="\d+"/g)].map(([shape]) => shape)
  assert.equal(mark.length, 3)
  for (const shape of mark) assert.ok(icon.includes(shape) && pdf.includes(shape), shape)
})

test('no pattern looks behind, because an iPhone before iOS 16.4 would show an empty page', () => {
  for (const file of readdirSync('src', { recursive: true })) {
    if (/\.jsx?$/.test(file)) assert.doesNotMatch(readFileSync(`src/${file}`, 'utf8').replace(/^\s*\/\/.*$/gm, ''), /\(\?<[=!]/, file)
  }
})
