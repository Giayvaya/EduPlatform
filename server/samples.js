/**
 * Three invented teachers with one course each, to look at the site before real ones exist.
 * The site marks them as samples.
 *
 *   npm run samples -- add
 *   npm run samples -- remove
 *
 * Stop the local server first: the local database allows one program at a time.
 */
import process from 'node:process'
import { pathToFileURL } from 'node:url'
import { makeBook } from './books.js'
import { openConfiguredDatabase, openConfiguredStorage } from './config.js'
import { printPdf } from './pdf.js'
import { Problem } from './problem.js'
import { SAMPLE_EXAMS, SAMPLE_MATERIALS } from './sample-materials.js'
import { SAMPLE_STUDENT } from './sample-student.js'

// Each text is Burmese, English, Korean.
const STAGES = [
  { name: ['အခြေခံ', 'Basics', '기초'], note: ['အစကနေ စလေ့လာမယ့်သူတွေအတွက်ပါ။', 'For people starting from zero.', '처음 시작하는 분을 위한 단계입니다.'] },
  { name: ['အဆင့်မြှင့်', 'Skills', '실력'], note: ['အခြေခံပြီးသွားရင် ဆက်လေ့လာရမယ့် အဆင့်ပါ။', 'The next step after the basics.', '기초를 마친 뒤 이어서 듣는 단계입니다.'] },
  { name: ['စာမေးပွဲလေ့ကျင့်', 'Exam practice', '실전'], note: ['စာမေးပွဲပုံစံအတိုင်း လေ့ကျင့်ပါမယ်။', 'Practice in the form of the real exam.', '실제 시험 형식으로 연습합니다.'] },
]
const ABOUT = [
  'ဒါက ဝဘ်ဆိုက်ပုံစံကို ပြဖို့ လုပ်ထားတဲ့ နမူနာပါ။ တကယ့်ဆရာ မဟုတ်ပါဘူး။ တကယ့်ဆရာရဲ့ ပညာအရည်အချင်းနဲ့ သင်ကြားရေးအတွေ့အကြုံကို ဒီနေရာမှာ ဖော်ပြပါမယ်။',
  'This is a sample made to show the site, not a real person. A real teacher’s qualifications and teaching experience go here.',
  '사이트 모양을 보여 주기 위한 예시이며 실제 인물이 아닙니다. 실제 선생님의 자격과 강의 경력이 이 자리에 들어갑니다.',
]

