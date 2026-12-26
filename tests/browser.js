/**
 * Opens the real site in Chrome and uses it as a teacher, staff member and student.
 *
 *   npm run dev            (in another window; `npm run api` must be stopped)
 *   npm run test:browser -- [site address] [folder for screenshots] [lessons | site]
 *
 * The last word checks only the video lessons, or everything else. Both can run at the same time.
 *
 * The database is new and temporary. The AI is replaced by a stand-in.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import puppeteer from 'puppeteer-core'
import { printPdf } from '../server/pdf.js'
import { LECTURE_CONTENT } from '../src/data/lectureContent.js'
import { LECTURES } from '../src/data/lectures.js'
import { TRANSCRIPT, makePassword, makePhone, startTestApp } from './helpers.js'

const SITE = process.argv[2] ?? 'http://127.0.0.1:5173'
const OUT = path.resolve(process.argv[3] ?? '.data/screenshots')
const ONLY = process.argv[4]
const CHROME = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const LANGS = ['my', 'en', 'ko']
const WIDTHS = [320, 360, 768, 1101, 1280]
const STUDY = ['plans', 'plans?exam=ielts', 'course/korean-basics', 'course/ged-math', 'teachers', 'free', 'level-test', 'exams', 'exams/ged', 'help', 'course/unknown']
const LECTURE_ROUTES = ['lectures', 'lectures/korean-intro', 'lectures/english-tenses?part=quiz', 'lectures/japanese-this-that?part=test', 'lectures/english-tenses?part=textbook', 'lectures/korean-intro?part=teachers', 'lectures/unknown']
const DEMO = ['', 'courses', 'classroom/enrolled-kor-101', 'quizzes', 'quizzes/quiz-kor-101-hangul', 'quizzes/quiz-kor-101-hangul/take']
const DASHBOARD = ['dashboard', 'dashboard/courses', 'dashboard/schedule', 'dashboard/notes', 'dashboard/settings']

mkdirSync(OUT, { recursive: true })
const faults = []
let checks = 0
const app = await startTestApp({ port: ONLY === 'lessons' ? 5211 : 5210, printPdf })
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true })

/** A separate visitor with their own cookies and language. */
async function visitor(lang) {
  const context = await browser.createBrowserContext()
  const page = await context.newPage()
  page.setDefaultTimeout(15000)
  // A click must not land on a page that is still gliding to its place.
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }])
  page.on('pageerror', (error) => faults.push(`script error: ${error.message}`))
  page.on('console', (message) => message.type() === 'error' && faults.push(`console: ${message.text()} ${page.url()}`))
  page.on('request', (request) => {
    const url = new URL(request.url())
    if (url.protocol.startsWith('http') && url.host !== new URL(SITE).host) faults.push(`external request: ${url.host}`)
  })
  await page.evaluateOnNewDocument((value) => localStorage.setItem('eduplatform-lang', value), lang)
  await page.setViewport({ width: 1280, height: 900 })
  await page.goto(SITE, { waitUntil: 'networkidle0' })
  await page.waitForSelector('h1')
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
      const header = document.querySelector('.navbar')
      if (header && header.offsetHeight > 80) problems.push(`menu takes two rows: ${header.offsetHeight}px`)
      const links = document.querySelector('.navbar__links')
      if (links?.offsetWidth && links.getBoundingClientRect().right > document.querySelector('.navbar__actions').getBoundingClientRect().left) problems.push('menu overlaps the buttons')
      const bar = document.querySelector('.navbar__inner')
      if (bar && bar.scrollWidth > bar.clientWidth) problems.push('menu is wider than the page')
      const headings = [...document.querySelectorAll('h1')].filter((item) => item.checkVisibility())
      if (headings.length !== 1) problems.push(`${headings.length} h1`)
      if (document.documentElement.lang !== code) problems.push('wrong page language')
      for (const item of document.querySelectorAll(':is(.study, .dashboard) :is(a.button, button, input:not([type=checkbox],[type=radio]), select), .navbar :is(a, button, select), .dash-sidebar a')) {
        const box = item.getBoundingClientRect()
        if (box.width && box.height < 43.5) problems.push(`small target ${Math.round(box.height)}px: ${item.textContent.slice(0, 30)}`)
      }
      for (const item of document.querySelectorAll(':is(.study, .dashboard, .navbar) :is(h1,h2,h3,button,a,strong,dt,dd,span)')) {
        if (item.children.length === 0 && item.scrollWidth > item.clientWidth + 2 && getComputedStyle(item).display !== 'inline' && !item.closest('[aria-hidden]') && !item.classList.contains('sr-only')) problems.push(`text cut: ${item.textContent.slice(0, 30)}`)
      }
      return problems
    }, lang)
    for (const problem of new Set(found)) faults.push(`${lang} ${width}px /${name}: ${problem}`)
  }
}

