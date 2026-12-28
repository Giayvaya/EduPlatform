/**
 * Opens the real site in Chrome and uses it as a teacher, staff member and student.
 *
 *   npm run dev            (in another window; `npm run api` must be stopped)
 *   npm run test:browser -- [site address] [folder for screenshots] [parts, such as buying,account]
 *
 * The database is new and temporary. The AI is replaced by a stand-in.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import puppeteer from 'puppeteer-core'
import { makeBook } from '../server/books.js'
import { printPdf } from '../server/pdf.js'
import { addSamples } from '../server/samples.js'
import { TRANSCRIPT, makeEmail, makePassword, makePhone, startTestApp } from './helpers.js'

const SITE = process.argv[2] ?? 'http://127.0.0.1:5173'
const OUT = path.resolve(process.argv[3] ?? '.data/screenshots')
const ONLY = process.argv[4]?.split(',')
const CHROME = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const LANGS = ['my', 'en', 'ko']
const WIDTHS = [320, 360, 768, 1101, 1280]
const STUDY = ['courses?exam=ielts', 'courses/sample-topik-1', 'courses/sample-igcse-maths', 'level-test', 'exams', 'exams/ged', 'help']
const DEMO = ['', 'courses', 'courses/teacher/sample-teacher-a', 'courses/sample-first-korean', 'courses/sample-first-korean/buy', 'classroom/enrolled-kor-101', 'classroom/none', 'quizzes/quiz-kor-101-hangul', 'quizzes/quiz-kor-101-hangul/take', 'quizzes/none']
const ROOM = 'dashboard/course/enrolled-ielts-201'
const DASHBOARD = ['dashboard', 'dashboard/schedule', 'dashboard/settings', ROOM, `${ROOM}/quizzes`, `${ROOM}/files`, `${ROOM}/notes`, `${ROOM}/questions`]

mkdirSync(OUT, { recursive: true })
const faults = []
let checks = 0
const app = await startTestApp({ port: 5210, printPdf })
await addSamples(app.db)
await app.db.query("INSERT INTO users (email, display_name, role, password_hash) VALUES ('taken@example.com', 'Someone', 'student', 'scrypt$x')")
await makeBook({ db: app.db, storage: app.storage, printPdf }, 'sample-ielts-grammar')
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true })

/** A separate visitor with their own cookies and language. */
async function visitor(lang) {
  const context = await browser.createBrowserContext()
  const page = await context.newPage()
  page.setDefaultTimeout(15000)
  page.loading = new Set()
  page.on('request', (request) => {
    if (request.isNavigationRequest() && request.frame() === page.mainFrame()) page.loading.clear()
    page.loading.add(request)
  })
  for (const kind of ['requestfinished', 'requestfailed']) page.on(kind, (request) => page.loading.delete(request))
  page.on('pageerror', (error) => faults.push(`script error: ${error.stack?.split('\n').slice(0, 4).join(' ')} ${page.url()}`))
  const refused = /status of (400|401|403|409|410)/ // Logged by Chrome; `refusals` marks a window where they are part of the test.
  page.on('console', (message) => message.type() === 'error' && !(page.refusals && refused.test(message.text())) && faults.push(`console: ${message.text()} ${page.url()}`))
  page.on('request', (request) => {
    const url = new URL(request.url())
    if (url.protocol.startsWith('http') && url.host !== new URL(SITE).host) faults.push(`external request: ${url.host}`)
  })
  await page.evaluateOnNewDocument((value) => localStorage.setItem('eduplatform-lang', value), lang)
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]) // A page that glides moves its buttons away from a click.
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

/** Waits until nothing has been loading for a moment. Videos and the tab icon do not count: Chrome never says that a reload has cut them off. */
async function rest(page, route) {
  const end = Date.now() + 15000
  for (let since = Date.now(); Date.now() - since < 120; await new Promise((done) => setTimeout(done, 20))) {
    const open = [...page.loading].filter((request) => !['media', 'other'].includes(request.resourceType()))
    if (open.length > 0) since = Date.now()
    if (Date.now() > end) throw new Error(`still loading at ${route}: ${open.map((request) => request.url())}`)
  }
}

async function open(page, route) {
  await page.evaluate((hash) => (window.location.hash = hash), `#/${route}`)
  await rest(page, route)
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
      const headings = [...document.querySelectorAll('h1')].filter((item) => item.checkVisibility())
      if (headings.length !== 1) problems.push(`${headings.length} h1`)
      if (document.documentElement.lang !== code) problems.push('wrong page language')
      const hole = document.body.innerText.match(/\{[^}\n]*\}|\bundefined\b|\bNaN\b/)
      if (hole) problems.push(`a value is missing: ${hole[0]}`)
      for (const item of document.querySelectorAll(':is(.study, .dashboard) :is(a.button, a.btn, button, input:not([type=checkbox],[type=radio]), select), .navbar :is(a, button, select), .dash-sidebar a')) {
        const box = item.getBoundingClientRect()
        if (box.width && box.height < 43.5) problems.push(`small target ${Math.round(box.height)}px: ${item.textContent.slice(0, 30)}`)
      }
      for (const item of document.querySelectorAll(':is(.study, .dashboard, .navbar) :is(h1,h2,h3,button,a,strong,dt,dd,span)')) {
        if (item.children.length === 0 && item.scrollWidth > item.clientWidth + 2 && getComputedStyle(item).display !== 'inline' && !item.closest('[aria-hidden]') && !item.classList.contains('sr-only')) problems.push(`text cut: ${item.textContent.slice(0, 30)}`)
      }
      // The text of a button must stand out from its background.
      const light = (colour) => {
        const [r, g, b] = colour.match(/[\d.]+/g).map((value) => (value / 255 <= 0.03928 ? value / 255 / 12.92 : ((value / 255 + 0.055) / 1.055) ** 2.4))
        return 0.2126 * r + 0.7152 * g + 0.0722 * b
      }
      for (const item of document.querySelectorAll('button, a.btn, a.button')) {
        const { color, backgroundColor } = getComputedStyle(item)
        if (item.disabled || !item.textContent.trim() || !item.checkVisibility() || !backgroundColor.startsWith('rgb(') || !color.startsWith('rgb(')) continue
        const [low, high] = [light(color), light(backgroundColor)].sort((a, b) => a - b)
        if ((high + 0.05) / (low + 0.05) < 4.5) problems.push(`button hard to read: ${item.textContent.slice(0, 30)}`)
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
    if (route.startsWith('courses')) {
      await shot(page, `${route.replace(/[/?=]/g, '-')}-${lang}-phone`, 390)
      await shot(page, `${route.replace(/[/?=]/g, '-')}-${lang}-desktop`, 1280)
    }
  }
}

/** The dashboard demo: every part, the subject filter, the way into a course and back, saved marks and the reset. */
async function dashboard(lang) {
  const page = await visitor(lang)
  const expect = (right, text) => right || faults.push(`${lang} dashboard: ${text}`)
  for (const route of DASHBOARD) {
    await open(page, route)
    await inspect(page, lang, route)
    await shot(page, `${route.replaceAll('/', '-')}-${lang}`, 1280)
  }
  await page.setViewport({ width: 1280, height: 900 })
  const part = async (number, selector) => {
    await page.click(`.dash-sidebar li:nth-child(${number}) a`)
    await page.waitForSelector(selector)
  }
  await open(page, 'dashboard')
  await page.waitForSelector('.my-card')
  for (const [index, count] of [[2, 1], [3, 1], [4, 2], [1, 4]]) {
    await page.click(`.dashboard__filter:nth-child(${index})`)
    expect((await page.$$('.my-card')).length === count, `the subject filter ${index} shows the wrong courses`)
  }

  // A course opens its own parts, and the link above the title leads back to the courses.
  await page.click('.my-card')
  await page.waitForSelector('.resume')
  for (const [number, end] of [[2, '/quizzes'], [3, '/files'], [4, '/notes'], [1, '']]) {
    await part(number, '.dashboard__panel li')
    const hash = await page.evaluate(() => window.location.hash)
    expect(hash.split('/').slice(4).join('/') === end.slice(1), `part ${number} of the course has the address ${hash}`)
  }

  // A question stays after a reload, can be found under "mine", and can be deleted.
  await part(5, '.qna')
  const count = () => page.$$eval('.qna', (items) => items.length)
  const samples = await count()
  await page.type('.qna-form textarea', '   ')
  await page.click('.qna-form .btn')
  expect((await count()) === samples, 'an empty question was posted')
  await page.type('.qna-form textarea', 'Question <b>1</b>')
  await part(4, '.dashboard__panel li')
  await part(5, '.qna')
  expect((await page.$eval('.qna-form textarea', (item) => item.value)) === 'Question <b>1</b>', 'the text was lost after looking at another part')
  await page.click('.qna-form .btn')
  await page.waitForFunction((before) => document.querySelectorAll('.qna').length === before + 1, {}, samples)
  await page.reload({ waitUntil: 'networkidle0' })
  await page.waitForSelector('.qna')
  expect((await page.$eval('.qna .qna__text', (item) => item.textContent)) === 'Question <b>1</b>', 'the question was lost after a reload')
  await page.click('.qna__filters button:nth-child(2)')
  expect((await count()) < samples + 1 && (await count()) >= 1, 'the filter for the own questions does nothing')
  await page.click('.qna .btn-secondary')
  await page.click('.qna__filters button:nth-child(1)')
  await page.waitForFunction((before) => document.querySelectorAll('.qna').length === before, {}, samples)
  await page.type('.qna-form textarea', 'Question 2')
  await page.click('.qna-form .btn')
  await page.waitForFunction(() => document.querySelector('.qna-form [role=status]').textContent)
  expect((await page.$eval('.qna-form textarea', (item) => item.value)) === '', 'the sent question is still in the form')
  await page.click('.qna .btn-secondary')
  await page.waitForFunction((before) => document.querySelectorAll('.qna').length === before, {}, samples)
  expect(await page.evaluate(() => !document.querySelector('.qna-form [role=status]').textContent && document.activeElement.matches('.qna__head h2')), 'after deleting, the old message or no focus is left')

  await page.click('.dashboard__back')
  await page.waitForSelector('.my-card')

  const tasks = () => page.$$eval('.dashboard__task input', (items) => items.map((item) => item.checked).join())
  await part(2, '.dashboard__task')
  const before = await tasks()
  await page.click('.dashboard__task input')
  const after = await tasks()
  expect(after !== before, 'marking a task changed nothing')
  await page.reload({ waitUntil: 'networkidle0' })
  await page.waitForSelector('.dashboard__task')
  expect((await tasks()) === after, 'the marks were lost after a reload')
  await part(3, '.dashboard__reset button')
  await page.click('.dashboard__reset button')
  await part(2, '.dashboard__task')
  expect((await tasks()) === before, 'the reset did not restore the marks')
}

