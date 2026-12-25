/**
 * Student dashboard demo data
 * ---------------------------
 * Every record below is a DEMO placeholder. It does not describe a real
 * student, a real teacher, an account or an enrolment.
 *
 * Where the real data will come from (see server/db):
 * - DEMO_STUDENT       -> users
 * - ENROLLED_COURSES   -> enrollments, courses, lessons
 * - RECENT_ACTIVITY    -> quiz_attempts
 * - WEEKLY_STUDY_HOURS -> not recorded yet
 * - UPCOMING_SCHEDULE  -> not recorded yet
 */
import { L } from '../lib/lang.js'

export const DASHBOARD_STORAGE_KEYS = {
  COMPLETED_LESSONS: 'eduplatform_demo_completed_lessons_v1',
  COMPLETED_SESSIONS: 'eduplatform_demo_completed_sessions_v1',
}

export const DEMO_STUDENT = { id: 'demo-student-kyle', firstName: 'Kyle' }

export const DASHBOARD_COURSE_CATEGORIES = ['Korean', 'IELTS', 'GED/IGCSE']

// The other categories are written the same way in every language.
export const CATEGORY_NAMES = { Korean: L('ကိုရီးယားဘာသာ', 'Korean', '한국어') }

export const ENROLLED_COURSES = [
  {
    id: 'enrolled-kor-101',
    code: 'KOR 101',
    title: L('ကိုရီးယားစာ အခြေခံ - ဟန်ဂူးလ်နှင့် နေ့စဉ်သုံး သဒ္ဒါ', 'Korean Foundations: Hangul & Everyday Grammar', '한국어 기초: 한글과 일상 문법'),
    category: 'Korean',
    instructor: 'Min-Ji Park',
    thumbnailTheme: 'powder',
    lastAccessed: L('ယနေ့', 'Today', '오늘'),
    summary: L(
      'ဟန်ဂူးလ် ဖတ်နည်း၊ အသံထွက်စည်းမျဉ်းနဲ့ နေ့စဉ်သုံး ယဉ်ကျေးတဲ့ သဒ္ဒါကို အခြေခံကစပြီး လေ့လာပါမယ်။',
      'Build a solid foundation in Hangul reading, pronunciation rules, and polite everyday Korean grammar.',
      '한글 읽기, 발음 규칙, 일상에서 쓰는 높임 문법의 기초를 다집니다.',
    ),
    lessons: [
      { id: 'kor-101-l1', title: L('ဟန်ဂူးလ် ဗျည်းနှင့် သရ အသံများ', 'Hangul Consonants & Vowel Sounds', '한글 자음과 모음 소리'), minutes: 25, defaultCompleted: true },
      { id: 'kor-101-l2', title: L('စာလုံးတည်ဆောက်ပုံနှင့် အရေးလေ့ကျင့်ခန်း', 'Syllable Block Structure & Writing Practice', '글자 구조와 쓰기 연습'), minutes: 30, defaultCompleted: true },
      { id: 'kor-101-l3', title: L('အောက်ဗျည်း (받침) အသံထွက်', 'Final Consonant (받침) Pronunciation', '받침 발음'), minutes: 35, defaultCompleted: true },
      { id: 'kor-101-l4', title: L('အကြောင်းအရာပြ (topic) နှင့် ကတ္တားပြ ဝိဘတ် (은/는, 이/가)', 'Topic & Subject Particles (은/는, 이/가)', '주제와 주어 조사 (은/는, 이/가)'), minutes: 40, defaultCompleted: false },
      { id: 'kor-101-l5', title: L('ယဉ်ကျေးတဲ့ ပစ္စုပ္ပန်ကာလ (-아/어요)', 'Polite Present Tense (-아/어요)', '높임 현재형 (-아/어요)'), minutes: 35, defaultCompleted: false },
    ],
  },
  {
    id: 'enrolled-ielts-201',
    code: 'IELTS 201',
    title: L('IELTS Academic Reading နှင့် Writing - Band 7.0+ နည်းဗျူဟာ', 'IELTS Academic Reading & Writing: Band 7.0+ Strategy', 'IELTS Academic 읽기와 쓰기: Band 7.0+ 전략'),
    category: 'IELTS',
    instructor: 'James Thornton',
    thumbnailTheme: 'lavender',
    lastAccessed: L('မနေ့က', 'Yesterday', '어제'),
    summary: L(
      'Reading မေးခွန်းပုံစံတွေ၊ Task 1 ဒေတာအစီရင်ခံစာနဲ့ Task 2 စာစီစာကုံးကို လေ့ကျင့်ပါမယ်။',
      'Master academic reading question types, Task 1 visual data reports, and coherent Task 2 essays.',
      '읽기 문제 유형, Task 1 자료 설명, 짜임새 있는 Task 2 에세이를 익힙니다.',
    ),
    lessons: [
      { id: 'ielts-201-l1', title: L('စာပိုဒ်တွေကို အမြန်ဖတ်ပြီး အချက်ရှာနည်း', 'Skimming & Scanning Academic Passages', '지문 훑어 읽기와 찾아 읽기'), minutes: 30, defaultCompleted: true },
      { id: 'ielts-201-l2', title: L('True / False / Not Given ဖြေဆိုနည်း', 'True / False / Not Given Precision Strategy', 'True / False / Not Given 정확히 풀기'), minutes: 40, defaultCompleted: true },
      { id: 'ielts-201-l3', title: L('Writing Task 1 - ဇယားနှင့် ပြောင်းလဲမှုကို ဖော်ပြခြင်း', 'Writing Task 1: Describing Trends & Charts', 'Writing Task 1: 추세와 도표 설명하기'), minutes: 45, defaultCompleted: true },
      { id: 'ielts-201-l4', title: L('Writing Task 2 - အဓိကအဆိုနှင့် စာပိုဒ်ချိတ်ဆက်မှု', 'Writing Task 2: Thesis & Paragraph Cohesion', 'Writing Task 2: 주장과 문단 연결'), minutes: 45, defaultCompleted: true },
      { id: 'ielts-201-l5', title: L('အချိန်ကန့်သတ် လေ့ကျင့်ခန်းနှင့် Band သတ်မှတ်ချက် စစ်ဆေးခြင်း', 'Timed Practice Review & Band Rubric Check', '시간 제한 연습과 Band 채점 기준 확인'), minutes: 50, defaultCompleted: false },
    ],
  },
  {
    id: 'enrolled-ged-101',
    code: 'GED 101',
    title: L('GED သင်္ချာ - အက္ခရာသင်္ချာနှင့် ပုစ္ဆာဖြေရှင်းခြင်း', 'GED Mathematical Reasoning: Algebra & Problem Solving', 'GED 수학: 대수와 문제 해결'),
    category: 'GED/IGCSE',
    instructor: 'Daniel Morales',
    thumbnailTheme: 'sage',
    lastAccessed: L('လွန်ခဲ့တဲ့ ၂ ရက်က', '2 days ago', '2일 전'),
    summary: L(
      'အက္ခရာသင်္ချာ ကိန်းတန်း၊ မျဉ်းဖြောင့်ဂရပ်ဖ်၊ မညီမျှခြင်းနဲ့ စာသားပုစ္ဆာတွေကို လေ့ကျင့်ပါမယ်။',
      'Strengthen algebraic expressions, linear graphs, inequalities, and word-problem reasoning for the GED exam.',
      '식, 일차 그래프, 부등식, 문장제 풀이를 탄탄히 합니다.',
    ),
    lessons: [
      { id: 'ged-101-l1', title: L('အချိုး၊ အချိုးတူနှင့် ရာခိုင်နှုန်း ပြောင်းလဲမှု', 'Ratios, Proportions & Percent Change', '비율, 비례, 퍼센트 변화'), minutes: 30, defaultCompleted: true },
      { id: 'ged-101-l2', title: L('အဆင့်များတဲ့ ညီမျှခြင်းများ ဖြေရှင်းနည်း', 'Solving Multi-Step Linear Equations', '여러 단계 일차방정식 풀기'), minutes: 35, defaultCompleted: true },
      { id: 'ged-101-l3', title: L('မျဉ်းစောင်းမှု၊ ဖြတ်မှတ်နှင့် ဂရပ်ဖ်', 'Slope, Intercepts & Coordinate Graphs', '기울기, 절편, 좌표 그래프'), minutes: 40, defaultCompleted: false },
      { id: 'ged-101-l4', title: L('ညီမျှခြင်းစနစ်နှင့် မညီမျှခြင်းများ', 'Systems of Equations & Inequalities', '연립방정식과 부등식'), minutes: 45, defaultCompleted: false },
    ],
  },
  {
    id: 'enrolled-igcse-201',
    code: 'IGCSE 201',
    title: L('IGCSE သိပ္ပံ - ဇီဝ၊ ဓာတုနှင့် ရူပဗေဒ', 'IGCSE Coordinated Sciences: Biology, Chemistry & Physics', 'IGCSE 통합 과학: 생물, 화학, 물리'),
    category: 'GED/IGCSE',
    instructor: 'Dr. Nadia Rahman',
    thumbnailTheme: 'peach',
    lastAccessed: L('လွန်ခဲ့တဲ့ ၃ ရက်က', '3 days ago', '3일 전'),
    summary: L(
      'IGCSE သိပ္ပံရဲ့ အဓိကသဘောတရား၊ စမ်းသပ်မှုပုံစံနဲ့ စာမေးပွဲ ဖြေဆိုနည်းကို ပြန်လေ့လာပါမယ်။',
      'Review core IGCSE scientific principles, experimental design, and structured exam responses.',
      'IGCSE 과학의 핵심 원리, 실험 설계, 서술형 답안 쓰기를 복습합니다.',
    ),
    lessons: [
      { id: 'igcse-201-l1', title: L('ဆဲလ်တည်ဆောက်ပုံနှင့် ဇီဝသယ်ယူမှု', 'Cell Structure & Biological Transport', '세포 구조와 물질 이동'), minutes: 35, defaultCompleted: true },
      { id: 'igcse-201-l2', title: L('အက်တမ်တည်ဆောက်ပုံနှင့် ဓာတုနှောင်ကြိုး', 'Atomic Structure & Chemical Bonding', '원자 구조와 화학 결합'), minutes: 40, defaultCompleted: false },
      { id: 'igcse-201-l3', title: L('အား၊ ရွေ့လျားမှုနှင့် စွမ်းအင်တည်မြဲမှု', 'Forces, Motion & Energy Conservation', '힘, 운동, 에너지 보존'), minutes: 40, defaultCompleted: false },
      { id: 'igcse-201-l4', title: L('စမ်းသပ်မှုဒေတာနှင့် ဂရပ်ဖ် ဖတ်နည်း', 'Experimental Data & Graph Interpretation', '실험 자료와 그래프 해석'), minutes: 35, defaultCompleted: false },
    ],
  },
]

