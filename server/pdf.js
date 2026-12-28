import { existsSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { Problem } from './problem.js'

const CHROME_PLACES = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
]

const LABEL = {
  my: {
    goals: 'သင်ယူရမယ့်အချက်များ', core: 'အဓိက မှတ်ရန်', points: 'အရေးကြီးအချက်များ', mistakes: 'မှားတတ်တဲ့အချက်များ',
    terms: 'ဝေါဟာရများ', example: 'ဥပမာ', solution: 'ဖြေရှင်းပုံ', exercises: 'လေ့ကျင့်ခန်း', answers: 'အဖြေများ',
    summary: 'အနှစ်ချုပ်', handout: 'သင်ခန်းစာ စာရွက်', workbook: 'လေ့ကျင့်ခန်းစာအုပ်', quiz: 'ဉာဏ်စမ်း',
    book: 'သင်တန်းစာအုပ်', exam: 'သင်တန်းအဆုံး စာမေးပွဲ', contents: 'မာတိကာ', minutes: 'မိနစ်', pass: 'အောင်မှတ်',
  },
  en: {
    goals: 'Goals', core: 'Remember this', points: 'Key points', mistakes: 'Common mistakes', terms: 'Terms',
    example: 'Example', solution: 'Solution', exercises: 'Exercises', answers: 'Answers',
    summary: 'Summary', handout: 'Lesson handout', workbook: 'Workbook', quiz: 'Quiz',
    book: 'Textbook', exam: 'Course test', contents: 'Contents', minutes: 'minutes', pass: 'Pass mark',
  },
  ko: {
    goals: '학습 목표', core: '이것만 기억하세요', points: '핵심 내용', mistakes: '자주 하는 실수', terms: '용어',
    example: '예제', solution: '풀이', exercises: '연습 문제', answers: '정답',
    summary: '핵심 요약', handout: '강의 자료', workbook: '연습문제', quiz: '퀴즈',
    book: '교재', exam: '강좌 시험', contents: '차례', minutes: '분', pass: '합격 기준',
  },
}

const e = (value) =>
  String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

const paragraphs = (value) => value.split(/\n\s*\n/).map((part) => `<p>${e(part.trim())}</p>`).join('')

const BODY = {
  summary: (c, l) => `
    <div class="core"><h2>${l.core}</h2><p>${e(c.coreIdea)}</p></div>
    <h2>${l.points}</h2>
    <ol>${c.keyPoints.map((k) => `<li><strong>${e(k.point)}</strong><p>${e(k.detail)}</p></li>`).join('')}</ol>
    ${c.mistakes.length ? `<h2>${l.mistakes}</h2><table>${c.mistakes.map((m) => `<tr><td class="wrong">${e(m.wrong)}</td><td>${e(m.right)}</td></tr>`).join('')}</table>` : ''}
    ${c.terms.length ? `<h2>${l.terms}</h2><table>${c.terms.map((t) => `<tr><th>${e(t.term)}</th><td>${e(t.meaning)}</td></tr>`).join('')}</table>` : ''}`,
  handout: (c, l) => `
    <div class="core"><h2>${l.goals}</h2><ul>${c.goals.map((g) => `<li>${e(g)}</li>`).join('')}</ul></div>
    ${c.sections.map((s) => `<h2>${e(s.heading)}</h2>${paragraphs(s.body)}${s.examples.map((x) => `<div class="example"><strong>${e(x.text)}</strong><p>${e(x.note)}</p></div>`).join('')}`).join('')}`,
  workbook: (c, l) => `
    ${paragraphs(c.intro)}
    ${c.units.map((u, i) => `<h2>${i + 1}. ${e(u.heading)}</h2>${paragraphs(u.explanation)}
      <div class="example"><strong>${l.example}</strong>${paragraphs(u.exampleProblem)}<strong>${l.solution}</strong>${paragraphs(u.exampleSolution)}</div>
      <h3>${l.exercises}</h3>
      <ol class="exercises">${u.exercises.map((x) => `<li>${e(x.question)}<div class="lines"></div></li>`).join('')}</ol>`).join('')}
    <section class="answers"><h2>${l.answers}</h2>
      ${c.units.map((u, i) => `<h3>${i + 1}. ${e(u.heading)}</h3><ol>${u.exercises.map((x) => `<li>${e(x.answer)}</li>`).join('')}</ol>`).join('')}
    </section>`,
  exam: (c, l) => `<p>${e(c.minutes)} ${l.minutes} · ${l.pass} ${e(c.passPercent)}%</p>${BODY.quiz(c, l)}`,
  quiz: (c, l) => `
    <ol class="questions">${c.questions.map((q) => `<li><strong>${e(q.question)}</strong><ol type="A">${q.options.map((o) => `<li>${e(o)}</li>`).join('')}</ol></li>`).join('')}</ol>
    <section class="answers"><h2>${l.answers}</h2>
      <ol>${c.questions.map((q) => `<li><strong>${'ABCD'[q.answer]}</strong> ${e(q.explanation)}</li>`).join('')}</ol>
    </section>`,
}