/** The phone menu, the footer links, the classroom and one practice quiz. */
async function demoFlow() {
  const page = await visitor('en')
  await page.setViewport({ width: 390, height: 780 })
  await page.click('.navbar__menu-toggle')
  await page.waitForSelector('.navbar__mobile-drawer')
  await page.keyboard.press('Escape')
  await gone(page, '.navbar__mobile-drawer')
  await page.click('.navbar__menu-toggle')
  await page.click('.navbar__mobile-links a[href="#/dashboard"]')
  await gone(page, '.navbar__mobile-drawer')
  await page.waitForSelector('.dashboard h1')
  await page.$eval('footer a[href="#/level-test"]', (item) => item.click())
  await page.waitForSelector('.study h1')
  await page.setViewport({ width: 1280, height: 900 })

  // A lesson finished in the classroom counts on the dashboard.
  const done = () => page.$$eval('.room-row__mark--done', (items) => items.length)
  await open(page, ROOM)
  const before = await done()
  await page.click('.resume')
  await page.waitForSelector('.classroom-main')
  await page.waitForFunction(() => document.querySelector('.classroom-main video')?.duration > 1)
  await clickText(page, /mark.*(complete|done)/i)
  await page.type('#lesson-note-input', 'from the classroom')
  await clickText(page, /^save note$/i)
  await open(page, `${ROOM}/notes`)
  if (!(await page.$$eval('.dashboard__own', (items) => items.some((item) => item.textContent === 'from the classroom')))) faults.push('a note from the classroom is missing on the dashboard')
  await open(page, ROOM)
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
  await clickText(page, /^continue the quiz$/i)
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
  await clickText(page, /^submit$/i)
  await page.waitForFunction(() => window.location.hash.includes('/result/'))
  await page.reload({ waitUntil: 'networkidle0' })
  if (!(await page.evaluate(() => document.body.innerText)).includes('Total score')) faults.push('the quiz result was lost after a reload')
  await page.goBack()
  await page.waitForSelector('h1')
  if (await page.$('.quiz-taking')) faults.push('going back from the result starts the quiz again')
  await page.goBack()
  await page.waitForSelector('h1')
  if (await page.$('.quiz-taking')) faults.push('going back twice from the result starts the quiz again')

  // When the time is over the answers are handed in.
  await open(page, 'quizzes/quiz-kor-101-hangul/take')
  await sleep(600)
  await page.waitForFunction(() => window.location.hash.includes('/result/'))

  // The arrow keys choose an option. A test with one attempt is handed in when its time ran out, also while nobody was there.
  await open(page, 'quizzes/quiz-igcse-201-sciences')
  await clickText(page, /^start the quiz$/i)
  await page.waitForSelector('.quiz-option')
  await page.focus('.quiz-option')
  await page.keyboard.press('ArrowDown')
  await page.waitForSelector('.quiz-option:nth-child(2)[aria-checked=true]:focus')
  await clickText(page, /^exit$/i)
  await sleep(600)
  await clickText(page, /^continue the quiz$/i)
  await page.waitForFunction(() => window.location.hash.includes('/result/'))

  await courseFlow(page)

  // The home page shows courses of the one list, and its topics, subjects and search open that list.
  await open(page, '')
  await page.waitForSelector('#courses .catalog-card')
  if ((await page.$$('#courses .catalog-card')).length !== 3) faults.push('the home page does not show one course of each subject')
  const ways = await page.$$eval('.hero__topic-chip, .category-card', (items) => items.map((item) => item.getAttribute('href')))
  if (ways.length !== 8) faults.push(`the home page has ${ways.length} topics and subjects`)
  for (const way of ways) {
    await open(page, way.slice(2))
    const shown = (await page.$$('.catalog-card')).length
    if (shown === 0 || shown === 6) faults.push(`${way} shows ${shown} courses`)
  }
  await open(page, '')
  await page.type('.hero__search-input', 'igcse')
  await page.keyboard.press('Enter')
  await page.waitForFunction(() => document.querySelectorAll('.courses-page .catalog-card').length === 1)

  // Back from a course finds the search again.
  await page.click('.courses-page .catalog-card a[href^="#/courses/"]')
  await page.waitForFunction(() => !document.querySelector('.courses-page .catalog-card'))
  await page.goBack()
  await page.waitForFunction(() => document.querySelector('.courses-page input')?.value === 'igcse' && document.querySelectorAll('.courses-page .catalog-card').length === 1)
    .catch(() => faults.push('Back from a course forgets the search'))

  // The menu reaches a part of the home page from any other page.
  for (const id of ['categories', 'why-choose']) {
    await open(page, 'help')
    await page.click(`.navbar__links a[href="#${id}"]`)
    await page.waitForFunction((part) => Math.abs((document.getElementById(part)?.getBoundingClientRect().top ?? 999)) < 120, {}, id)
      .catch(() => faults.push(`the menu does not reach ${id}`))
  }

  // The level check leads to a course of that list too.
  await open(page, 'level-test')
  while (await page.$('.options__unknown')) await page.click('.options__unknown')
  await page.waitForSelector('.catalog-card a[href="#/courses/sample-first-korean"]')
  await inspect(page, 'en', 'level check result')
  await shot(page, 'level-result-en', 1280)
  await page.setViewport({ width: 1280, height: 900 })

  // Damaged values in this browser do not break a page.
  await page.evaluate(() => {
    for (const [key, value] of [['quiz_attempts_v1', '[null, {"id": "x", "completedAt": "?"}]'], ['questions_v1', '[null, {"id": "x", "text": "x", "at": "?"}]'], ['lesson_notes_v1', '{"enrolled-kor-101::kor-101-l1": "abc"}']]) localStorage.setItem(`eduplatform_demo_${key}`, value)
  })
  for (const route of ['dashboard', `${ROOM}/questions`, `${ROOM}/quizzes`, 'classroom/enrolled-kor-101/kor-101-l1']) {
    await page.evaluate((hash) => (window.location.hash = hash), `#/${route}`)
    await page.reload({ waitUntil: 'networkidle0' })
    await page.waitForSelector('h1')
  }

  // Old and broken addresses still open a page.
  for (const route of ['courses?exam=ielts', 'classroom/%zz', 'quizzes/none', 'nothing']) await open(page, route)
  for (const [old, now] of [
    ['plans', 'courses'], ['plans?exam=ielts', 'courses?exam=ielts'], ['teachers', 'courses'], ['free', 'courses'], ['course/topik-1', 'courses/sample-topik-1'],
    ['course/ged-math', 'courses/sample-ged-maths'], ['courses/korean-basics', 'courses/sample-first-korean'], ['quizzes', 'dashboard'], ['checkout/ged-math', 'courses/sample-ged-maths'],
  ]) {
    await open(page, old)
    await page.waitForFunction((hash) => window.location.hash === hash, {}, `#/${now}`).catch(() => faults.push(`#/${old} does not lead to #/${now}`))
  }
}