export const RECENT_ACTIVITY = [
  { id: 'act-1', type: 'lesson', title: L('Writing Task 2 - အဓိကအဆိုနှင့် စာပိုဒ်ချိတ်ဆက်မှု', 'Writing Task 2: Thesis & Paragraph Cohesion', 'Writing Task 2: 주장과 문단 연결'), course: 'IELTS 201', date: L('ယနေ့', 'Today', '오늘') },
  { id: 'act-2', type: 'quiz', score: 92, title: L('အောက်ဗျည်း အသံထွက် ဉာဏ်စမ်း', 'Final Consonant Pronunciation Quiz', '받침 발음 퀴즈'), course: 'KOR 101', date: L('မနေ့က', 'Yesterday', '어제') },
  { id: 'act-3', type: 'lesson', title: L('အဆင့်များတဲ့ ညီမျှခြင်းများ ဖြေရှင်းနည်း', 'Solving Multi-Step Linear Equations', '여러 단계 일차방정식 풀기'), course: 'GED 101', date: L('လွန်ခဲ့တဲ့ ၂ ရက်က', '2 days ago', '2일 전') },
  { id: 'act-4', type: 'quiz', score: 88, title: L('IELTS Reading လေ့ကျင့်ခန်း ၃', 'IELTS Academic Reading Drill 3', 'IELTS 읽기 연습 3'), course: 'IELTS 201', date: L('လွန်ခဲ့တဲ့ ၃ ရက်က', '3 days ago', '3일 전') },
  { id: 'act-5', type: 'achievement', title: L('၅ ရက်ဆက်တိုက် လေ့လာခဲ့ပါတယ်', 'Consistent Scholar: 5-Day Study Streak', '5일 연속 공부'), course: 'EduPlatform', date: L('လွန်ခဲ့တဲ့ ၄ ရက်က', '4 days ago', '4일 전') },
]

