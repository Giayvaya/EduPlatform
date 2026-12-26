import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { LECTURE_CONTENT } from '../src/data/lectureContent.js'
import { LECTURES, captionsOf, findLecture, pdfOf, posterOf, videoOf } from '../src/data/lectures.js'

const LANGS = ['my', 'en', 'ko']
const file = (address) => readFile(new URL(`../public/${address}`, import.meta.url))

test('every question of a video lesson has four different options and one answer', () => {
  assert.equal(LECTURES.length, 3)
  assert.equal(findLecture('unknown'), undefined)
  for (const { id } of LECTURES) {
    const { quiz, test: questions } = LECTURE_CONTENT[id]
    assert.equal(quiz.length, 4)
    assert.equal(questions.length, 8)
    for (const item of [...quiz, ...questions]) {
      for (const lang of LANGS) {
        assert.equal(new Set(item.options.map((option) => option[lang] ?? option)).size, 4, `${id}: ${item.q.en}`)
      }
      assert.ok(item.options[item.answer], `${id}: ${item.q.en}`)
      assert.ok(item.why)
    }
  }
})

test('every video lesson has its files, and the captions are up to date', async () => {
  for (const { id } of LECTURES) {
    assert.equal((await file(videoOf(id))).toString('latin1', 4, 8), 'ftyp')
    assert.ok((await file(posterOf(id))).length > 1000)
    for (const lang of LANGS) {
      const captions = await file(captionsOf(id, lang))
      for (const { note } of LECTURE_CONTENT[id].slides) {
        assert.ok(captions.includes(note[lang]), `${id} ${lang}: run "npm run lectures" again`)
      }
      for (const kind of ['report', 'textbook', 'test']) {
        assert.equal((await file(pdfOf(id, kind, lang))).toString('latin1', 0, 5), '%PDF-')
      }
    }
  }
})
