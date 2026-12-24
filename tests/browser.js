/**
 * Opens the real site in Chrome and uses it as a teacher, staff member and student.
 *
 *   npm run dev            (in another window; `npm run api` must be stopped)
 *   npm run test:browser -- [site address] [folder for screenshots]
 *
 * The database is new and temporary. The AI is replaced by a stand-in.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import puppeteer from 'puppeteer-core'
import { printPdf } from '../server/pdf.js'
import { TRANSCRIPT, makePassword, makePhone, startTestApp } from './helpers.js'

const SITE = process.argv[2] ?? 'http://127.0.0.1:5173'
const OUT = path.resolve(process.argv[3] ?? '.data/screenshots')
const CHROME = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const LANGS = ['my', 'en', 'ko']
const WIDTHS = [320, 360, 768, 1200, 1280]
const PUBLIC = ['', 'courses', 'courses?exam=ielts', 'course/korean-basics', 'course/ged-math', 'teachers', 'free', 'level-test', 'exams', 'exams/ged', 'help', 'course/unknown']

mkdirSync(OUT, { recursive: true })
const faults = []
let checks = 0
const app = await startTestApp({ port: 5210, printPdf })
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true })

/** A separate visitor with their own cookies and language. */
async function visitor(lang) {
  const context = await browser.createBrowserContext()
  const page = await context.newPage()
  page.setDefaultTimeout(8000)
  page.on('pageerror', (error) => faults.push(`script error: ${error.message}`))
  page.on('console', (message) => message.type() === 'error' && faults.push(`console: ${message.text()} ${page.url()}`))
  page.on('request', (request) => {
    const url = new URL(request.url())
    if (url.protocol.startsWith('http') && url.host !== new URL(SITE).host) faults.push(`external request: ${url.host}`)
  })
  await page.evaluateOnNewDocument((value) => localStorage.setItem('eduplatform-lang', value), lang)
  await page.setViewport({ width: 1280, height: 900 })
  await page.goto(SITE, { waitUntil: 'networkidle0' })
  return page
}

const settle = (page) =>
  page.evaluate(async () => {
    await document.fonts.ready
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
  })

async function open(page, route) {
  await page.evaluate((hash) => (window.location.hash = hash), `#/${route}`)
  await page.waitForNetworkIdle({ idleTime: 120 })
  await page.waitForSelector('h1')
  await settle(page)
}

async function inspect(page, lang, name) {
  for (const width of WIDTHS) {
    await page.setViewport({ width, height: 800 })
    await settle(page)
    checks++
    const found = await page.evaluate((code) => {
      const problems = []
      const wide = document.documentElement.scrollWidth - document.documentElement.clientWidth
      if (wide > 0) problems.push(`scrolls sideways by ${wide}px`)
      const header = document.querySelector('.header, .dash-mobile-bar').offsetHeight
      if ((innerWidth >= 1200 || innerWidth < 600) && header > 90) problems.push(`menu takes two rows: ${header}px`)
      const headings = [...document.querySelectorAll('h1')].filter((item) => item.checkVisibility())
      if (headings.length !== 1) problems.push(`${headings.length} h1`)
      if (document.documentElement.lang !== code) problems.push('wrong page language')
      for (const item of document.querySelectorAll('main a.button, main button, main input:not([type=checkbox],[type=radio]), main select, header a, header button, header select, aside button, aside select, dialog button')) {
        const box = item.getBoundingClientRect()
        if (box.width && box.height < 43.5) problems.push(`small target ${Math.round(box.height)}px: ${item.textContent.slice(0, 30)}`)
      }
      for (const item of document.querySelectorAll(':is(main, aside, dialog) :is(h1,h2,h3,button,a,strong,dt,dd,span)')) {
        if (item.children.length === 0 && item.scrollWidth > item.clientWidth + 2 && getComputedStyle(item).display !== 'inline' && !item.closest('[aria-hidden]') && !item.classList.contains('sr-only')) problems.push(`text cut: ${item.textContent.slice(0, 30)}`)
      }
      if (code === 'my' && /[가-힣]/.test(document.querySelector('.welcome-banner__date')?.textContent)) problems.push('the date is Korean')
      for (const item of document.querySelectorAll('.weekly-chart__day')) if (item.offsetWidth > item.parentElement.offsetWidth) problems.push(`day name too wide: ${item.textContent}`)
      return problems
    }, lang)
    for (const problem of new Set(found)) faults.push(`${lang} ${width}px /${name}: ${problem}`)
  }
}

const shot = async (page, name, width, fullPage = true) => {
  await page.setViewport({ width, height: width < 600 ? 780 : 860 })
  await settle(page)
  if (await page.$('.dash-sidebar')) await new Promise((done) => setTimeout(done, 350))
  await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage })
}