export const WEEKLY_STUDY_HOURS = [
  { id: 'mon', short: L('လာ', 'Mon', '월'), day: L('တနင်္လာ', 'Mon', '월'), hours: 2.5, focus: L('ကိုရီးယားစာနှင့် IELTS', 'Korean & IELTS', '한국어와 IELTS') },
  { id: 'tue', short: L('ဂါ', 'Tue', '화'), day: L('အင်္ဂါ', 'Tue', '화'), hours: 1.8, focus: L('GED သင်္ချာ', 'GED Math', 'GED 수학') },
  { id: 'wed', short: L('ဟူး', 'Wed', '수'), day: L('ဗုဒ္ဓဟူး', 'Wed', '수'), hours: 3.2, focus: L('IELTS အရေး', 'IELTS Writing', 'IELTS 쓰기') },
  { id: 'thu', short: L('တေး', 'Thu', '목'), day: L('ကြာသပတေး', 'Thu', '목'), hours: 2.0, focus: L('IGCSE သိပ္ပံ', 'IGCSE Sciences', 'IGCSE 과학') },
  { id: 'fri', short: L('ကြာ', 'Fri', '금'), day: L('သောကြာ', 'Fri', '금'), hours: 2.8, focus: L('ကိုရီးယားသဒ္ဒါ', 'Korean Grammar', '한국어 문법') },
  { id: 'sat', short: L('နေ', 'Sat', '토'), day: L('စနေ', 'Sat', '토'), hours: 3.5, focus: L('လေ့ကျင့်ခန်း ပြန်လည်သုံးသပ်ခြင်း', 'Practice Review', '연습 문제 복습') },
  { id: 'sun', short: L('နွေ', 'Sun', '일'), day: L('တနင်္ဂနွေ', 'Sun', '일'), hours: 1.7, focus: L('အပတ်စဉ် ပြန်လှန်လေ့လာခြင်း', 'Weekly Recap', '한 주 정리') },
]

