/**
 * Makes the files of the sample lessons in public/lectures: video, captions, picture and PDFs.
 *
 *   npm run lectures            (needs Chrome and ffmpeg)
 *
 * The words come from src/data/lectureContent.js. The videos have no sound.
 */
import { execFile } from 'node:child_process'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { promisify } from 'node:util'
import puppeteer from 'puppeteer-core'
import { escapeHtml, materialHtml, printPdf } from '../server/pdf.js'
import { LECTURE_CONTENT } from '../src/data/lectureContent.js'
import { LECTURES } from '../src/data/lectures.js'
import { L } from '../src/lib/lang.js'

const run = promisify(execFile)
const OUT = path.resolve('public/lectures')
const CHROME = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const LANGS = ['my', 'en', 'ko']
const FIRST_LINE = 1.5 // seconds before the second line of a slide appears
const SLIDE = 6
const COLORS = {
  'korean-intro': { back: '#142b4d', board: '#fffdf7', mark: '#f4b62b', coat: '#3e7bc4' },
  'english-tenses': { back: '#0f5c50', board: '#fbfffd', mark: '#f4b62b', coat: '#ee6a4a' },
  'japanese-this-that': { back: '#7c2130', board: '#fffafa', mark: '#f4b62b', coat: '#12806f' },
}
const NAMES = {
  report: L('အနှစ်ချုပ် အစီရင်ခံစာ', 'Short report', '짧은 요약'),
  textbook: L('သင်ခန်းစာစာအုပ်', 'Textbook', '교재'),
  test: L('စာမေးပွဲ - ဆရာများအတွက် အဖြေပါ', 'Test, teacher’s copy with answers', '시험지 - 선생님용, 정답 포함'),
}

const say = (text, lang) => (typeof text === 'string' ? text : text[lang])

/** The same material shapes that the staff screens use, so one template prints them all. */
function materials(lecture, lang) {
  const { report, test, textbook } = LECTURE_CONTENT[lecture.id]
  const t = (text) => say(text, lang)
  const title = t(lecture.title)
  return {
    report: {
      kind: 'summary',
      content: {
        title,
        coreIdea: t(report.core),
        keyPoints: report.points.map((item) => ({ point: t(item.point), detail: t(item.detail) })),
        mistakes: report.mistakes.map(([wrong, right]) => ({ wrong: `✗ ${wrong}`, right: `✓ ${right}` })),
        terms: [],
      },
    },
    textbook: {
      kind: 'workbook',
      content: {
        title,
        intro: t(textbook.intro),
        units: textbook.units.map((unit) => ({
          heading: t(unit.heading),
          explanation: t(unit.body),
          exampleProblem: t(unit.problem),
          exampleSolution: t(unit.solution),
          exercises: unit.exercises.map((item) => ({ question: t(item.q), answer: item.a })),
        })),
      },
    },
    test: {
      kind: 'quiz',
      content: {
        title,
        questions: test.map((item) => ({
          question: [t(item.q), item.text].filter(Boolean).join(' '),
          options: item.options.map(t),
          answer: item.answer,
          explanation: t(item.why),
        })),
      },
    },
  }
}