/** From the list to a teacher, the free lesson, a course and the buy button. */
async function courseFlow(page) {
  const expect = (right, text) => right || faults.push(`courses: ${text}`)
  const count = (selector) => page.$$eval(selector, (items) => items.length)
  await open(page, 'courses')
  expect((await count('.catalog-card')) === 6 && (await count('.teacher-row li')) === 3, 'the list does not show 3 teachers and 6 courses')
  expect((await count('.catalog-card__demo-badge--soon')) === 0, 'a course cannot be bought yet')
  expect((await page.$$eval('.catalog-card', (items) => items.every((item) => /\d,000/.test(item.textContent)))), 'a course has no price')
  expect((await page.$$eval('.catalog-card__category', (items) => items.every((item) => item.textContent.trim()))), 'a course has no subject name')
  await page.type('.courses-page input', 'sample teacher b')
  await page.waitForFunction(() => document.querySelectorAll('.catalog-card').length === 1)
  expect((await count('.teacher-row li')) === 1, 'searching a teacher keeps the other teachers')
  await page.click('.teacher-row a')
  await page.waitForSelector('.curriculum__course')
  const played = await page.$eval('.study video', async (video) => {
    video.muted = true
    await video.play()
    await new Promise((done) => setTimeout(done, 700))
    return video.currentTime
  })
  expect(played > 0, 'the free lesson did not play on the teacher page')
  await page.click('.curriculum__course')
  await page.waitForSelector('.lesson-list')
  expect(await page.$('.navbar__links [aria-current=page][href="#/courses"], .navbar__links .active[href="#/courses"], .navbar__links [class*=active][href="#/courses"]'), 'the menu does not mark Courses')
  expect((await count('.lesson-list a')) === 1, 'more than the free lesson opens before buying')
  await page.click('.course-page__buy a.button')
  await page.waitForSelector('.buy-page a[href^="#/login?next="]')
  await page.goBack()
  await page.waitForSelector('.lesson-list a')
  await page.click('.lesson-list a')
  await page.waitForSelector('.class__side')
  expect((await count('.class__side li a')) === 1, 'a visitor can open a paid lesson from the lesson list')
  expect(!(await page.$('#lesson-note')), 'a visitor gets notes that cannot be kept')
  await inspect(page, 'en', 'free lesson')
  await shot(page, 'free-lesson-en', 1280)
  await page.setViewport({ width: 1280, height: 900 })
  const before = faults.length
  await open(page, 'courses/none')
  expect(/couldn’t find|could not find/.test(await page.$eval('h1', (item) => item.textContent)), 'an unknown course shows no message')
  faults.splice(before, faults.length, ...faults.slice(before).filter((fault) => !fault.includes('404')))
}