export const WEEKLY_GOAL_HOURS = 15

export const UPCOMING_SCHEDULE = [
  { id: 'sched-1', subject: L('ကိုရီးယားစာ - ဝိဘတ် လေ့ကျင့်ခန်း (은/는, 이/가)', 'Korean Foundations: Particle Practice (은/는, 이/가)', '한국어 기초: 조사 연습 (은/는, 이/가)'), category: 'Korean', date: L('ယနေ့', 'Today', '오늘'), time: '16:00 – 16:45', defaultCompleted: false },
  { id: 'sched-2', subject: L('IELTS Writing Task 2 - အချိန်ကန့်သတ် စာစီစာကုံး အကြမ်း', 'IELTS Writing Task 2: Timed Essay Outline', 'IELTS Writing Task 2: 시간 안에 개요 쓰기'), category: 'IELTS', date: L('မနက်ဖြန်', 'Tomorrow', '내일'), time: '10:30 – 11:30', defaultCompleted: false },
  { id: 'sched-3', subject: L('GED သင်္ချာ - မျဉ်းဖြောင့်ဂရပ်ဖ်နှင့် မျဉ်းစောင်းမှု', 'GED Math: Linear Graphs & Slope Review', 'GED 수학: 일차 그래프와 기울기 복습'), category: 'GED/IGCSE', date: L('နောက် ၂ ရက်', 'In 2 days', '2일 뒤'), time: '14:00 – 15:00', defaultCompleted: false },
  { id: 'sched-4', subject: L('IGCSE သိပ္ပံ - အက်တမ်တည်ဆောက်ပုံ အနှစ်ချုပ်', 'IGCSE Sciences: Atomic Structure Summary Notes', 'IGCSE 과학: 원자 구조 요약 노트'), category: 'GED/IGCSE', date: L('နောက် ၃ ရက်', 'In 3 days', '3일 뒤'), time: '11:00 – 12:00', defaultCompleted: false },
]