async function publicPages(lang) {
  const page = await visitor(lang)
  for (const route of PUBLIC) {
    await open(page, route)
    await inspect(page, lang, route)
  }
  await open(page, '')
  await shot(page, `home-${lang}-phone`, 390)
  await shot(page, `home-${lang}-desktop`, 1280)
  if (lang === 'my') {
    // Every slide of the stage can be reached with its tab.
    for (let index = 0; index < 4; index++) {
      await page.click(`.stage__tabs button:nth-child(${index + 1})`)
      await page.waitForFunction((at) => document.querySelectorAll('.stage__tabs button')[at].ariaPressed === 'true' && !document.querySelectorAll('.slide')[at].inert, {}, index)
      await new Promise((done) => setTimeout(done, 500))
      await page.evaluate(() => window.scrollTo(0, 0))
      await shot(page, `stage-${index + 1}`, 1280, false)
    }
  }
}

/** The dashboard demo: every tab, the lesson window, saved marks and the reset. */
async function dashboard(lang) {
  const page = await visitor(lang)
  await open(page, 'dashboard')
  const tab = async (number) => {
    await page.setViewport({ width: 1280, height: 900 })
    await page.click(`.dash-sidebar__list li:nth-child(${number}) button`)
    await settle(page)
  }
  const lessons = () => page.$eval('.stat-card--sage .stat-card__value', (item) => item.textContent)
  const expect = (right, text) => right || faults.push(`${lang} dashboard: ${text}`)
  for (let number = 1; number <= 5; number++) {
    await tab(number)
    await inspect(page, lang, `dashboard tab ${number}`)
    if (lang === 'my') {
      await shot(page, `dashboard-${number}`, 1280)
      await shot(page, `dashboard-${number}-phone`, 390)
    }
  }
  await tab(1)
  if (lang !== 'my') await shot(page, `dashboard-${lang}`, 1280)
  const before = await lessons()
  await page.click('.continue-card__btn')
  await page.waitForSelector('dialog[open]')
  await inspect(page, lang, 'dashboard lesson window')
  if (lang === 'my') await shot(page, 'dashboard-lesson-phone', 390, false)
  await page.setViewport({ width: 1280, height: 900 })
  await page.click('.lesson-modal__item:nth-child(4) button')
  await page.keyboard.press('Escape')
  await gone(page, 'dialog')
  const after = await lessons()
  expect(after !== before, 'marking a lesson changed nothing')
  await page.click('.schedule-item button')
  await page.reload({ waitUntil: 'networkidle0' })
  await page.waitForSelector('h1')
  expect((await lessons()) === after, 'the mark was lost after a reload')
  expect(await page.$('.schedule-item--completed'), 'the finished session was lost after a reload')
  await tab(2)
  await page.click('.dash-filter-pill:nth-child(2)')
  expect((await page.$$('.my-course-card')).length === 1, 'the subject filter shows the wrong courses')
  await tab(5)
  await page.click('.dash-settings-row .btn')
  await page.waitForSelector('[role=status]')
  await tab(1)
  expect((await lessons()) === before, 'the reset did not restore the lessons')
  // On a phone the side menu opens, closes after a choice and leads home.
  await page.setViewport({ width: 390, height: 780 })
  await page.click('.dash-mobile-bar__toggle')
  await new Promise((done) => setTimeout(done, 350))
  if (lang === 'my') await shot(page, 'dashboard-menu-phone', 390, false)
  await page.click('.dash-sidebar__list li:nth-child(4) button')
  await gone(page, '.dash-sidebar--open')
  await page.waitForSelector('.dash-notes-grid')
  await new Promise((done) => setTimeout(done, 350))
  await page.click('.dash-mobile-bar__brand')
  await page.waitForSelector('.header')
}

/** Clicks a control by its Burmese text, as a person would. U+2060 is the invisible word joiner. */
async function press(page, text, scope = 'main') {
  const handle = await page.waitForFunction(
    (label, area) => [...document.querySelectorAll(`${area} button, ${area} a.button`)].find((item) => item.textContent.replaceAll('\u2060', '').trim() === label && !item.disabled),
    {}, text, scope,
  )
  await handle.asElement().click()
}
const fill = async (page, name, value) => {
  await page.waitForSelector(`main [name=${name}]`)
  await page.$eval(`main [name=${name}]`, (item) => (item.value = ''))
  await page.type(`main [name=${name}]`, value)
}
const gone = (page, selector) => page.waitForFunction((css) => !document.querySelector(css), {}, selector)
const status = (page, text) => page.waitForFunction((label) => document.querySelector('.status')?.textContent.replaceAll('\u2060', '') === label, {}, text)