/** Staff add a teacher with a photo, a course and a lesson. Visitors see them only once they are shown. */
async function catalogueFlow(page) {
  const expect = (right, text) => right || faults.push(`staff catalogue: ${text}`)
  await open(page, 'staff')
  await page.waitForSelector('main .rows')
  await inspect(page, 'my', 'staff/catalogue')
  await shot(page, 'staff-catalogue', 1280)
  await fill(page, 'name_en', 'New Teacher')
  await fill(page, 'name_my', 'ဆရာသစ်')
  await press(page, 'ဆရာအသစ် ထည့်ရန်')
  await page.waitForSelector('.photo-field')
  const id = await page.evaluate(() => new URLSearchParams(window.location.hash.split('?')[1]).get('teacher'))
  await page.$eval('.photo-field', (item) => item.scrollIntoView())
  await (await page.$('.photo-field input')).uploadFile(photo)
  await page.waitForSelector('.photo-field img[src*="/photo"]')
  await inspect(page, 'my', 'staff/catalogue teacher')
  await shot(page, 'staff-teacher', 1280)
  await page.setViewport({ width: 1280, height: 900 })

  // A mistake in one form keeps what was typed.
  const openPart = (label) => page.evaluate((text) => {
    const item = [...document.querySelectorAll('main summary')].find((part) => part.textContent.replaceAll('\u2060', '').replaceAll('\u00a0', ' ').trim() === text)
    item.parentElement.open = true
    item.parentElement.dataset.now = 'yes'
  }, label)
  const typeIn = async (name, value) => {
    await page.$eval(`[data-now] [name=${name}]`, (item) => (item.value = ''))
    await page.type(`[data-now] [name=${name}]`, value)
  }
  await openPart('သင်တန်းအသစ် ထည့်ရန်')
  await typeIn('title_en', 'New course')
  await typeIn('price', '45000')
  await typeIn('days', '90')
  await press(page, 'သင်တန်းအသစ် ထည့်ရန်', '[data-now]')
  await page.waitForFunction(() => window.location.hash.includes('course='))
  await page.waitForFunction(() => document.querySelector('main h2')?.textContent.includes('New course'))
  const slug = await page.evaluate(() => new URLSearchParams(window.location.hash.split('?')[1]).get('course'))
  await openPart('သင်ခန်းစာအသစ် ထည့်ရန်')
  await typeIn('title_en', 'First lesson')
  await typeIn('minutes', '12')
  await press(page, 'သင်ခန်းစာအသစ် ထည့်ရန်', '[data-now]')
  await page.waitForFunction(() => [...document.querySelectorAll('main summary')].some((item) => item.textContent.includes('First lesson')))

  // The test of the course: five questions, written into the empty form.
  await page.waitForSelector('main .panel:nth-of-type(3)')
  await openPart('စာမေးပွဲ ရေးရန်')
  for (const [index, box] of (await page.$$('[data-now] .editor textarea')).entries()) await box.type(`Text ${index + 1}`)
  await press(page, 'စာမေးပွဲ သိမ်းရန်', '[data-now]')
  await page.waitForSelector('main a[href^="#/test/"]')
  await inspect(page, 'my', 'staff/catalogue course')
  await shot(page, 'staff-course', 1280)
  await shot(page, 'staff-course-phone', 390)
  await page.setViewport({ width: 1280, height: 900 })

  const seen = async () => (await (await fetch(new URL('/api/catalogue', SITE))).json()).courses.some((course) => course.slug === slug)
  expect(!(await seen()), 'a hidden course is on the site')
  await open(page, `courses/${slug}`)
  await page.waitForSelector('.course-page')
  expect(await page.$('.study .empty'), 'staff are not told that the page is hidden')
  const show = async (route, scope) => {
    await open(page, route)
    await page.waitForSelector(`${scope} [name=live]`)
    await page.$eval(`${scope} [name=live]`, (item) => item.click())
    const sent = page.waitForResponse((reply) => reply.request().method() === 'POST')
    await press(page, 'သိမ်းရန်', scope)
    expect((await sent).ok(), `saving ${route} was refused`)
  }
  await show(`staff/catalogue?course=${slug}`, 'main .panel:last-of-type')
  await show(`staff/catalogue?teacher=${id}`, 'main .panel:last-of-type')
  expect(await seen(), 'a course that is shown is missing on the site')
  await open(page, `courses/teacher/${await page.$eval('main .actions a:nth-child(2)', (item) => item.hash.split('/').pop())}`)
  await page.waitForSelector('.band img')
  await page.waitForSelector('.curriculum__course')
  expect(!(await page.$('.study .empty')), 'a shown teacher is still marked as hidden')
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
    (label, area) => [...document.querySelectorAll(`${area} button, ${area} a.button`)].find((item) => item.textContent.replaceAll('\u2060', '').replaceAll('\u00a0', ' ').trim() === label && !item.disabled),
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
const status = (page, text) => page.waitForFunction((label) => document.querySelector('.status')?.textContent.replaceAll('\u2060', '').replaceAll('\u00a0', ' ') === label, {}, text)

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

/** The registration form, filled in but not sent. */
async function fillRegistration(page, { email, password, year = '2001' }) {
  await page.waitForSelector('main [name=year]')
  await fill(page, 'email', email)
  await fill(page, 'password', password)
  await fill(page, 'name', 'Test Student')
  for (const [name, value] of Object.entries({ year, month: '05', day: '17' })) await page.select(`main [name=${name}]`, value)
  for (const name of ['terms', 'privacy']) await page.click(`main [name=${name}]`)
}

/** Without a database everything can be tried, and nothing is sent. An example student can buy and study everything inside the browser. */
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
  await open(page, 'courses')
  await page.waitForSelector('.catalog-card')
  if ((await page.$$('.catalog-card')).length !== 6 || (await page.$('.catalog-card__demo-badge--soon'))) faults.push(`${lang}: the closed site does not show 6 courses with prices`)
  await inspect(page, lang, 'courses while closed')
  await shot(page, `closed-courses-${lang}`, 1280)
  for (const route of ['', 'courses/korean-basics', 'courses/unknown']) {
    await open(page, route)
    await inspect(page, lang, `${route || 'home'} while closed`)
  }
  await page.setViewport({ width: 1280, height: 900 })
  await page.click('.navbar__actions a[href="#/register"]')
  await page.waitForSelector('main form .demo-code')
  await inspect(page, lang, 'register while closed')
  await shot(page, `closed-register-${lang}`, 1280)
  await page.setViewport({ width: 1280, height: 900 })
  await fillRegistration(page, { email: 'su@gmial.com', password: makePassword() })
  await page.click('.form__group > button')
  if ((await page.$eval('main [name=email]', (item) => item.value)) !== 'su@gmail.com') faults.push(`${lang} register: a slip in the address is not corrected`)
  await page.click('main form > .button')
  await page.waitForSelector('main [name=code]')
  await inspect(page, lang, 'code while closed')
  await shot(page, `closed-code-${lang}`, 1280)
  await shot(page, `closed-code-${lang}-phone`, 390)
  await page.setViewport({ width: 1280, height: 900 })
  await fill(page, 'code', await page.$eval('.demo-code strong', (item) => item.textContent))
  await page.click('main form:not([hidden]) > .button')
  await page.waitForSelector('.first-steps')
  if (!(await page.$eval('.user-menu__name', (item) => item.textContent)).includes('Test Student')) faults.push(`${lang}: the menu does not show the name from the form`)
  await open(page, 'login')
  await page.waitForSelector('.account-facts')
  await page.click('.account-card button')
  await page.waitForSelector('main form [name=email]')

  // The temporary ID and password that the page shows open the example student. Nothing else does.
  await open(page, 'login')
  await page.waitForSelector('.demo-student dd')
  await inspect(page, lang, 'login while closed')
  await shot(page, `closed-login-${lang}`, 1280)
  await shot(page, `closed-login-${lang}-phone`, 390)
  await page.setViewport({ width: 1280, height: 900 })
  await fill(page, 'email', '123456')
  await fill(page, 'password', '654321')
  await page.click('main form > .button')
  await page.waitForSelector('main form .error-note')
  const [trialId, trialPassword] = await page.$$eval('.demo-student dd', (items) => items.map((item) => item.textContent.replaceAll('\u2060', '').replaceAll('\u00a0', ' ')))
  await fill(page, 'email', trialId)
  await fill(page, 'password', trialPassword)
  await page.click('main form > .button')
  await page.waitForSelector('.first-steps')
  if (!page.url().endsWith('#/learn')) faults.push(`${lang}: the temporary ID does not lead to the dashboard`)
  // Their name is in the menu in place of the two buttons, and opens their own pages.
  if (await page.$('.navbar :is(a[href="#/login"], a[href="#/register"])')) faults.push(`${lang}: the menu still offers to sign in`)
  if (!(await page.$eval('.user-menu__name', (item) => item.textContent)).includes('Kyle')) faults.push(`${lang}: the menu does not show the name`)
  const panel = () => page.$('.user-menu__panel')
  await page.click('.user-menu__button')
  await page.waitForSelector('.user-menu__panel')
  await inspect(page, lang, 'account menu')
  await shot(page, `closed-user-menu-${lang}`, 1280, false)
  await shot(page, `closed-user-menu-${lang}-phone`, 390, false)
  await page.click('.navbar__menu-toggle')
  await page.waitForSelector('.navbar__mobile-drawer')
  if (await panel()) faults.push(`${lang}: both menus are open at once`)
  await page.click('.user-menu__button')
  await page.waitForSelector('.user-menu__panel')
  if (await page.$('.navbar__mobile-drawer')) faults.push(`${lang}: both menus are open at once`)
  await page.setViewport({ width: 1280, height: 900 })
  await page.keyboard.press('Escape')
  if ((await panel()) || !(await page.$('.user-menu__button:focus'))) faults.push(`${lang}: Escape does not close the account menu`)
  await page.keyboard.press('Enter')
  await page.waitForSelector('.user-menu__panel')
  await page.click('main h1')
  if (await panel()) faults.push(`${lang}: a press outside does not close the account menu`)
  await page.click('.user-menu__button')
  await page.click('.user-menu__panel a[href="#/learn/purchases"]')
  await page.waitForFunction(() => window.location.hash === '#/learn/purchases' && !document.querySelector('.user-menu__panel'))
  await inspect(page, lang, 'first steps')
  await shot(page, `closed-first-steps-${lang}`, 1280)
  await shot(page, `closed-first-steps-${lang}-phone`, 390)
  await page.setViewport({ width: 1280, height: 900 })
  await page.click('.user-menu__button')
  await page.click('.user-menu__panel a[href="#/login"]')
  await page.waitForSelector('.account-facts')
  await inspect(page, lang, 'account page')
  await shot(page, `closed-account-${lang}`, 1280)
  await shot(page, `closed-account-${lang}-phone`, 390)
  await page.setViewport({ width: 1280, height: 900 })
  await page.click('.account-card button')
  await page.waitForSelector('main form [name=email]')

  // From the buy button to the example student, then every course with every way to pay.
  const expect = (right, text) => right || faults.push(`${lang} demo purchase: ${text}`)
  const wide = () => page.setViewport({ width: 1280, height: 900 })
  await open(page, 'courses')
  const slugs = await page.$$eval('.catalog-card', (items) => items.map((item) => item.querySelector('a[href^="#/courses/sample-"]').getAttribute('href').split('/')[2]))
  await open(page, `courses/${slugs[0]}`)
  await page.click('.course-page__buy a.button')
  await page.waitForSelector('.demo-student')
  await inspect(page, lang, 'example student')
  await shot(page, `closed-buy-${lang}`, 1280)
  await shot(page, `closed-buy-${lang}-phone`, 390)
  await wide()
  await page.click('.demo-student .button')
  await page.waitForSelector('.buy-page__pay')
  const methods = await page.$$eval('.pay-methods input', (items) => items.map((item) => item.value))
  for (const [index, slug] of slugs.entries()) {
    const method = methods[index % methods.length]
    await open(page, `courses/${slug}/buy`)
    await page.waitForSelector('.buy-page__pay')
    await page.click(`.pay-methods label:has(input[value=${method}])`)
    await page.waitForSelector(`.pay-methods input[value=${method}]:checked`)
    if (index === 0) {
      await inspect(page, lang, 'demo payment')
      await shot(page, `closed-pay-${lang}`, 1280)
      await wide()
    }
    await page.click('.buy-page__pay')
    await page.waitForSelector('.receipt .buy-page__done')
    if (index === 0) {
      await inspect(page, lang, 'demo receipt')
      await shot(page, `closed-receipt-${lang}`, 1280)
      await wide()
    }
    await open(page, `courses/${slug}/buy`)
    expect(!(await page.$('.buy-page__pay')), `${slug} can be bought twice`)
  }
  await open(page, 'dashboard')
  await page.waitForSelector('.my-card[href^="#/learn/"]')
  expect((await page.$$('.my-card')).length === 6, 'the 6 courses are not on the dashboard')
  await inspect(page, lang, 'demo dashboard')
  await shot(page, `closed-dashboard-${lang}`, 1280)
  await open(page, 'learn/purchases')
  await page.waitForFunction(() => document.querySelectorAll('.dashboard__panel li').length === 6)
  await inspect(page, lang, 'demo purchases')
  for (const slug of slugs) {
    for (const name of ['', '/quizzes', '/files', '/notes', '/questions']) {
      await open(page, `learn/course/${slug}${name}`)
      await page.waitForSelector('.dashboard__panel :is(li, .room-empty)')
    }
    await open(page, `learn/course/${slug}`)
    await wide()
    await page.click('.resume')
    await page.waitForSelector('.class video')
    const time = await page.$eval('.class video', async (video) => {
      video.muted = true
      await video.play()
      await new Promise((done) => setTimeout(done, 500))
      video.pause()
      return video.currentTime
    })
    expect(time > 0, `the lesson of ${slug} did not play`)
  }
  await inspect(page, lang, 'demo lesson')
  await shot(page, `closed-class-${lang}`, 1280)
  await wide()

  // A whole test. The page loaded again finds everything in this browser.
  await open(page, `test/${slugs[0]}`)
  await page.waitForSelector('.test > .button')
  await page.click('.test > .button')
  await page.waitForSelector('[role=timer]')
  for (const number of [1, 2, 3, 4, 5]) await page.click(`.quiz-list > li:nth-child(${number}) .choice:nth-of-type(2) input`)
  await page.click('.test > .button')
  await page.waitForSelector('.test__score')
  await inspect(page, lang, 'demo test')
  await page.reload({ waitUntil: 'networkidle0' })
  await page.waitForSelector('.test > .button')
  await open(page, 'learn')
  expect((await page.$$('.my-card')).length === 6, 'the courses are gone after a reload')
  // Bought, watched and tested. The quiz is next, and after it a question.
  expect((await page.$$('.first-steps__done')).length === 3, 'the guide does not show the 3 steps that are done')
  await inspect(page, lang, 'first steps, 3 done')
  await shot(page, `closed-steps-done-${lang}`, 1280)
  await wide()
  await page.click('.first-steps__now a')
  await page.waitForSelector('.class .quiz-list')
  expect(page.url().endsWith('?part=quiz'), 'the guide does not lead to the quiz')
  await open(page, 'learn')
  await page.waitForSelector('.first-steps__hide')
  await page.click('.first-steps__hide')
  await page.reload({ waitUntil: 'networkidle0' })
  await page.waitForSelector('.my-card')
  expect(!(await page.$('.first-steps')), 'the guide comes back after it was closed')

  // Signing out ends it, and the next visitor starts with nothing.
  await wide()
  await open(page, 'login')
  await page.waitForSelector('main .button')
  await shot(page, `closed-signed-in-${lang}`, 1280)
  await page.click('.account-card button')
  await open(page, 'login')
  await page.waitForSelector('.demo-student')
  expect(await page.evaluate(() => {
    const { purchases, courses } = JSON.parse(localStorage.getItem('miristudy-demo'))
    return purchases.length + Object.keys(courses).length === 0
  }), 'signing out keeps the records')
  if (sent.includes('POST')) faults.push(`${lang}: something was sent while closed`)
}