export const DEMO_ACHIEVEMENTS_COUNT = 6

export const DEMO_STUDY_NOTES = [
  {
    id: 'note-1',
    course: 'KOR 101',
    title: L('은/는 နှင့် 이/가 ကွာခြားချက်', 'Key Differences: 은/는 vs 이/가', '은/는과 이/가의 차이'),
    excerpt: L(
      'အကြောင်းအရာတစ်ခုကို စပြောတဲ့အခါ ဒါမှမဟုတ် နှိုင်းယှဉ်တဲ့အခါ 은/는 ကို သုံးပြီး၊ ဘယ်သူလုပ်တာလဲဆိုတာကို အလေးပေးချင်ရင် 이/가 ကို သုံးပါတယ်။',
      'Use 은/는 to introduce a topic or contrast; use 이/가 to emphasize the subject performing the action.',
      '주제를 꺼내거나 대조할 때는 은/는, 행동하는 주어를 강조할 때는 이/가를 씁니다.',
    ),
    updatedAt: L('လွန်ခဲ့တဲ့ ၂ ရက်က ပြင်ထားတယ်', 'Updated 2 days ago', '2일 전 수정'),
  },
  {
    id: 'note-2',
    course: 'IELTS 201',
    title: L('Task 2 စာပိုဒ် တည်ဆောက်ပုံ', 'Task 2 Body Paragraph Structure', 'Task 2 본문 문단 구조'),
    excerpt: L(
      'အဓိကဝါကျ → ရှင်းလင်းချက် → ဥပမာ → အဓိကအဆိုကို ပြန်ချိတ်ဆက်ခြင်း။',
      'Topic sentence → Explanation → Concrete academic example → Link back to thesis statement.',
      '주제문 → 설명 → 구체적인 예 → 주장으로 다시 연결.',
    ),
    updatedAt: L('မနေ့က ပြင်ထားတယ်', 'Updated yesterday', '어제 수정'),
  },
  {
    id: 'note-3',
    course: 'GED 101',
    title: L('မျဉ်းဖြောင့် ပုံသေနည်း အကျဉ်း', 'Slope-Intercept Formula Quick Reference', '일차함수 공식 한눈에 보기'),
    excerpt: L(
      'y = mx + b မှာ m က မျဉ်းရဲ့ စောင်းမှု (slope) ဖြစ်ပြီး b က မျဉ်းက y ဝင်ရိုးကို ဖြတ်တဲ့အမှတ် ဖြစ်ပါတယ်။',
      'y = mx + b, where m is the slope (rise/run) and b is the point where the line crosses the y-axis.',
      'y = mx + b에서 m은 기울기, b는 직선이 y축과 만나는 점입니다.',
    ),
    updatedAt: L('လွန်ခဲ့တဲ့ ၃ ရက်က ပြင်ထားတယ်', 'Updated 3 days ago', '3일 전 수정'),
  },
]
