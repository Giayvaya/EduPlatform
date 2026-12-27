import { L } from '../lib/lang.js'

/**
 * Planned courses. Nothing here is on sale yet.
 *
 * Rules for this file:
 * - `price` stays null until the real MMK price is decided. Never add a sample price.
 * - Do not add ratings, student numbers or pass rates by hand. They must come
 *   from real records once the service is running.
 * - Lessons marked `preview` will be free to watch without signing in.
 * - `openAs` is the address of the course that has opened in its place. The planned one is then hidden.
 */

// Planned lesson length, and the estimated data use at 360p (about 3.2 MB a minute).
export const LESSON_MINUTES = 10
export const LESSON_MB_360P = 32

export const EXAMS = [
  {
    id: 'korean',
    name: L('ကိုရီးယားဘာသာ', 'Korean', '한국어'),
    note: L('အခြေခံ၊ TOPIK၊ EPS-TOPIK', 'Basics, TOPIK, EPS-TOPIK', '기초, TOPIK, EPS-TOPIK'),
    mark: '한',
  },
  {
    id: 'ielts',
    name: L('IELTS', 'IELTS', 'IELTS'),
    note: L('Academic စာမေးပွဲ', 'Academic test', 'Academic 시험'),
    mark: 'Aa',
  },
  {
    id: 'ged',
    name: L('GED', 'GED', 'GED'),
    note: L('ဘာသာရပ် ၄ ခု', 'Four subjects', '4과목'),
    mark: 'x²',
  },
  {
    id: 'igcse',
    name: L('IGCSE', 'IGCSE', 'IGCSE'),
    note: L('ဘာသာရပ်ကုဒ်အလိုက်', 'By subject code', '과목 코드별'),
    mark: '∠',
  },
]

export const LEVELS = [
  { id: 'beginner', name: L('အခြေခံ', 'Beginner', '초급') },
  { id: 'intermediate', name: L('အလယ်အလတ်', 'Intermediate', '중급') },
  { id: 'advanced', name: L('အဆင့်မြင့်', 'Advanced', '고급') },
]

const lesson = (title, preview = false) => ({ title, preview })