/** A student registers alone, signs out, and signs in again from a page that asked for it. */
async function registerFlow(lang) {
  const page = await visitor(lang)
  const expect = (right, text) => right || faults.push(`${lang} register: ${text}`)
  const submit = () => page.click('main form:not([hidden]) > .button')
  await page.click('.navbar__actions a[href="#/register"]')
  await page.waitForSelector('main [name=year]')
  await inspect(page, lang, 'register')
  await shot(page, `register-${lang}`, 1280)
  await shot(page, `register-${lang}-phone`, 390)
  await page.setViewport({ width: 1280, height: 900 })

  const email = makeEmail()
  const password = makePassword()
  page.refusals = true
  await fillRegistration(page, { email: 'taken@example.com', password, year: String(new Date().getFullYear() - 12) })
  await submit()
  expect(!(await page.$('main [name=code]')) && (await page.$('main [name=guardian]:invalid')), 'someone below 18 can go on without a guardian')
  await page.click('main [name=guardian]')
  await inspect(page, lang, 'register, filled in')
  await shot(page, `register-filled-${lang}-phone`, 390)
  await page.setViewport({ width: 1280, height: 900 })
  await submit()
  await page.waitForSelector('main .error-note a[href="#/forgot"]')
  expect((await page.$eval('main [name=password]', (item) => item.value)) === password, 'a mistake empties the form')
  await inspect(page, lang, 'register, address taken')
  await shot(page, `register-taken-${lang}-phone`, 390)
  await page.setViewport({ width: 1280, height: 900 })
  await page.click('.password button')
  expect((await page.$eval('main [name=password]', (item) => item.type)) === 'text', 'the password cannot be shown')
  await fill(page, 'email', email)
  await submit()
  await page.waitForSelector('main [name=code]')
  await inspect(page, lang, 'code')
  await shot(page, `code-${lang}`, 1280)
  await shot(page, `code-${lang}-phone`, 390)
  await page.setViewport({ width: 1280, height: 900 })
  expect(await page.$eval('.entry-more button', (item) => item.disabled), 'a new code can be asked for at once')
  // A phone may close the page while its owner reads the letter.
  await page.reload({ waitUntil: 'networkidle0' })
  await page.waitForSelector('main [name=code]')
  expect(await page.evaluate((secret) => !JSON.stringify([{ ...localStorage }, { ...sessionStorage }]).includes(secret), password), 'the password is kept in the browser')
  await fill(page, 'code', app.codeFor(email) === '000000' ? '000001' : '000000')
  await page.click('main form:not([hidden]) > .button')
  await page.waitForSelector('main .error-note')
  await fill(page, 'code', app.codeFor(email))
  await page.click('main form:not([hidden]) > .button')
  await page.waitForFunction(() => window.location.hash === '#/learn' && document.querySelector('.empty'))
  await inspect(page, lang, 'learn without courses')
  await shot(page, `learn-new-${lang}`, 1280)
  expect(!(await page.$('.navbar a[href="#/register"]')), 'the menu still says register')

  await open(page, 'register')
  await page.waitForSelector('main [name=current]') // Signed in, so there is no second form.
  await page.waitForSelector('.account-facts')
  await inspect(page, lang, 'account')
  await shot(page, `account-${lang}-phone`, 390)
  await page.setViewport({ width: 1280, height: 900 })
  await fill(page, 'name', 'Other Name')
  await fill(page, 'phone', '09 123 456 789')
  await page.click('main form .button')
  await page.waitForSelector('main form [role=status]')
  expect((await page.$eval('.user-menu__name', (item) => item.textContent)).includes('Other Name'), 'the menu keeps the old name')
  await page.click('.account-card button')
  await page.waitForSelector('main [name=year]')
  await open(page, 'learn')
  await page.click('main a.button')
  await page.waitForSelector('.entry-tabs')
  await inspect(page, lang, 'login')
  await shot(page, `login-${lang}`, 1280)
  await page.setViewport({ width: 1280, height: 900 })
  await fill(page, 'email', email)
  await fill(page, 'password', password)
  await submit()
  await page.waitForFunction(() => window.location.hash === '#/learn' && document.querySelector('.empty'))
  await page.goBack()
  await settle(page)
  expect(!page.url().includes('#/login'), 'Back after signing in shows the sign-in page')

  // A forgotten password.
  await open(page, 'login')
  await page.waitForSelector('.account-card button')
  await page.click('.account-card button')
  await page.waitForSelector('.entry-row a')
  await page.click('.entry-row a')
  await page.waitForFunction(() => window.location.hash === '#/forgot' && !document.querySelector('.entry-tabs'))
  await inspect(page, lang, 'forgot')
  await shot(page, `forgot-${lang}-phone`, 390)
  await page.setViewport({ width: 1280, height: 900 })
  await fill(page, 'email', email)
  await submit()
  await page.waitForSelector('main [name=code]')
  await inspect(page, lang, 'forgot, code')
  await shot(page, `forgot-code-${lang}-phone`, 390)
  await page.setViewport({ width: 1280, height: 900 })
  await fill(page, 'code', app.codeFor(email))
  await fill(page, 'password', makePassword())
  await submit()
  await page.waitForFunction(() => window.location.hash === '#/learn' && document.querySelector('.empty'))
}