export const SAMPLES = [
  {
    slug: 'sample-teacher-a',
    exam: 'korean',
    name: ['နမူနာဆရာ A', 'Sample Teacher A', '예시 선생님 A'],
    headline: ['ကိုရီးယားစာကို ပထမဆုံးအကြိမ် လေ့လာမယ့်သူတွေအတွက်', 'For your very first Korean lesson', '한국어를 처음 배우는 분을 위해'],
    course: {
      slug: 'sample-first-korean',
      price: 35000,
      level: 'Beginner',
      title: ['ပထမဆုံး ကိုရီးယားစာ', 'First Korean', '처음 배우는 한국어'],
      intro: ['နှုတ်ဆက်တာနဲ့ ကိုယ့်ကိုယ်ကို မိတ်ဆက်တာကနေ စလေ့လာပါမယ်။', 'Start with greetings and introducing yourself.', '인사와 자기소개부터 시작합니다.'],
      audience: ['ကိုရီးယားစာ လုံးဝမသင်ဖူးသေးတဲ့သူ', 'People who have never studied Korean', '한국어를 한 번도 배운 적이 없는 분'],
      goals: [
        'ကိုယ့်နာမည်နဲ့ အလုပ်အကိုင်ကို ပြောတတ်မယ်\nတခြားသူရဲ့ နာမည်ကို မေးတတ်မယ်\nအနားမှာရှိတဲ့ ပစ္စည်းတွေရဲ့ နာမည်ကို ပြောတတ်မယ်',
        'Say your name and your job\nAsk other people their names\nName the things around you',
        '이름과 직업을 말할 수 있습니다\n다른 사람의 이름을 물을 수 있습니다\n주변 물건의 이름을 말할 수 있습니다',
      ],
      lessons: [
        { title: ['ကိုရီးယားလို မိတ်ဆက်ကြမယ်', 'Introduce yourself in Korean', '한국어로 자기소개하기'], minutes: 1, video: '/samples/korean.mp4' },
        { title: ['နာမည်နဲ့ အလုပ်အကိုင် မေးကြမယ်', 'Ask about names and jobs', '이름과 직업 묻기'], minutes: 1, video: '/samples/korean.mp4' },
        { title: ['ဒါ ဘာလဲ', 'What is this?', '이것은 무엇입니까?'], minutes: 1, video: '/samples/korean.mp4' },
      ],
    },
  },
  {
    slug: 'sample-teacher-b',
    exam: 'ielts',
    name: ['နမူနာဆရာ B', 'Sample Teacher B', '예시 선생님 B'],
    headline: ['IELTS အတွက် လိုအပ်တဲ့ သဒ္ဒါကို ရှင်းရှင်းလင်းလင်း', 'Clear grammar for IELTS', 'IELTS에 필요한 문법을 또렷하게'],
    course: {
      slug: 'sample-ielts-grammar',
      price: 65000,
      level: 'Intermediate',
      title: ['IELTS အတွက် အင်္ဂလိပ်သဒ္ဒါ', 'Grammar for IELTS', 'IELTS 영문법'],
      intro: ['Writing နဲ့ Speaking မှာ မှားတတ်တဲ့ သဒ္ဒါကို ဥပမာတွေနဲ့ လေ့လာပါမယ်။', 'The grammar people get wrong in Writing and Speaking, with examples.', 'Writing과 Speaking에서 자주 틀리는 문법을 예문으로 배웁니다.'],
      audience: ['အခြေခံအင်္ဂလိပ်စာ ရပြီးသား IELTS ဖြေမယ့်သူ', 'IELTS candidates who know basic English', '기초 영어를 알고 IELTS를 준비하는 분'],
      goals: [
        'အတိတ်ကာလပြ ဝါကျတွေကို မှန်မှန်ရွေးတတ်မယ်\nဝါကျရှည်တွေကို ရှင်းရှင်းလင်းလင်း ရေးတတ်မယ်\nဂရပ်အကြောင်း ရေးတဲ့အခါ နှိုင်းယှဉ်တတ်မယ်',
        'Choose the right past tense\nWrite long sentences clearly\nCompare numbers when you describe a graph',
        '과거 시제를 바르게 고를 수 있습니다\n긴 문장을 분명하게 쓸 수 있습니다\n그래프를 설명할 때 수치를 비교할 수 있습니다',
      ],
      lessons: [
        { title: ['Past simple လား၊ Present perfect လား', 'Past simple or present perfect?', '과거형일까, 현재완료일까?'], minutes: 1, video: '/samples/ielts.mp4' },
        { title: ['ဝါကျရှည်တွေကို ဆက်ရေးကြမယ်', 'Joining sentences', '문장 이어 쓰기'], minutes: 1, video: '/samples/ielts.mp4' },
        { title: ['ဂရပ်ထဲက ကိန်းဂဏန်းတွေကို နှိုင်းယှဉ်ကြမယ်', 'Comparing numbers in a graph', '그래프의 수치 비교하기'], minutes: 1, video: '/samples/ielts.mp4' },
      ],
    },
  },
  {
    slug: 'sample-teacher-c',
    exam: 'ged',
    name: ['နမူနာဆရာ C', 'Sample Teacher C', '예시 선생님 C'],
    headline: ['သင်္ချာကို အခြေခံကနေ တစ်ဆင့်ချင်း', 'GED maths, one step at a time', '수학을 기초부터 한 단계씩'],
    course: {
      slug: 'sample-ged-maths',
      price: 55000,
      level: 'Beginner',
      title: ['GED သင်္ချာ အခြေခံ', 'GED Maths Basics', 'GED 수학 기초'],
      intro: ['အပိုင်းကိန်း၊ ရာခိုင်နှုန်းနဲ့ ညီမျှခြင်းကို အစကနေ ပြန်လေ့လာပါမယ်။', 'Fractions, percentages and equations from the beginning.', '분수, 퍼센트, 방정식을 처음부터 다시 배웁니다.'],
      audience: ['သင်္ချာကို ပြန်စလေ့လာချင်တဲ့ GED ဖြေမယ့်သူ', 'GED candidates who want to restart maths', '수학을 다시 시작하려는 GED 준비생'],
      goals: [
        'အပိုင်းကိန်းကို ရာခိုင်နှုန်းအဖြစ် ပြောင်းတတ်မယ်\nလျှော့ဈေးကို တွက်တတ်မယ်\nရိုးရှင်းတဲ့ ညီမျှခြင်းကို ဖြေရှင်းတတ်မယ်',
        'Turn a fraction into a percentage\nWork out a discount\nSolve a simple equation',
        '분수를 퍼센트로 바꿀 수 있습니다\n할인 금액을 계산할 수 있습니다\n간단한 방정식을 풀 수 있습니다',
      ],
      lessons: [
        { title: ['အပိုင်းကိန်းကနေ ရာခိုင်နှုန်းသို့', 'From fractions to percentages', '분수를 퍼센트로 바꾸기'], minutes: 1, video: '/samples/ged.mp4' },
        { title: ['လျှော့ဈေး တွက်ကြမယ်', 'Working out a discount', '할인 금액 계산하기'], minutes: 1, video: '/samples/ged.mp4' },
        { title: ['x ကို ရှာကြမယ်', 'Finding x', 'x 구하기'], minutes: 1, video: '/samples/ged.mp4' },
      ],
    },
  },
]