export const COURSES = [
  {
    slug: 'korean-basics',
    openAs: 'sample-first-korean',
    exam: 'korean',
    level: 'beginner',
    code: 'KOR',
    letter: 'ㄱ',
    first: true,
    title: L('ကိုရီးယားစာ အခြေခံ', 'Korean Basics', '한국어 기초'),
    summary: L(
      'ဟန်ဂူးလ်အက္ခရာကနေ နေ့စဉ်သုံး ဝါကျတိုလေးတွေအထိ လေ့လာမယ့် သင်တန်းပါ။',
      'From the Hangul alphabet to short everyday sentences.',
      '한글부터 일상에서 쓰는 짧은 문장까지 배우는 과정입니다.',
    ),
    goodFor: L(
      'ကိုရီးယားစာ လုံးဝ မလေ့လာဖူးသေးသူများ',
      'People who have never studied Korean',
      '한국어를 처음 배우는 사람',
    ),
    notFor: L(
      'ဟန်ဂူးလ် ဖတ်တတ်ပြီး ဝါကျရေးတတ်သူများ။ TOPIK I သင်တန်းက ပိုသင့်တော်ပါတယ်။',
      'People who already read Hangul and write sentences. TOPIK I is a better start.',
      '한글을 읽고 문장을 쓸 수 있는 사람. TOPIK I 과정이 더 맞습니다.',
    ),
    units: [
      {
        title: L('အက္ခရာနှင့် အသံထွက်', 'Letters and sounds', '글자와 발음'),
        lessons: [
          lesson(L('ဟန်ဂူးလ် စာလုံးတည်ဆောက်ပုံ', 'How Hangul syllables are built', '한글 글자가 만들어지는 방법'), true),
          lesson(L('သရများ', 'Vowels', '모음')),
          lesson(L('ဗျည်းများ', 'Consonants', '자음')),
          lesson(L('အောက်ဗျည်း (받침)', 'Final consonants (받침)', '받침')),
        ],
      },
      {
        title: L('ပထမဆုံး ဝါကျများ', 'First sentences', '첫 문장'),
        lessons: [
          lesson(L('ကိုယ့်ကိုယ်ကို မိတ်ဆက်ခြင်း', 'Introducing yourself', '자기소개')),
          lesson(L('은/는၊ 이/가၊ 을/를', '은/는, 이/가, 을/를', '은/는, 이/가, 을/를')),
          lesson(L('ဂဏန်းနှင့် အချိန်', 'Numbers and time', '숫자와 시간')),
          lesson(L('ဈေးဝယ်ခြင်း', 'Shopping', '물건 사기')),
        ],
      },
    ],
  },
  {
    slug: 'topik-1',
    exam: 'korean',
    level: 'beginner',
    code: 'TOPIK I',
    letter: '가',
    title: L('TOPIK I ပြင်ဆင်ရေး', 'TOPIK I Preparation', 'TOPIK I 대비'),
    summary: L(
      'TOPIK အဆင့် ၁–၂ အတွက် Listening နဲ့ Reading ကို လေ့ကျင့်မယ့် သင်တန်းပါ။',
      'Listening and reading practice for TOPIK levels 1 and 2.',
      'TOPIK 1~2급 듣기와 읽기를 연습하는 과정입니다.',
    ),
    goodFor: L(
      'ဟန်ဂူးလ် ဖတ်တတ်ပြီး ဝါကျတိုများ နားလည်သူများ',
      'People who read Hangul and understand short sentences',
      '한글을 읽고 짧은 문장을 이해하는 사람',
    ),
    notFor: L(
      'ဟန်ဂူးလ် မဖတ်တတ်သေးသူများ။ အခြေခံသင်တန်းကနေ စပါ။',
      'People who cannot read Hangul yet. Start with Korean Basics.',
      '아직 한글을 못 읽는 사람. 기초 과정부터 시작하세요.',
    ),
    units: [
      {
        title: L('နားထောင်ခြင်း', 'Listening', '듣기'),
        lessons: [
          lesson(L('မေးခွန်းပုံစံများ', 'Question types', '문제 유형'), true),
          lesson(L('စကားပြောတိုများ', 'Short conversations', '짧은 대화')),
        ],
      },
      {
        title: L('ဖတ်ခြင်း', 'Reading', '읽기'),
        lessons: [
          lesson(L('ကြော်ငြာနှင့် အသိပေးစာ', 'Notices and signs', '안내문과 광고')),
          lesson(L('စာပိုဒ်တိုများ', 'Short passages', '짧은 글')),
        ],
      },
    ],
  },
  {
    slug: 'eps-topik',
    exam: 'korean',
    level: 'beginner',
    code: 'EPS',
    letter: '일',
    title: L('EPS-TOPIK ပြင်ဆင်ရေး', 'EPS-TOPIK Preparation', 'EPS-TOPIK 대비'),
    summary: L(
      'EPS-TOPIK ရဲ့ Reading နဲ့ Listening မေးခွန်းပုံစံတွေကို လေ့လာမယ့် သင်တန်းပါ။',
      'Reading and listening question types in EPS-TOPIK.',
      'EPS-TOPIK 읽기와 듣기 문제 유형을 익히는 과정입니다.',
    ),
    goodFor: L(
      'EPS-TOPIK ဖြေဖို့ ကိုယ်တိုင် စာရင်းသွင်းမယ့်သူများ',
      'People who will register for EPS-TOPIK themselves',
      'EPS-TOPIK에 직접 접수할 사람',
    ),
    notFor: L(
      'အလုပ်ရှာပေးဖို့ ဒါမှမဟုတ် ဗီဇာလုပ်ပေးဖို့ လိုသူများ။ ဒီဝန်ဆောင်မှုတွေ မပေးပါဘူး။',
      'People looking for job placement or visa help. We do not offer either.',
      '취업이나 비자 대행을 원하는 사람. 이 서비스는 제공하지 않습니다.',
    ),
    units: [
      {
        title: L('စာမေးပွဲ နားလည်ခြင်း', 'Understanding the test', '시험 이해'),
        lessons: [
          lesson(L('မေးခွန်း ၄၀ ရဲ့ ဖွဲ့စည်းပုံ', 'How the 40 questions are organised', '40문항의 구성'), true),
          lesson(L('လုပ်ငန်းခွင် ဝေါဟာရ', 'Workplace vocabulary', '일터 어휘')),
          lesson(L('ဘေးကင်းရေး ဆိုင်းဘုတ်များ', 'Safety signs', '안전 표지')),
          lesson(L('အလုပ်ညွှန်ကြားချက် နားထောင်ခြင်း', 'Listening to work instructions', '작업 지시 듣기')),
        ],
      },
    ],
  },
  {
    slug: 'ielts-academic',
    openAs: 'sample-ielts-grammar',
    exam: 'ielts',
    level: 'intermediate',
    code: 'IELTS',
    title: L('IELTS Academic အခြေခံ', 'IELTS Academic Foundations', 'IELTS Academic 기초'),
    summary: L(
      'Listening၊ Reading၊ Writing၊ Speaking အပိုင်း ၄ ခုလုံးကို မိတ်ဆက်ပေးမယ့် သင်တန်းပါ။',
      'An introduction to all four parts: Listening, Reading, Writing and Speaking.',
      '듣기, 읽기, 쓰기, 말하기 네 영역을 모두 익히는 과정입니다.',
    ),
    goodFor: L(
      'အင်္ဂလိပ်စာ အလယ်အလတ်အဆင့်ရှိပြီး IELTS ပထမဆုံး ဖြေမယ့်သူများ',
      'Intermediate English learners taking IELTS for the first time',
      '영어 중급 수준으로 IELTS를 처음 보는 사람',
    ),
    notFor: L(
      'IELTS General Training ဖြေမယ့်သူများ',
      'People taking IELTS General Training',
      'IELTS General Training을 볼 사람',
    ),
    units: [
      {
        title: L('အပိုင်း ၄ ခု', 'The four parts', '네 영역'),
        lessons: [
          lesson(L('Band အမှတ်ပေးပုံ', 'How band scores work', '밴드 점수 이해'), true),
          lesson(L('Reading: အချိန်ခွဲဝေခြင်း', 'Reading: managing time', '읽기: 시간 배분')),
          lesson(L('Writing Task 1', 'Writing Task 1', '쓰기 Task 1')),
          lesson(L('Speaking Part 1', 'Speaking Part 1', '말하기 Part 1')),
        ],
      },
    ],
  },
  {
    slug: 'ged-math',
    openAs: 'sample-ged-maths',
    exam: 'ged',
    level: 'intermediate',
    code: 'GED',
    title: L('GED သင်္ချာ', 'GED Mathematical Reasoning', 'GED 수학'),
    summary: L(
      'အင်္ဂလိပ်လို မေးထားတဲ့ သင်္ချာမေးခွန်းတွေကို မြန်မာလို ရှင်းပြပေးမယ့် သင်တန်းပါ။',
      'Maths questions asked in English, explained in Burmese.',
      '영어로 나오는 수학 문제를 미얀마어로 설명하는 과정입니다.',
    ),
    goodFor: L(
      'GED Ready မှာ ၁၄၅ မှတ် ရဖို့ ပြင်ဆင်နေသူများ',
      'People working towards 145 on GED Ready',
      'GED Ready 145점을 목표로 하는 사람',
    ),
    notFor: L(
      'GED အခြားဘာသာရပ်များကို ရှာနေသူများ',
      'People looking for the other GED subjects',
      'GED 다른 과목을 찾는 사람',
    ),
    units: [
      {
        title: L('အခြေခံမှ GED Ready အထိ', 'From basics to GED Ready', '기초부터 GED Ready까지'),
        lessons: [
          lesson(L('အချိုးနှင့် ရာခိုင်နှုန်း', 'Ratios and percentages', '비율과 퍼센트'), true),
          lesson(L('ညီမျှခြင်းများ', 'Equations', '방정식')),
          lesson(L('ဂရပ်ဖ် ဖတ်ခြင်း', 'Reading graphs', '그래프 읽기')),
          lesson(L('GED Ready မဖြေခင် စစ်ဆေးရန်', 'Checklist before GED Ready', 'GED Ready 응시 전 점검')),
        ],
      },
    ],
  },
  {
    slug: 'igcse-maths-0580',
    exam: 'igcse',
    level: 'advanced',
    code: '0580',
    title: L(
      'Cambridge IGCSE သင်္ချာ 0580 (Extended)',
      'Cambridge IGCSE Mathematics 0580 (Extended)',
      'Cambridge IGCSE 수학 0580 (Extended)',
    ),
    summary: L(
      '၂၀၂၅–၂၀၂၇ စာမေးပွဲများအတွက် Extended အဆင့် သင်္ချာသင်တန်း။',
      'Extended tier maths for exams in 2025 to 2027.',
      '2025~2027년 시험용 Extended 단계 수학 과정입니다.',
    ),
    goodFor: L(
      'Cambridge 0580 Extended ကို ၂၀၂၇ ခုနှစ်အထိ ဖြေမယ့်သူများ',
      'Students taking Cambridge 0580 Extended up to 2027',
      '2027년까지 Cambridge 0580 Extended를 볼 학생',
    ),
    notFor: L(
      'Pearson Edexcel ဖြေမယ့်သူများနဲ့ ၂၀၂၈ ခုနှစ်ကစပြီး ဖြေမယ့်သူများ',
      'Pearson Edexcel students, and anyone taking the exam from 2028',
      'Pearson Edexcel 응시자와 2028년 이후 응시자',
    ),
    units: [
      {
        title: L('အဓိက ခေါင်းစဉ်များ', 'Main topics', '주요 단원'),
        lessons: [
          lesson(L('Core နှင့် Extended ကွာခြားချက်', 'Core and Extended compared', 'Core와 Extended 비교'), true),
          lesson(L('အက္ခရာသင်္ချာ', 'Algebra', '대수')),
          lesson(L('တြီဂိုနိုမေတြီ', 'Trigonometry', '삼각비')),
          lesson(L('ဗက်တာများ', 'Vectors', '벡터')),
        ],
      },
    ],
  },
]

export const findCourse = (slug) => COURSES.find((item) => item.slug === slug)
export const findExam = (id) => EXAMS.find((item) => item.id === id)
export const findLevel = (id) => LEVELS.find((item) => item.id === id)
export const countLessons = (course) =>
  course.units.reduce((sum, unit) => sum + unit.lessons.length, 0)