/** A new person buys a course, watches it on two devices, comes back to the same place, and the time runs out. */
async function buyFlow(lang) {
  const page = await visitor(lang)
  const expect = (right, text) => right || faults.push(`${lang} buying: ${text}`)
  page.refusals = true
  const wide = (window) => window.setViewport({ width: 1280, height: 900 })
  const slug = 'sample-ielts-grammar'
  const email = makeEmail()
  const password = makePassword()
  await open(page, `courses/${slug}/buy`)
  await page.waitForSelector('.buy-page a[href^="#/register"]')
  await page.click('.buy-page a[href^="#/register"]')
  await fillRegistration(page, { email, password })
  await page.click('main form .button')
  await page.waitForSelector('main [name=code]')
  await fill(page, 'code', app.codeFor(email))
  await page.click('main form:not([hidden]) > .button')
  await page.waitForSelector('.buy-page__pay') // Straight back to the order.
  await inspect(page, lang, 'buy')
  await shot(page, `buy-${lang}`, 1280)
  await shot(page, `buy-${lang}-phone`, 390)
  await wide(page)
  // The arrow keys choose the way to pay, and the receipt names it.
  await page.focus('.pay-methods input:checked')
  await page.keyboard.press('ArrowUp')
  await page.waitForSelector('.pay-methods input[value=kbzpay]:checked:focus')
  await page.click('.buy-page__pay')
  await page.waitForSelector('.receipt .buy-page__done')
  const receipt = await page.$eval('.receipt', (item) => item.textContent)
  expect(receipt.includes('KBZPay') && /65,000|၆၅,၀၀၀/.test(receipt), 'the receipt does not show the method and the price')
  await inspect(page, lang, 'receipt')
  await shot(page, `receipt-${lang}`, 1280)
  await shot(page, `receipt-${lang}-phone`, 390)
  await wide(page)
  await open(page, `courses/${slug}/buy`)
  await page.waitForSelector('.buy-page__done')
  expect(!(await page.$('.buy-page__pay')), 'the same course can be bought twice')
  await inspect(page, lang, 'bought')
  await wide(page)
  await open(page, 'dashboard')
  await page.waitForFunction(() => window.location.hash === '#/learn')
  await open(page, `courses/${slug}`)
  await page.waitForSelector('.course-page__state')
  await inspect(page, lang, 'owned course')
  await shot(page, `owned-${lang}`, 1280)
  await wide(page)
  expect((await page.$$('.lesson-list a')).length > 1, 'the lessons did not open after buying')

  // A paid lesson: it plays, shows whose copy it is, and keeps the place and the notes.
  await page.$eval('.lesson-list li:nth-child(2) a', (item) => item.click())
  await page.waitForSelector('.class video')
  const lesson = await page.evaluate(() => window.location.hash.slice(2))
  const play = (window, at) => window.$eval('.class video', async (video, start) => {
    video.muted = true
    await video.play()
    if (start) video.currentTime = start
    await new Promise((done) => setTimeout(done, 900))
    return { time: video.currentTime, length: video.duration }
  }, at)
  const { time, length } = await play(page, 3)
  expect(time > 3 && length > 5, `the paid lesson did not play (${time} of ${length})`)
  expect((await page.$eval('.player-box__mark', (item) => item.textContent)).includes(email), 'the picture does not show whose copy it is')
  await page.click('#tab-notes')
  await page.type('#lesson-note', 'my own note')
  await inspect(page, lang, 'paid lesson')
  await shot(page, `class-${lang}`, 1280)
  await shot(page, `class-${lang}-phone`, 390)
  await wide(page)
  await page.$eval('.class video', (video) => video.pause())
  await open(page, 'learn')
  await page.waitForSelector('.my-card')
  await inspect(page, lang, 'learn with a course')
  await shot(page, `learn-${lang}`, 1280)
  await shot(page, `learn-${lang}-phone`, 390)
  await wide(page)
  await page.click('.my-card')
  await page.waitForSelector('.resume')
  await inspect(page, lang, 'inside the course')
  await shot(page, `room-${lang}`, 1280)
  await shot(page, `room-${lang}-phone`, 390)
  await wide(page)
  await page.click(`.dash-sidebar a[href="#/learn/course/${slug}/files"]`)
  await page.waitForSelector(`.room-row a[href="/api/courses/${slug}/book"]`)
  await inspect(page, lang, 'files of the course')
  await wide(page)
  await page.goBack()
  await page.waitForSelector('.resume')
  await page.click('.resume')
  await page.waitForSelector('.class video')
  expect((await page.evaluate(() => window.location.hash.slice(2))) === lesson, 'the page for going on leads to another lesson')
  expect((await page.$eval('#lesson-note', (item) => item.value)) === 'my own note', 'the note was lost')
  const again = await play(page)
  expect(again.time > 3, `the lesson started again from the beginning (${again.time})`)

  // A note written without a connection is kept, and sent as soon as there is one.
  await page.$eval('.class video', (video) => video.pause())
  await page.click('#tab-notes')
  await page.evaluate(() => {
    window.realFetch = window.fetch
    window.fetch = () => Promise.reject(new TypeError('offline'))
  })
  await page.focus('#lesson-note')
  await page.keyboard.down('Control')
  await page.keyboard.press('End')
  await page.keyboard.up('Control')
  await page.type('#lesson-note', ' offline')
  const words = await page.$eval('#lesson-note', (item) => item.value)
  await open(page, 'help')
  await page.evaluate(() => (window.fetch = window.realFetch))
  await open(page, lesson)
  await page.waitForSelector('#lesson-note')
  expect((await page.$eval('#lesson-note', (item) => item.value)) === words, 'a note written without a connection was lost')
  await page.waitForFunction(() => !Object.keys(localStorage).some((key) => key.startsWith('miristudy-note')))
  await page.reload({ waitUntil: 'networkidle0' })
  await page.waitForSelector('#lesson-note')
  expect((await page.$eval('#lesson-note', (item) => item.value)) === words, 'a note written without a connection was not sent')

  // Loaded again after a failure, the recording goes on from the same place.
  await play(page, 4)
  const loaded = await page.$eval('.class video', async (video) => {
    video.pause()
    const at = video.currentTime
    video.load()
    await new Promise((done) => video.addEventListener('seeked', done, { once: true }))
    return [at, video.currentTime]
  })
  expect(Math.abs(loaded[0] - loaded[1]) < 1, `a video loaded again starts at ${loaded[1]} and not at ${loaded[0]}`)
  await play(page)

  await page.$eval('.class video', (video) => {
    video.loop = true // Still playing when the other device starts.
    video.currentTime = video.duration * 0.92
  })
  await page.waitForSelector('.class__done[aria-pressed=true]') // Watched to the end.

  // A second device takes over the picture, and the first one says so and can take it back.
  const signIn = async (window) => {
    await open(window, 'login')
    await fill(window, 'email', email)
    await fill(window, 'password', password)
    await window.click('main form .button')
    await window.waitForSelector('.my-card')
  }
  const second = await visitor(lang)
  second.refusals = true
  await signIn(second)
  await open(second, lesson)
  await second.waitForSelector('.class video')
  await play(second)
  await page.bringToFront()
  await page.$eval('.class video', (video) => video.pause()) // Pausing saves the place, and the server answers that another device plays.
  await page.waitForSelector('.player-box__message')
  await inspect(page, lang, 'stopped lesson')
  await shot(page, `stopped-${lang}`, 1280, false)
  await wide(page)
  await page.click('.player-box__message .button')
  await gone(page, '.player-box__message')

  // The third device closes the oldest one.
  const third = await visitor(lang)
  third.refusals = true
  await signIn(third)
  await third.waitForSelector('.app__notice--devices')
  await inspect(third, lang, 'learn on a third device')

  // The finished lesson is finished here too. The person can change that. Then the time runs out.
  await third.bringToFront()
  await open(third, lesson)
  await third.waitForSelector('.class__done[aria-pressed=true]')
  await third.click('.class__done')
  await third.waitForSelector('.class__done[aria-pressed=false]')
  await third.click('.class__done')
  await third.waitForSelector('.class__done[aria-pressed=true]')
  await third.waitForNetworkIdle({ idleTime: 120 })
  await app.db.query("UPDATE enrollments SET ends_at = now() - interval '1 minute' WHERE user_id = (SELECT id FROM users WHERE email = $1)", [email])
  await open(third, 'learn')
  await third.waitForSelector('.my-card--ended')
  await inspect(third, lang, 'learn after the end')
  await wide(third)
  await third.click('.my-card')
  await third.waitForSelector(`.room-ended a[href="#/courses/${slug}"]`)
  await inspect(third, lang, 'inside the course after the end')
  await shot(third, `ended-${lang}`, 1280)
  await wide(third)
  await open(third, lesson)
  await third.waitForSelector(`main a.button[href="#/courses/${slug}"]`)
  await inspect(third, lang, 'lesson after the end')
  // Signed out on the server while the page is open: it offers to sign in.
  await app.db.query("DELETE FROM sessions WHERE user_id = (SELECT id FROM users WHERE email = $1)", [email])
  await open(third, `courses/${slug}`)
  await open(third, lesson)
  await third.waitForSelector('main a.button[href^="#/login"]')
  await third.click('main a.button[href^="#/login"]')
  await third.waitForSelector('main [name=password]')
  await Promise.all([second, third].map((window) => window.close()))
}