const three = (field, [my, en, ko]) => ({ [`${field}_my`]: my, [`${field}_en`]: en, [`${field}_ko`]: ko })

async function insert(tx, table, values) {
  const names = Object.keys(values)
  const [row] = await tx.query(
    `INSERT INTO ${table} (${names.join(', ')}) VALUES (${names.map((_, i) => `$${i + 1}`).join(', ')}) RETURNING *`,
    Object.values(values),
  )
  return row
}

export async function removeSamples(db) {
  return db.tx(async (tx) => {
    const mine = 'SELECT slug FROM courses WHERE teacher_id IN (SELECT id FROM teachers WHERE sample)'
    await tx.query('DELETE FROM users WHERE phone = $1', [SAMPLE_STUDENT])
    await tx.query(`DELETE FROM lessons WHERE course_slug IN (${mine})`)
    await tx.query(`DELETE FROM enrollments WHERE course_slug IN (${mine})`)
    await tx.query(`DELETE FROM purchases WHERE method = 'test' AND course_slug IN (${mine})`)
    // Only what this file made: no teacher account behind it and no uploaded file.
    await tx.query(
      `DELETE FROM submissions s WHERE s.instructor_id IS NULL AND s.course_slug IN (${mine})
         AND NOT EXISTS (SELECT 1 FROM files f WHERE f.submission_id = s.id)`,
    )
    await tx.query(`UPDATE invites SET course_slug = NULL WHERE course_slug IN (${mine})`)
    // Stops here, and undoes everything above, if someone made a real lesson in a sample course or really paid for one.
    await tx.query('DELETE FROM courses WHERE teacher_id IN (SELECT id FROM teachers WHERE sample)')
    return (await tx.query('DELETE FROM teachers WHERE sample RETURNING id')).length
  })
}

export async function addSamples(db) {
  await removeSamples(db)
  return db.tx(async (tx) => {
    for (const [index, { slug, exam, name, headline, course }] of SAMPLES.entries()) {
      const teacher = await insert(tx, 'teachers', {
        slug, exam, ...three('name', name), ...three('headline', headline), ...three('about', ABOUT), sample: true, live: true, position: index + 1,
      })
      const stages = []
      for (const [at, stage] of STAGES.entries()) {
        stages.push(await insert(tx, 'stages', { teacher_id: teacher.id, ...three('name', stage.name), ...three('note', stage.note), position: at + 1 }))
      }
      await insert(tx, 'courses', {
        slug: course.slug, exam, teacher_id: teacher.id, stage_id: stages[0].id, level: course.level, price_mmk: course.price, days: 120, live: true,
        ...three('title', course.title), ...three('intro', course.intro), ...three('audience', course.audience), ...three('goals', course.goals),
      })
      await insert(tx, 'exams', { course_slug: course.slug, content: JSON.stringify(SAMPLE_EXAMS[course.slug]), minutes: 10, pass_percent: 60, live: true })
      const work = await insert(tx, 'submissions', {
        course_slug: course.slug, title: course.lessons[0].title[1], transcript: '', rights_confirmed: true, status: 'published',
      })
      for (const [kind, content] of Object.entries(SAMPLE_MATERIALS[course.slug])) {
        await insert(tx, 'materials', {
          submission_id: work.id, kind, version: 1, lang: 'my', status: 'approved', source: 'staff', content: JSON.stringify(content), reviewed_at: new Date(),
        })
      }
      for (const [at, { title: [my, en, ko], minutes, video }] of course.lessons.entries()) {
        await insert(tx, 'lessons', {
          course_slug: course.slug, title: en, title_my: my, title_ko: ko, minutes,
          position: at + 1, is_free: at === 0, sample_video: video, submission_id: at === 0 ? work.id : null,
        })
      }
    }
    return SAMPLES.length
  })
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const run = { add: addSamples, remove: removeSamples }[process.argv[2]]
  if (!run) {
    console.error('Usage: npm run samples -- add | remove')
    process.exit(1)
  }
  const db = await openConfiguredDatabase()
  const storage = openConfiguredStorage()
  try {
    const old = await db.query('SELECT file_id FROM course_books WHERE course_slug = ANY($1)', [SAMPLES.map((sample) => sample.course.slug)])
    console.log(`${await run(db)} sample teachers: ${process.argv[2]} done`)
    for (const { file_id } of old) await storage.remove('materials', file_id)
    if (run === addSamples) {
      for (const { course } of SAMPLES) await makeBook({ db, storage, printPdf }, course.slug)
      console.log('The three textbooks are printed.')
    }
  } catch (error) {
    // The samples themselves are there. Staff can make the books later, on a computer with Chrome.
    if (!(error instanceof Problem)) throw error
    console.error(`The textbooks could not be printed: ${error.code}`)
  } finally {
    await db.close()
  }
}