/** A real two-second recording, made by the browser itself. */
async function makeVideo(page) {
  const data = await page.evaluate(async () => {
    const canvas = Object.assign(document.createElement('canvas'), { width: 640, height: 360 })
    document.body.prepend(canvas) // A canvas that is not on the page is never drawn.
    const pen = canvas.getContext('2d')
    const recorder = new MediaRecorder(canvas.captureStream(15), { mimeType: 'video/webm' })
    const parts = []
    recorder.ondataavailable = (event) => parts.push(event.data)
    const timer = setInterval(() => {
      pen.fillStyle = '#24513f'
      pen.fillRect(0, 0, 640, 360)
      pen.fillStyle = '#fff'
      pen.font = '120px sans-serif'
      pen.fillText('한', 260, 220)
    }, 60)
    recorder.start(200)
    const size = () => parts.reduce((sum, part) => sum + part.size, 0)
    // A busy computer can take several seconds to give the first picture.
    for (let turn = 0; turn < 50 && (turn < 8 || size() < 4000); turn++) {
      await new Promise((done) => setTimeout(done, 200))
    }
    const ended = new Promise((done) => (recorder.onstop = done))
    recorder.stop()
    await ended
    clearInterval(timer)
    canvas.remove()
    const bytes = new Uint8Array(await new Blob(parts).arrayBuffer())
    return btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(''))
  })
  const file = path.join(OUT, 'sample.webm')
  const bytes = Buffer.from(data, 'base64')
  if (bytes.length < 2000) throw new Error(`the test recording is empty (${bytes.length} bytes)`)
  writeFileSync(file, bytes)
  return file
}

async function join(page, token) {
  await open(page, `join/${token}`)
  await page.waitForSelector('main [name=password]')
  const password = makePassword()
  await fill(page, 'password', password)
  if (await page.$('main [name=accept]')) await page.click('main [name=accept]')
  await press(page, 'သိမ်းရန်')
  await page.waitForFunction(() => !window.location.hash.startsWith('#/join'))
  return password
}