async function accountPages() {
  const admin = await app.admin()
  const [staff, teacher, student] = await Promise.all([visitor('my'), visitor('my'), visitor('my')])

  // Staff: sign in with the form, wrong password first.
  const invited = await app.invite(admin, 'staff')
  const staffPassword = await join(staff, invited.token)
  await open(staff, 'login')
  await shot(staff, 'account', 1280)
  await press(staff, 'အကောင့်ထွက်ရန်')
  await staff.waitForSelector('main [name=email]')
  await inspect(staff, 'my', 'login')
  await shot(staff, 'login', 390)
  await fill(staff, 'email', invited.email)
  await fill(staff, 'password', 'wrong-password')
  const before = faults.length
  await press(staff, 'အကောင့်ဝင်ရန်')
  await staff.waitForSelector('.error-note')
  faults.splice(before) // The refused request is logged by Chrome and is expected here.
  await fill(staff, 'password', staffPassword)
  await press(staff, 'အကောင့်ဝင်ရန်')
  await staff.waitForFunction(() => window.location.hash.startsWith('#/staff'))

  await catalogueFlow(staff)

  // Recruitment: an application becomes an instructor link.
  await open(staff, 'staff/applications')
  await fill(staff, 'name', 'Test Teacher')
  await fill(staff, 'email', makeEmail())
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

  // The teacher makes nothing, and sees only what staff have opened.
  await teacher.waitForSelector('main .empty')
  await inspect(teacher, 'my', 'studio, nothing open')
  await open(staff, 'staff/people')
  await press(staff, 'သင်ထောက်ကူစာရွက် ဖွင့်ပေးရန်')
  await staff.waitForSelector('main li .status--approved')
  const { teachers } = (await admin.get('/manage')).data
  await open(staff, `staff/catalogue?teacher=${teachers.find((item) => item.slug === 'sample-teacher-a').id}`)
  await staff.waitForSelector('main [name=userId]')
  await staff.select('main [name=userId]', await staff.$eval('main [name=userId] option:last-child', (item) => item.value))
  await staff.click('main [name=canAnswer]')
  await press(staff, 'သိမ်းရန်', '.panel:has([name=userId])')
  await staff.waitForFunction(() => document.querySelector('main [name=userId] option:checked')?.value && document.querySelector('main [name=canAnswer]').checked)
  await staff.waitForNetworkIdle({ idleTime: 120 })

  // Staff add a lesson that the teacher has recorded.
  const made = async (url, body) => {
    const reply = await admin.post(url, body)
    if (reply.status !== 200) throw new Error(`${url}: ${reply.status} ${reply.code}`)
    return reply.data
  }
  const title = 'ဟန်ဂူးလ် စာလုံးတည်ဆောက်ပုံ'
  const added = await made('/manage/lessons', { courseSlug: COURSE, title_en: title, position: 3, minutes: 5, isFree: false })
  const work = `work/${(await made(`/manage/lessons/${added.id}/work`, { rightsConfirmed: true })).id}`
  await open(staff, work)
  await staff.waitForSelector('main [name=transcript]')
  await staff.$eval('main [name=transcript]', (item, text) => (item.value = text), TRANSCRIPT)
  await press(staff, 'သိမ်းရန်')
  await staff.waitForNetworkIdle({ idleTime: 120 })
  await (await staff.$('main input[type=file]')).uploadFile(video)
  await staff.waitForSelector('main video')
  if (await staff.$eval('main input[type=file]', (item) => item.value)) faults.push('the same file cannot be chosen again')

  // Staff make the four materials.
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
  await press(staff, 'ထုတ်ဝေဖို့ အသင့်ဖြစ်ပြီလို့ မှတ်ရန်')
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
  await fill(staff, 'email', makeEmail())
  await staff.select('main [name=courseSlug]', COURSE)
  await press(staff, 'လင့်ခ် ပြုလုပ်ရန်')
  await staff.waitForSelector('.invite-link code')
  await inspect(staff, 'my', 'staff/people')
  await shot(staff, 'staff-people', 1280)
  const studentLink = await staff.$eval('.invite-link code', (item) => item.textContent)
  // A new link must not say "Copied" because the one before it was.
  await staff.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: { writeText: async () => {} } }))
  await press(staff, 'လင့်ခ်ကူးရန်')
  await staff.waitForFunction(() => document.querySelector('.invite-link button').textContent.replaceAll('\u2060', '').replaceAll('\u00a0', ' ') === 'ကူးပြီးပါပြီ')
  await fill(staff, 'name', 'Second Student')
  await fill(staff, 'email', makeEmail())
  await press(staff, 'လင့်ခ် ပြုလုပ်ရန်')
  await staff.waitForFunction((old) => document.querySelector('.invite-link code').textContent !== old, {}, studentLink)
  if ((await staff.$eval('.invite-link button', (item) => item.textContent.replaceAll('\u2060', '').replaceAll('\u00a0', ' '))) !== 'လင့်ခ်ကူးရန်') faults.push('a new link says it was already copied')
  await join(student, studentLink.split('/').pop())
  await student.waitForSelector('.my-card')
  await inspect(student, 'my', 'learn')
  await student.setViewport({ width: 1280, height: 900 })
  await student.click('.my-card')
  await student.waitForSelector('.room-row__text a')
  // The course also has lessons without a recording, so the published one is chosen by its title.
  await student.evaluate(() => [...document.querySelectorAll('.room-row__text a')].find((item) => item.textContent.replaceAll('\u2060', '').replaceAll('\u00a0', ' ').includes('ဟန်ဂူးလ်')).click())
  await student.waitForSelector('main video')
  const played = await student.$eval('main video', async (video) => {
    video.muted = true
    await video.play()
    await new Promise((done) => setTimeout(done, 700))
    return video.currentTime
  })
  if (!(played > 0)) faults.push('the published video did not play')
  for (const tab of await student.$$('[role=tab]')) {
    await student.setViewport({ width: 1280, height: 900 })
    await tab.click()
    await inspect(student, 'my', 'lesson')
  }
  await student.setViewport({ width: 1280, height: 900 })
  await student.click('#tab-quiz')
  for (const [index, pick] of [0, 1, 2, 3, 1].entries()) {
    await student.click(`.quiz-list > li:nth-child(${index + 1}) .choice:nth-of-type(${pick + 1}) input`)
  }
  await press(student, 'အဖြေစစ်ရန်')
  await student.waitForSelector('.score')
  const score = await student.$eval('.score', (item) => item.textContent)
  if (!score.includes('၄/၅')) faults.push(`unexpected score: ${score}`)
  const best = (await student.$$eval('#part-quiz .small', (items) => items.map((item) => item.textContent).join())).replaceAll('\u2060', '')
  if (!best.includes('အကောင်းဆုံး ရမှတ်: ၄/၅')) faults.push('the best score was not updated after the quiz')
  await shot(student, 'lesson', 1280)
  await shot(student, 'lesson-phone', 390)
  await student.setViewport({ width: 1280, height: 900 })

  await studyFlow({ staff, teacher, student })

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
  await student.waitForSelector('.my-card')

  // The same screens in the other languages.
  for (const lang of ['en', 'ko']) {
    for (const [page, routes] of [[staff, ['staff/catalogue', 'staff/catalogue?course=sample-first-korean', 'staff/lessons', 'staff/questions', 'staff/applications', 'staff/people', 'staff/sales', work, 'login']], [teacher, ['studio']], [student, ['learn', `learn/course/${COURSE}/questions`, `test/${COURSE}`, 'login']]]) {
      await page.select('.navbar__lang', lang)
      for (const route of routes) {
        await open(page, route)
        await inspect(page, lang, route.split('/')[0])
      }
      await page.setViewport({ width: 1280, height: 900 })
    }
  }
  await shot(staff, 'account-ko', 1280)
  await staff.setViewport({ width: 1280, height: 900 })
  await open(staff, 'staff/people')
  await staff.waitForSelector('.rows li')
  await staff.type('input[type=search]', 'nobody has this name')
  await staff.keyboard.press('Enter')
  await staff.waitForFunction(() => !document.querySelector('.rows li'))
  await staff.$eval('input[type=search]', (item) => (item.value = ''))
  await staff.keyboard.press('Enter')
  await staff.waitForSelector('.rows li')
  await open(staff, work)
  await shot(staff, 'work-ko', 1280)
  await gone(staff, '.error-note')
}

const COURSE = 'sample-first-korean'

/** Textbook, question and answer, and the course test. The student has the lesson page open. */
async function studyFlow({ staff, teacher, student }) {
  const expect = (right, text) => right || faults.push(`study: ${text}`)
  const text = (page, selector) => page.$eval(selector, (item) => item.textContent.replaceAll('\u2060', '').replaceAll('\u00a0', ' '))
  const keep = async (page, url, name) => {
    const data = await page.evaluate(async (href) => {
      const reply = await fetch(href)
      const bytes = new Uint8Array(await reply.arrayBuffer())
      return [reply.status, btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(''))]
    }, url)
    expect(data[0] === 200, `${url} gave ${data[0]}`)
    writeFileSync(path.join(OUT, `${name}.pdf`), Buffer.from(data[1], 'base64'))
  }

  // Staff print the textbook; the student finds it beside the lesson.
  await open(staff, `staff/catalogue?course=${COURSE}`)
  await press(staff, 'စာအုပ် ပြုလုပ်ရန်')
  await staff.waitForSelector(`main a[href="/api/courses/${COURSE}/book"]`)
  await shot(staff, 'staff-course-study', 1280)
  await student.reload({ waitUntil: 'networkidle0' })
  await student.waitForSelector('#tab-files')
  await student.click('#tab-files')
  await keep(student, await student.$eval('#part-files a.button', (item) => item.getAttribute('href')), 'book')

  // A question is asked, changed, answered by the teacher, and marked as new for the student.
  await student.click('#tab-questions')
  await student.waitForSelector('#part-questions .empty')
  await student.type('#part-questions textarea', 'ㅎ နဲ့ ㅏ ပေါင်းရင် ဘယ်လို ဖတ်ရမလဲ။')
  await press(student, 'မေးရန်')
  await student.waitForSelector('.question')
  await press(student, 'ပြင်ရန်', '.question')
  await student.type('.question textarea', ' ကျေးဇူးပါ။')
  await press(student, 'သိမ်းရန်', '.question')
  await student.waitForFunction(() => document.querySelector('.question .pre')?.textContent.includes('ကျေးဇူးပါ'))
  await open(teacher, 'login')
  await teacher.reload({ waitUntil: 'networkidle0' })
  await open(teacher, 'studio')
  await teacher.waitForSelector('.library li')
  await teacher.waitForSelector('.question summary')
  await inspect(teacher, 'my', 'studio')
  await shot(teacher, 'studio', 1280)
  await shot(teacher, 'studio-phone', 390)
  await teacher.setViewport({ width: 1280, height: 900 })
  await teacher.click('.question summary')
  await teacher.type('.question textarea', '“ဟာ” လို့ ဖတ်ပါတယ်။')
  await press(teacher, 'အဖြေ တင်ရန်')
  await teacher.waitForSelector('.question__answer')
  for (const kind of ['quiz', 'exam']) await keep(teacher, `/api/library/${COURSE}/${kind}`, `teacher-${kind}`)
  await open(student, 'learn')
  await student.waitForSelector('.my-card__band b')
  await student.click('.my-card:has(.my-card__band b)')
  await student.waitForSelector('.dash-sidebar__fresh')
  await student.click(`.dash-sidebar a[href="#/learn/course/${COURSE}/questions"]`)
  await student.waitForSelector(`.dash-sidebar a[href="#/learn/course/${COURSE}/questions"][aria-current]`)
  await student.waitForSelector('.qna .room-row__state--new')
  await student.waitForSelector('.qna__answer')
  await gone(student, '.dash-sidebar__fresh')
  // A second question from here, changed and deleted again.
  await student.type('.qna-form textarea', 'မေးခွန်း ၂')
  await student.click('.qna-form .btn')
  await student.waitForFunction(() => document.querySelectorAll('.qna__own').length === 2)
  await inspect(student, 'my', 'course questions')
  await shot(student, 'course-questions', 1280)
  await shot(student, 'course-questions-phone', 390)
  await student.setViewport({ width: 1280, height: 900 })
  await press(student, 'ပြင်ရန်', '.qna')
  await press(student, 'မပြင်တော့ဘူး', '.qna')
  await press(student, 'ပြင်ရန်', '.qna')
  await student.waitForFunction(() => document.activeElement.matches('.qna .form textarea')) // The cursor is behind the text.
  await student.keyboard.type('!')
  await inspect(student, 'my', 'question being changed')
  await shot(student, 'question-edit', 1280)
  await student.setViewport({ width: 1280, height: 900 })
  await press(student, 'သိမ်းရန်', '.qna')
  await student.waitForFunction(() => [...document.querySelectorAll('.qna__text')].some((item) => item.textContent.endsWith('!')))
  await press(student, 'ဖျက်ရန်', '.qna')
  await press(student, 'ဖျက်ရန်', '.qna [role=alert]')
  await student.waitForFunction(() => document.querySelectorAll('.qna__own').length === 1)
  await student.click('.qna__lesson a')
  await student.waitForSelector('#part-questions:not([hidden]) .question__answer')
  await inspect(student, 'my', 'lesson questions')
  await shot(student, 'lesson-questions', 1280)
  await open(student, 'learn')
  await student.waitForSelector('.my-card')
  expect(!(await student.$('.my-card__band b')), 'a read answer is still marked as new')
  await open(staff, 'staff/questions')
  await staff.waitForSelector('.question')
  await inspect(staff, 'my', 'staff/questions')
  await shot(staff, 'staff-questions', 1280)

  // The test: three answers, a reload in the middle, the warning, the marked paper.
  await student.setViewport({ width: 1280, height: 900 })
  await open(student, `test/${COURSE}`)
  await press(student, 'စာမေးပွဲ စရန်')
  await student.waitForSelector('[role=timer]')
  const choose = (question, option) => student.click(`.quiz-list > li:nth-child(${question}) .choice:nth-of-type(${option}) input`)
  for (const question of [1, 2, 3]) await choose(question, 1)
  await student.waitForNetworkIdle({ idleTime: 120 })
  await student.reload({ waitUntil: 'networkidle0' })
  await press(student, 'ဆက်ဖြေရန်')
  await student.waitForSelector('[role=timer]')
  expect((await student.$$('.quiz-list :checked')).length === 3, 'the saved answers are gone after a reload')
  await student.evaluate(() => window.scrollTo(0, 900))
  await settle(student)
  expect(await student.$eval('[role=timer]', (item) => item.getBoundingClientRect().top > 60 && item.getBoundingClientRect().bottom < 250), 'the clock is not in view while scrolling')
  await press(student, 'အဖြေလွှာ အပ်ရန်')
  await student.waitForSelector('.test__note')
  await inspect(student, 'my', 'test, not all answered')
  await student.setViewport({ width: 1280, height: 900 })
  await press(student, 'အဖြေလွှာ အပ်ရန်')
  await student.waitForSelector('.test__score')
  await student.waitForSelector('.test__facts')
  expect((await student.$$('.choice--right')).length === 5, 'the right answers are not shown')
  await inspect(student, 'my', 'test result')
  await student.setViewport({ width: 1280, height: 900 })

  // The time runs out while the student is still thinking.
  await press(student, 'ထပ်ဖြေရန်')
  await student.waitForSelector('[role=timer]')
  await choose(1, 2)
  await student.waitForNetworkIdle({ idleTime: 120 })
  await app.db.query("UPDATE exam_attempts SET ends_at = now() + interval '4 seconds' WHERE finished_at IS NULL AND course_slug = $1", [COURSE])
  await student.reload({ waitUntil: 'networkidle0' })
  await press(student, 'ဆက်ဖြေရန်')
  await student.waitForSelector('.test__clock--last')
  await student.waitForSelector('.test__score')
  await student.waitForFunction(() => document.querySelectorAll('.test__facts dd')[2]?.textContent.includes('၂'))
  expect((await text(student, '.test__score')).includes('/၅'), 'no score after the time ran out')
  await open(student, `learn/course/${COURSE}/quizzes`)
  await student.waitForSelector(`.room-row a[href="#/test/${COURSE}"]`)
}