const shot = async (page, name, width, fullPage = true) => {
  await page.setViewport({ width, height: width < 600 ? 780 : 860 })
  await settle(page)
  await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage })
}

async function publicPages(lang, routes) {
  const page = await visitor(lang)
  for (const route of routes) {
    await open(page, route)
    await inspect(page, lang, route)
    if (route === '') {
      await shot(page, `home-${lang}-phone`, 390)
      await shot(page, `home-${lang}-desktop`, 1280)
    }
  }
}

/** The dashboard demo: every part, the subject filter, the lesson window, saved marks and the reset. */
async function dashboard(lang) {
  const page = await visitor(lang)
  const expect = (right, text) => right || faults.push(`${lang} dashboard: ${text}`)
  for (const route of DASHBOARD) {
    await open(page, route)
    await inspect(page, lang, route)
    await shot(page, `${route.replace('/', '-')}-${lang}`, 1280)
  }
  await page.setViewport({ width: 1280, height: 900 })
  const part = async (number, selector) => {
    await page.click(`.dash-sidebar li:nth-child(${number}) a`)
    await page.waitForSelector(selector)
  }
  const stats = () => page.$$eval('.dashboard__stat dd', (items) => items.map((item) => item.textContent).join())
  await part(1, '.dashboard__stats')
  const before = await stats()
  for (const [index, count] of [[2, 1], [3, 1], [4, 2], [1, 4]]) {
    await page.click(`.dashboard__filter:nth-child(${index})`)
    expect((await page.$$('.dashboard__course')).length === count, `the subject filter ${index} shows the wrong courses`)
  }
  await page.click('.dashboard__course button')
  await page.waitForSelector('dialog[open]')
  await inspect(page, lang, 'dashboard lesson window')
  await page.setViewport({ width: 1280, height: 900 })
  await page.click('.lesson-modal__item:nth-child(4) button')
  await page.keyboard.press('Escape')
  await gone(page, 'dialog')
  await page.click('.dashboard__task input')
  const after = await stats()
  expect(after !== before, 'marking a lesson changed nothing')
  await page.reload({ waitUntil: 'networkidle0' })
  await page.waitForSelector('.dashboard__stats')
  expect((await stats()) === after, 'the marks were lost after a reload')
  await part(6, '.dashboard__reset button')
  await page.click('.dashboard__reset button')
  await part(1, '.dashboard__stats')
  expect((await stats()) === before, 'the reset did not restore the marks')
}