const slideHtml = (lecture, slide, shown, index, total) => {
  const c = COLORS[lecture.id]
  return `<!doctype html><html lang="${lecture.lang}"><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0}
body{width:1280px;height:720px;padding:44px 56px;background:${c.back};color:${c.back};font-family:'Segoe UI','Malgun Gothic','Yu Gothic',sans-serif}
:lang(ja) body{font-family:'Yu Gothic','Segoe UI',sans-serif}
.board{display:grid;height:480px;padding:36px 60px;place-content:center;gap:26px;border-radius:26px;background:${c.board};text-align:center}
.board p{font-size:${Math.max(...slide.lines.map((line) => line.length)) > 24 ? 54 : 74}px;font-weight:700;line-height:1.3}
.board p+p{padding:6px 34px;border-radius:18px;background:${c.mark}44}
.board .wait{visibility:hidden}
.dots{position:absolute;right:80px;top:64px;display:flex;gap:8px}
.dots i{width:12px;height:12px;border-radius:50%;background:${c.back}22}.dots .on{background:${c.mark}}
svg{position:absolute;left:64px;bottom:0}
</style><div class="board">${slide.lines.map((line, i) => `<p class="${i < shown ? '' : 'wait'}">${escapeHtml(line)}</p>`).join('')}</div>
<div class="dots">${Array.from({ length: total }, (_, i) => `<i class="${i === index ? 'on' : ''}"></i>`).join('')}</div>
<svg width="190" height="230" viewBox="0 0 190 230"><path d="M14 230C14 168 50 146 95 146S176 168 176 230Z" fill="${c.coat}"/><path d="M80 120H110V152Q95 168 80 152Z" fill="#c98d63"/><circle cx="95" cy="88" r="46" fill="#dda478"/><path d="M47 90C40 36 72 24 97 26C130 28 150 48 143 92C136 70 122 60 104 58C84 72 60 70 47 90Z" fill="#2b1d18"/><circle cx="78" cy="92" r="4.500" fill="#2b1d18"/><circle cx="112" cy="92" r="4.500" fill="#2b1d18"/><path d="M82 110Q95 121 108 110" fill="none" stroke="#2b1d18" stroke-width="4" stroke-linecap="round"/></svg></html>`
}

const clock = (seconds) => `00:${String(Math.floor(seconds / 60)).padStart(2, '0')}:${(seconds % 60).toFixed(3).padStart(6, '0')}`

async function video(browser, lecture, folder) {
  const { slides } = LECTURE_CONTENT[lecture.id]
  const temporary = await mkdtemp(path.join(tmpdir(), 'lecture-'))
  const page = await browser.newPage()
  await page.setViewport({ width: 1280, height: 720 })
  const list = []
  let last
  for (const [index, slide] of slides.entries()) {
    for (let shown = 1; shown <= slide.lines.length; shown++) {
      last = path.join(temporary, `${index}-${shown}.png`)
      await page.setContent(slideHtml(lecture, slide, shown, index, slides.length))
      await page.screenshot({ path: last })
      const seconds = slide.lines.length === 1 ? SLIDE : shown === 1 ? FIRST_LINE : SLIDE - FIRST_LINE
      list.push(`file '${last.replaceAll('\\', '/')}'`, `duration ${seconds}`)
    }
  }
  // ffmpeg needs the last picture twice to keep its length.
  await writeFile(path.join(temporary, 'list.txt'), [...list, `file '${last.replaceAll('\\', '/')}'`].join('\n'))
  await page.setContent(slideHtml(lecture, slides[0], 9, 0, slides.length))
  await page.screenshot({ path: path.join(folder, 'poster.jpg'), type: 'jpeg', quality: 82 })
  await page.close()
  await run('ffmpeg', [
    '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(temporary, 'list.txt'),
    '-vf', 'fps=10,tpad=stop_mode=clone:stop_duration=9', '-t', String(slides.length * SLIDE), '-c:v', 'libx264', '-tune', 'stillimage', '-crf', '24', '-g', '20',
    '-pix_fmt', 'yuv420p', '-movflags', '+faststart', path.join(folder, 'video.mp4'),
  ])
  for (const lang of LANGS) {
    const cues = slides.map((slide, i) => `${clock(i * SLIDE)} --> ${clock((i + 1) * SLIDE)}\n${slide.note[lang]}`)
    await writeFile(path.join(folder, `captions-${lang}.vtt`), `WEBVTT\n\n${cues.join('\n\n')}\n`)
  }
  await rm(temporary, { recursive: true, force: true })
}

await Promise.all(
  LECTURES.map(async (lecture) => {
    const folder = path.join(OUT, lecture.id)
    await mkdir(folder, { recursive: true })
    // One browser each: Chrome does not take pictures of a tab that is behind another one.
    const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, protocolTimeout: 20_000 })
    await video(browser, lecture, folder).finally(() => browser.close())
    for (const lang of LANGS) {
      for (const [name, { kind, content }] of Object.entries(materials(lecture, lang))) {
        const html = materialHtml({ kind, lang, content, course: say(lecture.subject, lang), label: NAMES[name][lang] })
        await writeFile(path.join(folder, `${name}-${lang}.pdf`), await printPdf(html))
      }
    }
    console.log(`${lecture.id}: ready`)
  }),
)
process.exit(0)