async function accountPages() {
  const admin = await app.admin()
  const [staff, teacher, student] = await Promise.all([visitor('my'), visitor('my'), visitor('my')])

  // Staff: sign in with the form, wrong password first.
  const invited = await app.invite(admin, 'staff')
  const staffPassword = await join(staff, invited.token)
  await open(staff, 'login')
  await shot(staff, 'account', 1280)
  await press(staff, 'ထွက်ရန်')
  await staff.waitForSelector('main [name=phone]')
  await inspect(staff, 'my', 'login')
  await shot(staff, 'login', 390)
  await fill(staff, 'phone', invited.phone)
  await fill(staff, 'password', 'wrong-password')
  const before = faults.length
  await press(staff, 'အကောင့်ဝင်ရန်')
  await staff.waitForSelector('.error-note')
  faults.splice(before) // The refused request is logged by Chrome and is expected here.
  await fill(staff, 'password', staffPassword)
  await press(staff, 'အကောင့်ဝင်ရန်')
  await staff.waitForFunction(() => window.location.hash.startsWith('#/staff'))

  // Recruitment: an application becomes an instructor link.
  await open(staff, 'staff/applications')
  await fill(staff, 'name', 'Test Teacher')
  await fill(staff, 'phone', makePhone())
  await fill(staff, 'experience', 'TOPIK 5, two years of teaching')
  await press(staff, 'ပို့ရန်')
  await press(staff, 'လက်ခံရန်')
  await staff.waitForSelector('.invite-link code')
  await inspect(staff, 'my', 'staff/applications')
  await shot(staff, 'staff-applications', 1280)
  const link = await staff.$eval('.invite-link code', (item) => item.textContent)
  await open(teacher, `join/${link.split('/').pop()}`)
  await teacher.waitForSelector('main [name=accept]')
  await inspect(teacher, 'my', 'join')
  await shot(teacher, 'join', 390)
  await join(teacher, link.split('/').pop())

  // The teacher sends a lesson and its video.
  await fill(teacher, 'title', 'ဟန်ဂူးလ် စာလုံးတည်ဆောက်ပုံ')
  await teacher.$eval('main [name=transcript]', (item, text) => (item.value = text), TRANSCRIPT)
  await teacher.click('main [name=rights]')
  await inspect(teacher, 'my', 'studio')
  await shot(teacher, 'studio', 1280)
  await press(teacher, 'ပို့ရန်')
  await teacher.waitForSelector('main input[type=file]')
  await (await teacher.$('main input[type=file]')).uploadFile(video)
  await teacher.waitForSelector('main video')
  const work = await teacher.evaluate(() => window.location.hash.slice(2))

  // Staff make the four materials.
  await open(staff, work)
  await press(staff, 'ပြုလုပ်မှု စတင်ရန်')
  await status(staff, 'ပြုလုပ်နေဆဲ')
  for (let index = 0; index < 4; index++) {
    const area = `.material:nth-of-type(${index + 1})`
    await press(staff, 'AI ဖြင့် ရေးရန်', area)
    await press(staff, 'အတည်ပြုရန်', area)
    if (index < 3) {
      await press(staff, 'PDF ပြုလုပ်ရန်', area)
      await staff.waitForSelector(`${area} a[href^="/api/files/"]`)
    } else await staff.waitForSelector(`${area} .status--approved`)
  }
  await press(staff, 'ဖတ်ပြီး ပြင်ရန်', '.material:nth-of-type(4)')
  await inspect(staff, 'my', 'work')
  await shot(staff, 'work', 1280)
  await shot(staff, 'work-phone', 390)
  await staff.setViewport({ width: 1280, height: 900 })
  const pdfs = await staff.$$eval('.material a[href^="/api/files/"]', (links) => links.map((item) => item.getAttribute('href')))
  for (const [index, href] of pdfs.entries()) {
    const data = await staff.evaluate(async (url) => {
      const bytes = new Uint8Array(await (await fetch(url)).arrayBuffer())
      return btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(''))
    }, href)
    writeFileSync(path.join(OUT, `${['summary', 'handout', 'workbook'][index]}.pdf`), Buffer.from(data, 'base64'))
  }
  await press(staff, 'ထုတ်ဝေရန် အသင့်ဟု သတ်မှတ်ရန်')
  await status(staff, 'ထုတ်ဝေရန် အသင့်')
  await press(staff, 'ထုတ်ဝေရန်')
  await status(staff, 'ထုတ်ဝေပြီး')

  // Staff invite a student, who watches and takes the quiz.
  await open(staff, 'staff/people')
  await fill(staff, 'name', 'Test Student')
  await fill(staff, 'phone', makePhone())
  await press(staff, 'လင့်ခ် ပြုလုပ်ရန်')
  await staff.waitForSelector('.invite-link code')
  await inspect(staff, 'my', 'staff/people')
  await shot(staff, 'staff-people', 1280)
  const studentLink = await staff.$eval('.invite-link code', (item) => item.textContent)
  await join(student, studentLink.split('/').pop())
  await student.waitForSelector('.panel .rows a')
  await inspect(student, 'my', 'learn')
  await student.click('.panel .rows a')
  await student.waitForSelector('main video')
  const played = await student.$eval('main video', async (video) => {
    video.muted = true
    await video.play()
    await new Promise((done) => setTimeout(done, 700))
    return video.currentTime
  })
  if (!(played > 0)) faults.push('the published video did not play')
  await inspect(student, 'my', 'lesson')
  for (const [index, pick] of [0, 1, 2, 3, 1].entries()) {
    await student.click(`.quiz-list > li:nth-child(${index + 1}) .choice:nth-of-type(${pick + 1}) input`)
  }
  await press(student, 'အဖြေစစ်ရန်')
  await student.waitForSelector('.score')
  const score = await student.$eval('.score', (item) => item.textContent)
  if (!score.includes('၄/၅')) faults.push(`unexpected score: ${score}`)
  await shot(student, 'lesson', 1280)
  await shot(student, 'lesson-phone', 390)
  await student.setViewport({ width: 1280, height: 900 })

  // The same screens in the other languages.
  for (const lang of ['en', 'ko']) {
    for (const [page, routes] of [[staff, ['staff/lessons', 'staff/applications', 'staff/people', work, 'login']], [teacher, ['studio', work]], [student, ['learn', 'login']]]) {
      await page.select('.lang select', lang)
      for (const route of routes) {
        await open(page, route)
        await inspect(page, lang, route.split('/')[0])
      }
      await page.setViewport({ width: 1280, height: 900 })
    }
  }
  await shot(staff, 'account-ko', 1280)
  await open(staff, work)
  await shot(staff, 'work-ko', 1280)
  await gone(staff, '.error-note')
}

const started = Date.now()
let video
try {
  // Before the other windows open, because Chrome does not draw windows in the background.
  const studio = await visitor('my')
  video = await makeVideo(studio)
  await studio.close()
  await Promise.all([...LANGS.map(publicPages), ...LANGS.map(dashboard), accountPages()])
} catch (error) {
  faults.push(`stopped: ${error.stack}`)
} finally {
  await browser.close()
  await app.close()
}
console.log(`${checks} screen checks in ${Math.round((Date.now() - started) / 1000)} s, ${faults.length} problems`)
for (const fault of new Set(faults)) console.log(`- ${fault}`)
process.exit(faults.length ? 1 : 0)