/** A video lesson: the video with captions, the short report, the quiz, the timed test and the files. */
async function lectureFlow(lang) {
  const page = await visitor(lang)
  const expect = (right, text) => right || faults.push(`${lang} video lesson: ${text}`)
  for (const route of LECTURE_ROUTES) {
    await open(page, route)
    await inspect(page, lang, route)
    await shot(page, `${route.replace(/[/?=]/g, '-')}-${lang}`, 1280)
  }
  await open(page, 'lectures')
  await shot(page, `lectures-${lang}-phone`, 390)
  const part = async (number) => {
    await page.click(`.lecture__parts a:nth-child(${number})`)
    await page.waitForSelector(`.lecture__part:nth-of-type(${number}):not([hidden])`)
  }
  for (const { id } of LECTURES) {
    const { quiz, test } = LECTURE_CONTENT[id]
    await open(page, `lectures/${id}`)
    await page.setViewport({ width: 1280, height: 900 })
    const video = await page.evaluate(async () => {
      const item = document.querySelector('video')
      item.muted = true
      await item.play()
      await new Promise((done) => item.addEventListener('timeupdate', done, { once: true }))
      const cues = item.textTracks[0].cues?.length
      item.currentTime = 9
      await new Promise((done) => item.addEventListener('seeked', done, { once: true }))
      item.pause()
      return { length: Math.round(item.duration), cues, shown: item.textTracks[0].mode, lang: item.textTracks[0].language }
    })
    expect(video.length === 42 && video.cues === 7 && video.shown === 'showing' && video.lang === lang, `${id}: ${JSON.stringify(video)}`)
    if (id === LECTURES[LANGS.indexOf(lang)].id) await shot(page, `lecture-video-${lang}`, 1280, false)
    const files = await page.$$eval('.lecture a[href$=".pdf"]', async (links) =>
      Promise.all(links.map(async ({ href }) => ({ href, head: (await (await fetch(href)).text()).slice(0, 5) }))))
    expect(files.length === 5 && files.every((file) => file.head === '%PDF-' && file.href.endsWith(`-${lang}.pdf`)), `${id}: wrong files`)

    // Each language answers the questions of another lesson.
    if (id !== LECTURES[LANGS.indexOf(lang)].id) continue

    // The quiz: the first answer is wrong, the others are right.
    await part(2)
    for (const [index, item] of quiz.entries()) {
      const pick = index === 0 ? (item.answer + 1) % 4 : item.answer
      await page.waitForSelector('.lecture-quiz .options button:not(:disabled)')
      await page.click(`.lecture-quiz .options button:nth-child(${pick + 1})`)
      await page.waitForSelector('.lecture-quiz__why p')
      expect((await page.$$('.options .is-right')).length === 1 && (await page.$$('.options .is-wrong')).length === (index === 0 ? 1 : 0), `${id}: wrong colours in the quiz`)
      if (index === 0) await shot(page, `lecture-quiz-${lang}`, 390, false)
      await page.setViewport({ width: 1280, height: 900 })
      await page.click('.lecture-quiz > .button')
    }
    const digits = (selector) => page.$eval(selector, (item) => item.textContent.replace(/[၀-၉]/g, (digit) => '၀၁၂၃၄၅၆၇၈၉'.indexOf(digit)))
    expect((await digits('.lecture__part:not([hidden]) .result h3')).includes('3 / 4'), `${id}: wrong quiz score`)

    // The test: two answers are missing. Looking at another part keeps the answers.
    await part(3)
    await page.click('.lecture__part:not([hidden]) .button')
    for (const [index, item] of test.slice(0, 6).entries()) {
      await page.click(`.lecture-test fieldset:nth-of-type(${index + 1}) label:nth-of-type(${item.answer + 1})`)
    }
    await inspect(page, lang, 'running lesson test')
    await shot(page, `lecture-test-${lang}`, 390, false)
    await page.setViewport({ width: 1280, height: 900 })
    await part(1)
    await part(3)
    expect((await page.$$('.lecture-test input:checked')).length === 6, `${id}: the test lost its answers`)
    await page.click('.lecture-test > .button')
    expect((await digits('.lecture__part:not([hidden]) .result h3')).includes('75% (6 / 8)'), `${id}: wrong test score`)
    expect((await page.$$('.lecture-test__review .is-wrong')).length === 2, `${id}: wrong review`)
    await inspect(page, lang, 'finished lesson test')
  }

  // Time that runs out hands the test in, here in the last lesson.
  await open(page, `lectures/${LECTURES[2].id}?part=test`)
  // Printing asks the browser for the right file.
  await page.setViewport({ width: 1280, height: 900 })
  await page.click('.lecture__part:not([hidden]) .button')
  await page.waitForSelector('.lecture-test')
  await page.evaluate(() => {
    const now = Date.now
    Date.now = () => now() + 9 * 60_000
  })
  await page.waitForSelector('.lecture-test__review')
  await part(4)
  await page.click('.lecture__part:not([hidden]) .lecture__print')
  await page.waitForSelector(`.print-frame[src$="textbook-${lang}.pdf"]`)
}