let fontCss
/** The Burmese font travels inside the page, so the result is the same on every computer. */
function burmeseFont() {
  // A server without Chrome cannot print, and may not have the font either. Say the first.
  if (!fontCss && process.env.VERCEL && !findChrome()) throw new Problem(503, 'pdf_no_chrome')
  const { resolve } = createRequire(import.meta.url)
  fontCss ??= [400, 700]
    .map((weight) => {
      const file = resolve(`@fontsource/noto-sans-myanmar/files/noto-sans-myanmar-myanmar-${weight}-normal.woff2`)
      return `@font-face{font-family:Myanmar;font-weight:${weight};unicode-range:U+1000-109F,U+200C-200D,U+25CC,U+A92E,U+A9E0-A9FE,U+AA60-AA7F;src:url(data:font/woff2;base64,${readFileSync(file, 'base64')}) format('woff2')}`
    })
    .join('')
  return fontCss
}

const page = (lang, title, body) => `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><title>${e(title)}</title><style>
${burmeseFont()}
@page{size:A4;margin:18mm 17mm 20mm}
*{box-sizing:border-box}
body{margin:0;font:11pt/1.65 Myanmar,'Segoe UI','Malgun Gothic','Noto Sans','Noto Sans KR',sans-serif;color:#1d1d1f}
:lang(my){line-height:2}
:lang(ko){word-break:keep-all}
header{border-bottom:2px solid #12806f;padding-bottom:4mm;margin-bottom:7mm}
header p{margin:0;color:#5b6a7f;font-size:9.5pt}
header svg{width:5mm;height:5mm;margin-right:1.5mm;vertical-align:-1mm}header b{color:#142b4d}header b i{color:#12806f;font-style:normal}
h1{margin:1mm 0 0;font-size:21pt;line-height:1.6;color:#142b4d}
h2{margin:7mm 0 2mm;font-size:14pt;line-height:1.7;color:#142b4d;break-after:avoid}
h3{margin:5mm 0 1mm;font-size:11.5pt;break-after:avoid}
p{margin:0 0 2.5mm;white-space:pre-line}
ol,ul{margin:0;padding-left:7mm}li{margin-bottom:2mm;break-inside:avoid}
.core{padding:5mm 6mm 3mm;border-radius:3mm;background:#eef3f9;break-inside:avoid}.core h2{margin-top:0}
.example{margin:3mm 0;padding:3mm 5mm;border:1px solid #d6dfea;border-radius:3mm;break-inside:avoid}
table{width:100%;border-collapse:collapse}td,th{padding:2mm 3mm;border-bottom:1px solid #d6dfea;text-align:left;vertical-align:top}th{width:32%}
.wrong{width:45%;color:#a03a53}
.lines{height:16mm;border-bottom:1px solid #c5cfdb}
.answers{break-before:page}.questions>li{margin-bottom:6mm}
.chapter{break-before:page}.kind{color:#5b6a7f;font-weight:700}.kind~*{margin-top:0}
.contents{padding:0;list-style:none}.contents li{border-bottom:1px solid #d6dfea}
.contents a{display:flex;justify-content:space-between;gap:6mm;padding:2mm 0;color:inherit;text-decoration:none}
</style></head><body>${body}</body></html>`