/** The sample student: from the demo dashboard to one with the three courses, all of its parts, and on to a course and a lesson. */
async function sampleStudent(lang) {
  const page = await visitor(lang)
  const expect = (right, text) => right || faults.push(`${lang} sample student: ${text}`)
  await open(page, 'dashboard')
  await page.waitForSelector('a[href="#/sample-student"]')
  await page.click('a[href="#/sample-student"]')
  await page.waitForSelector('.my-card[href^="#/learn/"]') // The demo dashboard has cards too.
  await inspect(page, lang, 'student dashboard')
  await shot(page, `student-${lang}`, 1280)
  await shot(page, `student-${lang}-phone`, 390)
  await page.setViewport({ width: 1280, height: 900 })
  expect((await page.$$('.my-card')).length === 3, 'the three courses are not there')

  // The temporary ID opens the same student on a server with test payments.
  await page.click('.user-menu__button')
  await page.click('.user-menu__leave button')
  await page.waitForFunction(() => window.location.hash === '#/' && document.querySelector('.navbar__actions a[href="#/login"]'))
  await page.click('.navbar__actions a[href="#/login"]')
  await page.waitForSelector('.demo-student dd')
  await fill(page, 'email', '123456')
  await fill(page, 'password', '123456')
  await page.click('main form > .button')
  await page.waitForSelector('.my-card[href^="#/learn/"]')
  expect((await page.$$('.my-card')).length === 3, 'the temporary ID does not open the three courses')
  await page.click('.dashboard__filter:nth-child(2)')
  expect((await page.$$('.my-card')).length === 1, 'the subject filter shows the wrong courses')
  await page.click('.dash-sidebar li:nth-child(2) a')
  await page.waitForFunction(() => window.location.hash === '#/learn/purchases' && document.querySelectorAll('.dashboard__panel li').length > 1)
  await inspect(page, lang, 'student purchases')
  await shot(page, `student-purchases-${lang}`, 1280)
  await page.click('.dashboard__panel li a')
  await page.waitForSelector('.receipt')
  await open(page, 'learn/purchases/none')
  await page.waitForSelector('.dashboard__content .empty')

  // Inside a course: every part, then on with the lesson.
  await page.setViewport({ width: 1280, height: 900 })
  await page.click('.dash-sidebar li:nth-child(1) a')
  await page.waitForSelector('.my-card')
  await page.click(`.my-card[href="#/learn/course/${COURSE}"]`)
  await page.waitForSelector('.dashboard__back')
  for (const [index, name] of ['', '/quizzes', '/files', '/notes', '/questions'].entries()) {
    await page.click(`.dash-sidebar li:nth-child(${index + 1}) a`)
    // A part without anything in it says so.
    await page.waitForSelector(`.dash-sidebar a[href="#/learn/course/${COURSE}${name}"][aria-current]`)
    await page.waitForSelector('.dashboard__panel :is(li, .room-empty)')
    await inspect(page, lang, `student course${name}`)
    await shot(page, `student-course${name.replace('/', '-')}-${lang}`, 1280)
    await page.setViewport({ width: 1280, height: 900 })
  }
  await page.click('.dash-sidebar li:nth-child(1) a')
  await page.waitForSelector('.resume')
  await page.click('.resume')
  await page.waitForSelector('.class video')

  // A finished test with its results, then a whole one.
  await open(page, `test/${COURSE}`)
  await page.waitForSelector('.test__facts')
  await inspect(page, lang, 'test')
  await shot(page, `test-${lang}`, 1280)
  await open(page, 'test/sample-ged-maths')
  await page.waitForSelector('.test > .button')
  await page.click('.test > .button')
  await page.waitForSelector('[role=timer]')
  await inspect(page, lang, 'test running')
  await shot(page, `test-running-${lang}-phone`, 390, false)
  for (const number of [1, 2, 3, 4, 5]) await page.click(`.quiz-list > li:nth-child(${number}) .choice:nth-of-type(2) input`)
  await page.click('.test > .button')
  await page.waitForSelector('.test__score')
  await inspect(page, lang, 'test marked')
  await shot(page, `test-result-${lang}`, 1280)
  await shot(page, `test-result-${lang}-phone`, 390)
}

const part = (name, run, langs = LANGS) => (!ONLY || ONLY.includes(name) ? langs.map(run) : [])

const started = Date.now()
let video
const photo = path.join(import.meta.dirname, '../public/samples/ielts.jpg')
try {
  // Before the other windows open, because Chrome does not draw windows in the background.
  const studio = await visitor('my')
  video = await makeVideo(studio)
  await studio.close()
  await Promise.all([
    ...part('public', (lang) => publicPages(lang, STUDY)),
    ...part('public', (lang) => publicPages(lang, DEMO)),
    ...part('dashboard', dashboard),
    ...part('demo', demoFlow, ['en']),
    // One after another: it is one account, and a third device would sign out the first.
    ...part('student', async () => {
      for (const lang of LANGS) await sampleStudent(lang)
    }, ['all']),
    ...part('account', accountPages, ['my']),
    ...part('register', registerFlow),
    ...part('buying', buyFlow),
    ...part('closed', closedFlow),
  ])
} catch (error) {
  faults.push(`stopped: ${error.stack}`)
  // What every open window showed at that moment.
  for (const [index, page] of (await browser.pages()).entries()) {
    await page.screenshot({ path: path.join(OUT, `stopped-${index}.png`) }).catch(() => {})
    faults.push(`window ${index} was at ${page.url()}`)
  }
} finally {
  await browser.close()
  await app.close()
}
console.log(`${checks} screen checks in ${Math.round((Date.now() - started) / 1000)} s, ${faults.length} problems`)
for (const fault of new Set(faults)) console.log(`- ${fault}`)
process.exit(faults.length ? 1 : 0)