/** The phone menu, the footer links, the classroom and one practice quiz. */
async function demoFlow() {
  const page = await visitor('en')
  await page.setViewport({ width: 390, height: 780 })
  await page.click('.navbar__menu-toggle')
  await page.click('.navbar__mobile-links a[href="#/dashboard"]')
  await gone(page, '.navbar__mobile-drawer')
  await page.waitForSelector('.dashboard h1')
  await page.$eval('footer a[href="#/free"]', (item) => item.click())
  await page.waitForSelector('.study h1')
  await page.setViewport({ width: 1280, height: 900 })

  // A lesson finished in the classroom counts on the dashboard.
  const done = () => page.$eval('.dashboard__stat:nth-child(2) dd', (item) => Number(item.textContent))
  await open(page, 'dashboard')
  const before = await done()
  await page.click('.dashboard__next')
  await page.waitForSelector('.classroom-main')
  await page.waitForFunction(() => document.querySelector('.classroom-main video')?.duration > 1)
  await clickText(page, /mark.*(complete|done)/i)
  await open(page, 'dashboard')
  if ((await done()) !== before + 1) faults.push('a lesson finished in the classroom is missing on the dashboard')

  await open(page, 'quizzes/quiz-kor-101-hangul/take')
  if (await page.$('.navbar')) faults.push('the site menu shows during a timed quiz')
  await page.click('.quiz-option:nth-child(2)')

  // The clock follows real time, also when the tab was asleep, and leaving keeps the answers.
  const left = () => page.$eval('.quiz-timer', (item) => item.textContent.trim().split(':').reduce((sum, part) => sum * 60 + Number(part), 0))
  const sleep = (minutes) => page.evaluate((ms) => {
    const now = Date.now
    Date.now = () => now() + ms
  }, minutes * 60000)
  const start = await left()
  await sleep(2)
  await page.waitForFunction((limit) => document.querySelector('.quiz-timer').textContent.trim().split(':').reduce((sum, part) => sum * 60 + Number(part), 0) < limit, {}, start - 110)
  await clickText(page, /^exit$/i)
  await clickText(page, /^continue quiz$/i)
  await page.waitForSelector('.quiz-option')
  if (!(await page.$('.quiz-option:nth-child(2)[aria-checked=true]'))) faults.push('leaving the quiz lost the answers')
  if ((await left()) > start - 110) faults.push('leaving the quiz stopped the clock')

  // Escape closes the question and gives the focus back.
  await clickText(page, /^submit quiz$/i)
  await page.waitForSelector('dialog[open]')
  await page.keyboard.press('Escape')
  await gone(page, 'dialog')
  if (!(await page.evaluate(() => /submit quiz/i.test(document.activeElement.textContent) && document.activeElement !== document.body))) faults.push('the focus was lost after the quiz question')
  await clickText(page, /^submit quiz$/i)
  await clickText(page, /confirm & submit/i)
  await page.waitForFunction(() => window.location.hash.includes('/result/'))
  await page.reload({ waitUntil: 'networkidle0' })
  if (!(await page.evaluate(() => document.body.innerText)).includes('Total Score')) faults.push('the quiz result was lost after a reload')
  await page.goBack()
  await page.waitForSelector('h1')
  if (await page.$('.quiz-taking')) faults.push('going back from the result starts the quiz again')

  // When the time is over the answers are handed in.
  await open(page, 'quizzes/quiz-kor-101-hangul/take')
  await sleep(600)
  await page.waitForFunction(() => window.location.hash.includes('/result/'))

  // A course preview is a real window, and a popular topic also searches after a subject was chosen.
  await open(page, 'courses')
  await page.click('.catalog-card button')
  await page.waitForSelector('dialog[open]')
  await inspect(page, 'en', 'course preview')
  await page.setViewport({ width: 1280, height: 900 })
  await page.keyboard.press('Escape')
  await gone(page, 'dialog')
  await open(page, '')
  for (let topic = 1; topic <= (await page.$$('.hero__topic-chip')).length; topic++) {
    await page.$eval('.category-card', (item) => item.click())
    await page.$eval(`.hero__topic-chip:nth-child(${topic})`, (item) => item.click())
    await settle(page)
    if (!(await page.$('#courses .course-card'))) faults.push(`popular topic ${topic} finds nothing`)
  }

  // Old and broken addresses still open a page.
  for (const route of ['courses?exam=ielts', 'classroom/%zz', 'quizzes/none', 'nothing']) await open(page, route)
}