// The logo's mark, as in src/components/Logo.jsx.
const MARK = '<svg viewBox="8 8 104 104"><path d="M14 38C34 38 49 48 56 64V106C48 93 34 88 14 88Z" fill="#142b4d"/><path d="M106 38C86 38 71 48 64 64V106C72 93 86 88 106 88Z" fill="#12806f"/><circle cx="60" cy="26" r="14" fill="#f4b62b"/></svg>'

const heading = (line, title) => `<header><p>${MARK}<b>Miri<i>Study</i></b> | ${line.map(e).join(' | ')}</p><h1>${e(title)}</h1></header>`

/** One material of one lesson. */
export const materialHtml = ({ kind, lang, content, course }) =>
  page(lang, content.title, heading([course, LABEL[lang][kind]], content.title) + BODY[kind](content, LABEL[lang]))

/**
 * The same kind of material for a whole course, one chapter for each lesson.
 * chapters: [{ title, parts: [{ kind, lang, content }] }]. `pages` are the page numbers for the contents list.
 */
export function courseHtml({ kind, lang, course, chapters, pages = [] }) {
  const l = LABEL[lang]
  const contents = chapters.map(({ title }, i) => `<li><a href="#lesson-${i}"><span>${i + 1}. ${e(title)}</span><span>${pages[i] ?? ''}</span></a></li>`)
  const part = (item) => {
    const words = LABEL[item.lang]
    return `<section lang="${item.lang}"><p class="kind">${words[item.kind]}</p>${BODY[item.kind](item.content, words)}</section>`
  }
  const body = chapters.map(({ title, parts }, i) => `<section class="chapter" id="lesson-${i}">${heading(kind === 'exam' ? [course] : [course, i + 1], title)}${parts.map(part).join('')}</section>`)
  const front = kind === 'exam' ? '' : `${heading([l[kind]], course)}<h2>${l.contents}</h2><ol class="contents">${contents.join('')}</ol>`
  return page(lang, course, front + body.join(''))
}

/** The page on which each chapter of a `courseHtml` begins, read from the finished PDF. */
export function chapterPages(pdf, count) {
  const text = pdf.toString('latin1')
  // Chrome writes the pages in their order.
  const pages = [...text.matchAll(/(\d+) 0 obj\s*<<\/Type \/Page\s/g)].map((match) => match[1])
  return Array.from({ length: count }, (_, i) => pages.indexOf(new RegExp(`/lesson-${i} \\[(\\d+) 0 R`).exec(text)?.[1]) + 1 || null)
}

const findChrome = () => CHROME_PLACES.find((place) => place && existsSync(place))

/** Prints HTML with Chrome, because Burmese needs a browser's text shaping. `note` is printed at the bottom of every page. */
export async function printPdf(html, { note = '' } = {}) {
  const executablePath = findChrome()
  if (!executablePath) throw new Problem(503, 'pdf_no_chrome')
  const { default: puppeteer } = await import('puppeteer-core')
  const browser = await puppeteer.launch({ executablePath, headless: true })
  try {
    const page = await browser.newPage()
    // The page is our own template with escaped text. It needs no scripts and no network.
    await page.setJavaScriptEnabled(false)
    await page.setContent(html, { waitUntil: 'load' })
    return Buffer.from(
      await page.pdf({
        preferCSSPageSize: true,
        printBackground: true,
        displayHeaderFooter: true,
        headerTemplate: '<span></span>',
        footerTemplate:
          `<style>${note && burmeseFont()}</style><div style="width:100%;text-align:center;font:8px Myanmar,'Segoe UI','Malgun Gothic','Noto Sans',sans-serif;color:#5b6a7f"><span class="pageNumber"></span> / <span class="totalPages"></span>${note && ` · ${e(note)}`}</div>`,
      }),
    )
  } finally {
    // Not awaited: the PDF is finished, and closing Chrome can take 10 seconds on Windows.
    browser.close().catch((error) => console.error('Chrome did not close:', error.message))
  }
}