async function clickText(page, pattern) {
  const handle = await page.waitForFunction(
    (source, flags) => [...document.querySelectorAll('button')].find((item) => new RegExp(source, flags).test(item.textContent.trim()) && !item.disabled && item.checkVisibility()),
    {}, pattern.source, pattern.flags,
  )
  await handle.asElement().click()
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

/** Without a database the two forms can be looked at, and nothing typed is sent. */
async function closedFlow(lang) {
  const page = await visitor(lang)
  const sent = []
  await page.setRequestInterception(true)
  page.on('request', (request) => {
    if (!new URL(request.url()).pathname.startsWith('/api/')) return request.continue()
    sent.push(request.method())
    // Not JSON, as on a host that has only the pages.
    return request.respond({ status: 200, contentType: 'text/plain', body: '-' })
  })
  await page.reload({ waitUntil: 'networkidle0' })
  await page.click('.navbar__actions a[href="#/register"]')
  for (const name of ['register', 'login']) {
    await open(page, name)
    await page.waitForSelector('main .error-note')
    await inspect(page, lang, `${name} while closed`)
    await shot(page, `closed-${name}-${lang}`, 1280)
    await page.setViewport({ width: 1280, height: 900 })
    await fill(page, 'phone', '09000000000')
    await fill(page, 'password', makePassword())
    await page.keyboard.press('Enter')
    if (!(await page.$eval('main form > .button', (item) => item.disabled))) faults.push(`${lang} ${name}: can be sent while closed`)
  }
  if (sent.includes('POST')) faults.push(`${lang}: a closed form was sent`)
}

/** A student registers alone, signs out, and signs in again from a page that asked for it. */
async function registerFlow(lang) {
  const page = await visitor(lang)
  const expect = (right, text) => right || faults.push(`${lang} register: ${text}`)
  const submit = () => page.click('main form .button')
  await page.click('.navbar__actions a[href="#/register"]')
  await page.waitForSelector('main [name=again]')
  await inspect(page, lang, 'register')
  await shot(page, `register-${lang}`, 1280)
  await shot(page, `register-${lang}-phone`, 390)
  await page.setViewport({ width: 1280, height: 900 })

  const phone = makePhone().slice(1)
  const password = makePassword()
  await fill(page, 'name', 'Test Student')
  await fill(page, 'phone', phone)
  await fill(page, 'password', password)
  await fill(page, 'again', `${password}x`)
  await submit()
  expect(!(await page.$('.error-note')), 'the notice can be skipped')
  await page.click('main [name=accept]')
  await submit()
  await page.waitForSelector('.error-note')
  expect((await page.$eval('main [name=phone]', (item) => item.value)) === phone, 'a mistake empties the form')
  await page.click('.password button')
  expect((await page.$eval('main [name=password]', (item) => item.type)) === 'text', 'the password cannot be shown')
  await fill(page, 'again', password)
  await submit()
  await page.waitForFunction(() => window.location.hash === '#/learn' && document.querySelector('.empty'))
  await inspect(page, lang, 'learn without courses')
  await shot(page, `learn-new-${lang}`, 1280)
  expect(!(await page.$('.navbar a[href="#/register"]')), 'the menu still says register')

  await open(page, 'register')
  await page.waitForSelector('main [name=current]') // Signed in, so there is no second form.
  await page.click('.actions .button--quiet')
  await page.waitForSelector('main [name=again]')
  await open(page, 'learn')
  await page.click('main a.button')
  await page.waitForSelector('.entry-tabs')
  await inspect(page, lang, 'login')
  await shot(page, `login-${lang}`, 1280)
  await page.setViewport({ width: 1280, height: 900 })
  await fill(page, 'phone', phone)
  await fill(page, 'password', password)
  await submit()
  await page.waitForFunction(() => window.location.hash === '#/learn' && document.querySelector('.empty'))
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
  if (await teacher.$eval('main input[type=file]', (item) => item.value)) faults.push('the same file cannot be chosen again')
  const work = await teacher.evaluate(() => window.location.hash.slice(2))

  // Staff make the four materials.
  await open(staff, work)
  await press(staff, 'ပြုလုပ်မှု စတင်ရန်')
  await status(staff, 'ပြုလုပ်နေဆဲ')
  for (let index = 0; index < 4; index++) {
    const area = `.material:nth-of-type(${index + 1})`
    await press(staff, 'AI နဲ့ ရေးရန်', area)
    await press(staff, 'အတည်ပြုရန်', area)
    if (index < 3) {
      await press(staff, 'PDF ပြုလုပ်ရန်', area)
      await staff.waitForSelector(`${area} a[href^="/api/files/"]`)
    } else await staff.waitForSelector(`${area} .status--approved`)
  }
  await press(staff, 'ဖတ်ပြီး ပြင်ရန်', '.material:nth-of-type(4)')
  // Changing the language of the screen must not throw away what was typed.
  await staff.type('.material:nth-of-type(4) .editor textarea', 'KEEP')
  await staff.select('.navbar__lang', 'en')
  await settle(staff)
  if (!(await staff.$eval('.material:nth-of-type(4) .editor textarea', (item) => item.value)).includes('KEEP')) faults.push('changing the language lost an unsaved edit')
  await staff.select('.navbar__lang', 'my')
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
  await fill(staff, 'position', '3')
  await press(staff, 'ထုတ်ဝေရန်')
  await status(staff, 'ထုတ်ဝေပြီး')
  await press(staff, 'ထုတ်ဝေမှု ရပ်ရန်')
  await status(staff, 'ထုတ်ဝေမှု ရပ်ထားပါတယ်')
  const position = await staff.$eval('main [name=position]', (item) => item.value)
  if (position !== '3') faults.push(`publishing again forgot the lesson order: ${position}`)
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
  // A new link must not say "Copied" because the one before it was.
  await staff.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: { writeText: async () => {} } }))
  await press(staff, 'လင့်ခ်ကူးရန်')
  await staff.waitForFunction(() => document.querySelector('.invite-link button').textContent.replaceAll('\u2060', '') === 'ကူးပြီးပါပြီ')
  await fill(staff, 'name', 'Second Student')
  await fill(staff, 'phone', makePhone())
  await press(staff, 'လင့်ခ် ပြုလုပ်ရန်')
  await staff.waitForFunction((old) => document.querySelector('.invite-link code').textContent !== old, {}, studentLink)
  if ((await staff.$eval('.invite-link button', (item) => item.textContent.replaceAll('\u2060', ''))) !== 'လင့်ခ်ကူးရန်') faults.push('a new link says it was already copied')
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
  const best = await student.$$eval('.panel .small', (items) => items.map((item) => item.textContent).join())
  if (!best.includes('အကောင်းဆုံး ရမှတ်: ၄/၅')) faults.push('the best score was not updated after the quiz')
  await shot(student, 'lesson', 1280)
  await shot(student, 'lesson-phone', 390)
  await student.setViewport({ width: 1280, height: 900 })

  // A lost connection must not look like being signed out.
  const { identifier } = await student.evaluateOnNewDocument(() => {
    const real = window.fetch
    window.connected = false
    window.fetch = (url, options) => (url === '/api/me' && !window.connected ? Promise.reject(new TypeError('cut')) : real(url, options))
  })
  await open(student, 'learn') // Finished first: a request cut by the reload would never count as done.
  await student.reload({ waitUntil: 'networkidle0' })
  await student.waitForSelector('.error-note')
  await student.removeScriptToEvaluateOnNewDocument(identifier)
  await student.evaluate(() => (window.connected = true))
  await press(student, 'ထပ်ကြိုးစားရန်')
  await student.waitForSelector('.panel .rows a')

  // The same screens in the other languages.
  for (const lang of ['en', 'ko']) {
    for (const [page, routes] of [[staff, ['staff/lessons', 'staff/applications', 'staff/people', work, 'login']], [teacher, ['studio', work]], [student, ['learn', 'login']]]) {
      await page.select('.navbar__lang', lang)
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
  if (ONLY !== 'lessons') {
    // Before the other windows open, because Chrome does not draw windows in the background.
    const studio = await visitor('my')
    video = await makeVideo(studio)
    await studio.close()
  }
  const lessons = () => LANGS.map(lectureFlow)
  const site = () => [
    ...LANGS.map((lang) => publicPages(lang, STUDY)),
    ...LANGS.map((lang) => publicPages(lang, DEMO)),
    ...LANGS.map(dashboard),
    demoFlow(),
    accountPages(),
    ...LANGS.map(registerFlow),
    ...LANGS.map(closedFlow),
  ]
  await Promise.all([...(ONLY === 'site' ? [] : lessons()), ...(ONLY === 'lessons' ? [] : site())])
} catch (error) {
  faults.push(`stopped: ${error.stack}`)
} finally {
  await browser.close()
  await app.close()
}
console.log(`${checks} screen checks in ${Math.round((Date.now() - started) / 1000)} s, ${faults.length} problems`)
for (const fault of new Set(faults)) console.log(`- ${fault}`)
process.exit(faults.length ? 1 : 0)
