/**
 * Demo Course Catalog Data & Future-Ready Course Schema
 * ---------------------------------------------------------------------------
 * All courses below are DEMO sample entries for layout and UI development.
 * None of the instructors, syllabi, or materials represent real live courses.
 *
 * When connecting a real backend/database later, replace `DEMO_COURSES` with
 * an API fetch that returns objects matching this structure:
 *
 * Course Record Shape (Future-Ready):
 * {
 *   id: string,                     // Unique database ID
 *   slug: string,                   // URL-friendly identifier
 *   title: Text,                    // Course title. Text = L(Burmese, English, Korean)
 *   category: 'Korean' | 'IELTS' | 'GED/IGCSE',
 *   difficulty: 'Beginner' | 'Intermediate' | 'Advanced',
 *   duration: string,               // Estimated completion time
 *   shortDescription: string,       // Summary shown on catalog cards
 *   fullDescription: string,        // Detailed overview for course detail page
 *   isDemo: boolean,                // True for sample placeholder data
 *   status: 'demo' | 'draft' | 'published' | 'archived', // For instructor dashboard
 *   thumbnail: {
 *     code: string,                 // Short academic code (e.g., "KOR 101")
 *     label: string,                // Discipline subtitle shown on placeholder cover
 *     accent: 'navy' | 'slate' | 'steel',
 *   },
 *   instructor: {
 *     id: string,                   // Future instructor profile ID
 *     name: string,                 // Sample instructor name (demo)
 *     role: string,                 // Sample title/department
 *     bio: string | null,           // Future instructor profile bio
 *     isDemo: boolean,
 *   },
 *   // Future Course Management Placeholders:
 *   // Sections will hold video lectures, downloadable PDFs, and quizzes.
 *   sections: Array<{
 *     id: string,
 *     title: string,
 *     lessons: Array<{
 *       id: string,
 *       title: string,
 *       type: 'video' | 'reading' | 'quiz',
 *       videoUrl: string | null,
 *       resources: Array<{ id: string, title: string, fileUrl: string }>,
 *     }>,
 *   }>,
 *   enrollment: {
 *     enabled: boolean,             // Will be true once enrollment is built
 *     trackProgress: boolean,       // Ready for student progress tracking
 *   },
 * }
 */

import { L } from '../lib/lang.js'
import { findLevel } from './courses.js'

export const COURSE_CATEGORIES = ['Korean', 'IELTS', 'GED/IGCSE']

export const DIFFICULTY_LEVELS = ['Beginner', 'Intermediate', 'Advanced']

// The filters use the English words. This is how they are shown.
export const DIFFICULTY_NAMES = Object.fromEntries(
  DIFFICULTY_LEVELS.map((level) => [level, findLevel(level.toLowerCase()).name]),
)

export const DEMO_COURSES = [
  // -------------------------------------------------------------------------
  // KOREAN
  // -------------------------------------------------------------------------
  {
    id: 'demo-kor-101',
    slug: 'korean-hangul-foundations',
    title: L('ကိုရီးယားစာ အခြေခံ - ဟန်ဂူးလ်၊ အသံထွက်နှင့် နေ့စဉ်သုံး သဒ္ဒါ', 'Korean Foundations: Hangul, Pronunciation & Everyday Grammar', '한국어 기초: 한글, 발음, 일상 문법'),
    category: 'Korean',
    difficulty: 'Beginner',
    duration: L('၆ ပတ် (တစ်ပတ် ၃ နာရီ)', '6 weeks (3 hrs/week)', '6주 (주 3시간)'),
    shortDescription:
      L('ဟန်ဂူးလ်ကို မှန်မှန်ကန်ကန် ဖတ်တတ် ရေးတတ်လာပြီး အခြေခံဝေါဟာရတွေနဲ့ နေ့စဉ်သုံး ယဉ်ကျေးတဲ့ ဝါကျတွေကို ပြောတတ်လာပါမယ်။', 'Learn to read and write Hangul accurately, build core vocabulary, and form polite everyday Korean sentences.', '한글을 정확히 읽고 쓰며, 기본 어휘를 익혀 일상에서 쓰는 공손한 문장을 만듭니다.'),
    fullDescription:
      L('ကိုရီးယားအက္ခရာ (ဟန်ဂူးလ်)၊ စာလုံးပေါင်းစပ်ပုံ၊ အခြေခံ ဝိဘတ်တွေနဲ့ ရိုးရိုးရှင်းရှင်း စကားပြောပုံတွေကို အစကနေ အဆင့်လိုက် သင်ပေးတဲ့ နမူနာသင်တန်းပါ။', 'A structured introductory sample course covering the Korean alphabet (Hangul), syllable block rules, foundational grammar particles, and basic conversational structures.', '한글, 글자를 만드는 규칙, 기본 조사, 기초 회화 표현을 차근차근 배우는 입문용 예시 강좌입니다.'),
    isDemo: true,
    status: 'demo',
    thumbnail: {
      code: 'KOR 101',
      label: L('ကိုရီးယားဘာသာ', 'Korean Language', '한국어'),
      accent: 'navy',
    },
    instructor: {
      id: 'demo-inst-1',
      name: 'Min-Ji Park',
      role: L('ကိုရီးယားဘာသာ သင်ရိုး (နမူနာ)', 'Korean Language Curriculum (Demo)', '한국어 교육과정 (예시)'),
      bio: null,
      isDemo: true,
    },
    sections: [
      {
        id: 'sec-1',
        title: L('အပိုင်း ၁ - ဟန်ဂူးလ် ဗျည်း၊ သရနှင့် စာလုံးပေါင်းစပ်ပုံ (စီစဉ်ဆဲ)', 'Module 1: Hangul Consonants, Vowels & Syllable Blocks (Planned)', '1단원: 한글 자음, 모음과 글자 구조 (예정)'),
        lessons: [],
      },
      {
        id: 'sec-2',
        title: L('အပိုင်း ၂ - မသိမဖြစ် ဝိဘတ်များနှင့် ယဉ်ကျေးတဲ့ အပြောအဆို (စီစဉ်ဆဲ)', 'Module 2: Essential Particles & Polite Speech Levels (Planned)', '2단원: 필수 조사와 높임 표현 (예정)'),
        lessons: [],
      },
    ],
    enrollment: {
      enabled: false,
      trackProgress: true,
    },
  },
  {
    id: 'demo-kor-201',
    slug: 'intermediate-korean-topik-prep',
    title: L('ကိုရီးယား အလယ်အလတ် သဒ္ဒါ - TOPIK I ကနေ II အထိ', 'Intermediate Korean Grammar & TOPIK I–II Bridge', '한국어 중급 문법과 TOPIK I–II 연결 과정'),
    category: 'Korean',
    difficulty: 'Intermediate',
    duration: L('၈ ပတ် (တစ်ပတ် ၄ နာရီ)', '8 weeks (4 hrs/week)', '8주 (주 4시간)'),
    shortDescription:
      L('TOPIK ဖြေဖို့အတွက် စာဖတ်နားလည်မှု၊ ဝါကျရှည်တွေကို ဆက်စပ်ပုံနဲ့ ရင်းနှီးတဲ့အပြော ယဉ်ကျေးတဲ့အပြော ကွာခြားပုံကို လေ့ကျင့်ပါမယ်။', 'Strengthen reading comprehension, complex sentence connectors, and formal/informal registers for TOPIK preparation.', 'TOPIK 준비를 위해 독해력, 복잡한 연결 표현, 격식체와 비격식체를 다집니다.'),
    fullDescription:
      L('ဟန်ဂူးလ်ကို ချောချောမွေ့မွေ့ ဖတ်တတ်ပြီး အလယ်အလတ်အဆင့် သဒ္ဒါ၊ စာပိုဒ်ဖတ်ခြင်းနဲ့ နားထောင်ခြင်းကို ဆက်လေ့လာချင်သူတွေအတွက် ပြင်ဆင်ထားပါတယ်။', 'Designed for learners who already read Hangul comfortably and want to expand into intermediate grammar patterns, structured reading passages, and listening comprehension.', '한글을 편하게 읽을 수 있고 중급 문법, 지문 읽기, 듣기로 나아가고 싶은 학습자를 위한 강좌입니다.'),
    isDemo: true,
    status: 'demo',
    thumbnail: {
      code: 'KOR 201',
      label: L('ကိုရီးယားဘာသာ', 'Korean Language', '한국어'),
      accent: 'slate',
    },
    instructor: {
      id: 'demo-inst-2',
      name: 'Hyun-Woo Kim',
      role: L('လက်တွေ့သုံး ကိုရီးယားဘာသာ (နမူနာ)', 'Applied Korean Studies (Demo)', '응용 한국어 (예시)'),
      bio: null,
      isDemo: true,
    },
    sections: [
      {
        id: 'sec-1',
        title: L('အပိုင်း ၁ - ဝါကျဆက်နည်းနှင့် အကြောင်းပြ၊ နှိုင်းယှဉ် အသုံးများ (စီစဉ်ဆဲ)', 'Module 1: Clause Connectors & Expressing Cause/Contrast (Planned)', '1단원: 연결 어미와 이유·대조 표현 (예정)'),
        lessons: [],
      },
      {
        id: 'sec-2',
        title: L('အပိုင်း ၂ - စာတိုများ ဖတ်ခြင်းနှင့် TOPIK လေ့ကျင့်ခန်း (စီစဉ်ဆဲ)', 'Module 2: Reading Short Essays & TOPIK Practice Sets (Planned)', '2단원: 짧은 글 읽기와 TOPIK 연습 문제 (예정)'),
        lessons: [],
      },
    ],
    enrollment: {
      enabled: false,
      trackProgress: true,
    },
  },
  {
    id: 'demo-kor-301',
    slug: 'advanced-korean-academic-reading',
    title: L('ကိုရီးယား အဆင့်မြင့် အဖတ်၊ အရေးနှင့် TOPIK II စာစီစာကုံး', 'Advanced Korean Academic Reading, Writing & TOPIK II Essay Skills', '한국어 고급 학술 읽기·쓰기와 TOPIK II 작문'),
    category: 'Korean',
    difficulty: 'Advanced',
    duration: L('၁၀ ပတ် (တစ်ပတ် ၅ နာရီ)', '10 weeks (5 hrs/week)', '10주 (주 5시간)'),
    shortDescription:
      L('ကိုရီးယား သတင်းနဲ့ ဆောင်းပါးတွေကို ခွဲခြမ်းဖတ်ရှုပြီး စာရေးဟန်ကို ပြုပြင်ရင်း TOPIK II စာစီစာကုံးကို လေ့ကျင့်ပါမယ်။', 'Analyze formal Korean articles, refine academic writing conventions, and practice structured TOPIK II essay tasks.', '격식 있는 한국어 글을 분석하고 학술적 글쓰기 방식을 다듬으며 TOPIK II 작문을 연습합니다.'),
    fullDescription:
      L('တရားဝင်သုံး ကိုရီးယားစကား၊ တရုတ်မူရင်း ပညာရပ်ဝေါဟာရ၊ ခွဲခြမ်းစိတ်ဖြာပြီး ဖတ်နည်းနဲ့ အမှတ်ကောင်းရမယ့် စာစီစာကုံး ဖွဲ့စည်းပုံကို အဓိကထားတဲ့ အဆင့်မြင့် နမူနာသင်တန်းပါ။', 'An upper-level sample syllabus focused on formal Korean discourse, Sino-Korean academic vocabulary, analytical reading, and high-scoring essay organization.', '격식체 담화, 한자어 학술 어휘, 분석적 읽기, 높은 점수를 받는 글 구성에 집중하는 고급 예시 강좌입니다.'),
    isDemo: true,
    status: 'demo',
    thumbnail: {
      code: 'KOR 301',
      label: L('ကိုရီးယားဘာသာ', 'Korean Language', '한국어'),
      accent: 'steel',
    },
    instructor: {
      id: 'demo-inst-3',
      name: 'Soo-Jin Lee',
      role: L('ကိုရီးယား အဆင့်မြင့် အရေး (နမူနာ)', 'Advanced Korean Writing (Demo)', '한국어 고급 쓰기 (예시)'),
      bio: null,
      isDemo: true,
    },
    sections: [
      {
        id: 'sec-1',
        title: L('အပိုင်း ၁ - တရားဝင်အသုံးနှင့် သတင်းဆောင်းပါး ခွဲခြမ်းဖတ်ခြင်း (စီစဉ်ဆဲ)', 'Module 1: Formal Discourse & News Article Analysis (Planned)', '1단원: 격식체와 신문 기사 분석 (예정)'),
        lessons: [],
      },
      {
        id: 'sec-2',
        title: L('အပိုင်း ၂ - TOPIK II အရေး မေးခွန်း ၅၃ နှင့် ၅၄ ဖြေနည်း (စီစဉ်ဆဲ)', 'Module 2: TOPIK II Writing Task 53 & 54 Frameworks (Planned)', '2단원: TOPIK II 쓰기 53·54번 구성법 (예정)'),
        lessons: [],
      },
    ],
    enrollment: {
      enabled: false,
      trackProgress: true,
    },
  },

  // -------------------------------------------------------------------------
  // IELTS
  // -------------------------------------------------------------------------
  {
    id: 'demo-ielts-101',
    slug: 'ielts-academic-foundations',
    title: L('IELTS Academic အခြေခံ - စာမေးပွဲပုံစံနှင့် အဓိကစွမ်းရည်များ', 'IELTS Academic Foundations: Test Format & Core Skills', 'IELTS Academic 기초: 시험 구성과 핵심 능력'),
    category: 'IELTS',
    difficulty: 'Beginner',
    duration: L('၆ ပတ် (တစ်ပတ် ၄ နာရီ)', '6 weeks (4 hrs/week)', '6주 (주 4시간)'),
    shortDescription:
      L('IELTS Academic ရဲ့ Listening၊ Reading၊ Writing၊ Speaking အပိုင်း ၄ ခုလုံးကို အမှတ်ပေးပုံနဲ့တကွ ရှင်းရှင်းလင်းလင်း နားလည်သွားပါမယ်။', 'Understand all four IELTS Academic sections—Listening, Reading, Writing, and Speaking—with clear scoring rubrics.', 'IELTS Academic의 듣기, 읽기, 쓰기, 말하기 네 영역을 채점 기준과 함께 이해합니다.'),
    fullDescription:
      L('IELTS band အမှတ်ရဲ့ အဓိပ္ပာယ်၊ အချိန်ခွဲဝေနည်းနဲ့ အင်္ဂလိပ်စာ လေ့လာတဲ့အခါ ရှိသင့်တဲ့ အလေ့အကျင့်တွေကို စလေ့လာသူတွေ နားလည်လွယ်အောင် ရှင်းပြပေးတဲ့ နမူနာသင်တန်းပါ။', 'A beginner-friendly sample course that demystifies IELTS band descriptors, time management strategies, and core academic English habits.', 'IELTS 밴드 기준, 시간 관리 방법, 학술 영어 공부 습관을 처음 배우는 사람도 알기 쉽게 풀어 주는 예시 강좌입니다.'),
    isDemo: true,
    status: 'demo',
    thumbnail: {
      code: 'IELTS 101',
      label: L('IELTS ပြင်ဆင်ရေး', 'IELTS Preparation', 'IELTS 대비'),
      accent: 'navy',
    },
    instructor: {
      id: 'demo-inst-4',
      name: 'Claire Bennett',
      role: L('အင်္ဂလိပ်စာ စာမေးပွဲ ကျွမ်းကျင်သူ (နမူနာ)', 'English Assessment Specialist (Demo)', '영어 평가 전문가 (예시)'),
      bio: null,
      isDemo: true,
    },
    sections: [
      {
        id: 'sec-1',
        title: L('အပိုင်း ၁ - Band အမှတ်ပေးပုံနှင့် Listening၊ Reading ဖြေနည်း (စီစဉ်ဆဲ)', 'Module 1: Band Descriptors & Listening/Reading Strategies (Planned)', '1단원: 밴드 기준과 듣기·읽기 전략 (예정)'),
        lessons: [],
      },
      {
        id: 'sec-2',
        title: L('အပိုင်း ၂ - Writing Task 1 နှင့် Speaking Part 1 မိတ်ဆက် (စီစဉ်ဆဲ)', 'Module 2: Introduction to Writing Task 1 & Speaking Part 1 (Planned)', '2단원: Writing Task 1과 Speaking Part 1 입문 (예정)'),
        lessons: [],
      },
    ],
    enrollment: {
      enabled: false,
      trackProgress: true,
    },
  },
  {
    id: 'demo-ielts-201',
    slug: 'ielts-reading-writing-band-7',
    title: L('IELTS Academic Reading နှင့် Writing - Band 7.0+ နည်းဗျူဟာ', 'IELTS Academic Reading & Writing: Band 7.0+ Strategy', 'IELTS Academic 읽기와 쓰기: Band 7.0+ 전략'),
    category: 'IELTS',
    difficulty: 'Intermediate',
    duration: L('၈ ပတ် (တစ်ပတ် ၅ နာရီ)', '8 weeks (5 hrs/week)', '8주 (주 5시간)'),
    shortDescription:
      L('စာကို အမြန်ဖတ်နည်း၊ True/False/Not Given ဖြေနည်း၊ Task 1 မှာ ဒေတာဖော်ပြနည်းနဲ့ Task 2 စာစီစာကုံးကို ချိတ်ဆက်မိအောင် ရေးနည်းကို လေ့ကျင့်ပါမယ်။', 'Master skimming, True/False/Not Given questions, data description for Task 1, and coherent Task 2 essays.', '훑어 읽기, True/False/Not Given 문제, Task 1 자료 설명, 짜임새 있는 Task 2 에세이를 익힙니다.'),
    fullDescription:
      L('စာပိုဒ် ဖွဲ့စည်းနည်း၊ စကားလုံး တိတိကျကျ သုံးနည်းနဲ့ အချိန်သတ်မှတ်ပြီး ဖတ်တဲ့ လေ့ကျင့်ခန်းတွေနဲ့ Band 6.0 ကနေ 7.0 အထက် ရောက်အောင် အဓိကထား လေ့ကျင့်ပါမယ်။', 'Focused on bridging the gap from Band 6.0 to Band 7.0+ through structured paragraph development, lexical precision, and timed academic reading drills.', '문단 구성, 정확한 어휘, 시간제한 읽기 훈련으로 Band 6.0에서 7.0 이상으로 올라가는 데 집중합니다.'),
    isDemo: true,
    status: 'demo',
    thumbnail: {
      code: 'IELTS 201',
      label: L('IELTS ပြင်ဆင်ရေး', 'IELTS Preparation', 'IELTS 대비'),
      accent: 'slate',
    },
    instructor: {
      id: 'demo-inst-5',
      name: 'James Thornton',
      role: L('Academic Writing နှင့် IELTS (နမူနာ)', 'Academic Writing & IELTS (Demo)', '학술 글쓰기와 IELTS (예시)'),
      bio: null,
      isDemo: true,
    },
    sections: [
      {
        id: 'sec-1',
        title: L('အပိုင်း ၁ - အမှားနည်းအောင် ဖတ်ဖြေနည်း (စီစဉ်ဆဲ)', 'Module 1: High-Accuracy Reading Techniques (Planned)', '1단원: 정답률을 높이는 읽기 방법 (예정)'),
        lessons: [],
      },
      {
        id: 'sec-2',
        title: L('အပိုင်း ၂ - Task 1 ဇယားဖတ်နည်းနှင့် Task 2 အကြောင်းပြ ရေးနည်း (စီစဉ်ဆဲ)', 'Module 2: Task 1 Visual Data & Task 2 Argumentation (Planned)', '2단원: Task 1 시각 자료와 Task 2 논증 (예정)'),
        lessons: [],
      },
    ],
    enrollment: {
      enabled: false,
      trackProgress: true,
    },
  },
  {
    id: 'demo-ielts-301',
    slug: 'ielts-mastery-speaking-writing',
    title: L('IELTS အဆင့်မြင့် ဆွေးနွေးပွဲ - Band 8.0+ Writing နှင့် Speaking', 'IELTS Mastery Seminar: Band 8.0+ Writing & Speaking Precision', 'IELTS 심화 세미나: Band 8.0+ 쓰기와 말하기'),
    category: 'IELTS',
    difficulty: 'Advanced',
    duration: L('၆ ပတ် (တစ်ပတ် ၄ နာရီ)', '6 weeks (4 hrs/week)', '6주 (주 4시간)'),
    shortDescription:
      L('အမြင့်ဆုံး band အမှတ်တွေ ရဖို့ သဒ္ဒါစုံစုံလင်လင် သုံးနည်း၊ အကြောင်းပြချက် နက်နက်နဲနဲ ပေးနည်းနဲ့ ချက်ချင်း ချောချောမွေ့မွေ့ ပြောနည်းကို လေ့ကျင့်ပါမယ်။', 'Refine grammatical range, nuanced argumentation, and fluent spontaneous speaking for top-band academic scores.', '최상위 밴드를 목표로 다양한 문법, 섬세한 논증, 막힘없는 즉석 말하기를 다듬습니다.'),
    fullDescription:
      L('IELTS Academic Writing နဲ့ Speaking မှာ Band 8.0 အထက် လိုအပ်တဲ့ တက္ကသိုလ်ဝင်ခွင့် လျှောက်မယ့်သူတွေအတွက် အဆင့်မြင့် နမူနာသင်တန်းပါ။', 'An advanced sample seminar targeting university applicants who need Band 8.0+ performance in IELTS Academic Writing and Speaking.', 'IELTS Academic 쓰기와 말하기에서 Band 8.0 이상이 필요한 대학 지원자를 위한 고급 예시 세미나입니다.'),
    isDemo: true,
    status: 'demo',
    thumbnail: {
      code: 'IELTS 301',
      label: L('IELTS ပြင်ဆင်ရေး', 'IELTS Preparation', 'IELTS 대비'),
      accent: 'steel',
    },
    instructor: {
      id: 'demo-inst-6',
      name: 'Dr. Amelia Grant',
      role: L('အသုံးချ ဘာသာဗေဒ (နမူနာ)', 'Applied Linguistics (Demo)', '응용언어학 (예시)'),
      bio: null,
      isDemo: true,
    },
    sections: [
      {
        id: 'sec-1',
        title: L('အပိုင်း ၁ - စာပိုဒ်ချိတ်ဆက်မှု၊ လေသံနှင့် ဝါကျရှည် ရေးနည်း (စီစဉ်ဆဲ)', 'Module 1: Cohesion, Tone & Complex Sentence Control (Planned)', '1단원: 응집성, 어조, 복합문 다루기 (예정)'),
        lessons: [],
      },
      {
        id: 'sec-2',
        title: L('အပိုင်း ၂ - Speaking Part 2 နှင့် 3 ဆွေးနွေးပြောဆို လေ့ကျင့်ခန်း (စီစဉ်ဆဲ)', 'Module 2: Speaking Part 2 & 3 Abstract Discussion Drills (Planned)', '2단원: Speaking Part 2·3 토론 연습 (예정)'),
        lessons: [],
      },
    ],
    enrollment: {
      enabled: false,
      trackProgress: true,
    },
  },

  // -------------------------------------------------------------------------
  // GED / IGCSE
  // -------------------------------------------------------------------------
  {
    id: 'demo-ged-101',
    slug: 'ged-mathematical-reasoning-essentials',
    title: L('GED သင်္ချာ - အက္ခရာသင်္ချာနှင့် ပုစ္ဆာဖြေရှင်းနည်း အခြေခံ', 'GED Mathematical Reasoning: Algebra & Problem Solving Essentials', 'GED 수학: 대수와 문제 해결 기초'),
    category: 'GED/IGCSE',
    difficulty: 'Beginner',
    duration: L('၈ ပတ် (တစ်ပတ် ၄ နာရီ)', '8 weeks (4 hrs/week)', '8주 (주 4시간)'),
    shortDescription:
      L('GED သင်္ချာ သင်ရိုးအတိုင်း ဂဏန်းသင်္ချာ၊ မျဉ်းဖြောင့်ညီမျှခြင်း၊ ဖန်ရှင်နဲ့ ဂျီသြမေတြီကို ယုံယုံကြည်ကြည် တွက်တတ်လာပါမယ်။', 'Build confidence in arithmetic, linear equations, functions, and geometry aligned with the GED Math syllabus.', 'GED 수학 범위에 맞춰 사칙연산, 일차방정식, 함수, 기하를 자신 있게 풀 수 있도록 연습합니다.'),
    fullDescription:
      L('တွက်ချက်စဉ်းစားတဲ့ အခြေခံကို ခိုင်မာအောင် လေ့ကျင့်ပြီး GED သင်္ချာ ဖြေနိုင်ဖို့ တစ်ဆင့်ချင်း ပြင်ဆင်ပေးတဲ့ နမူနာသင်တန်းပါ။', 'A step-by-step sample foundation course designed to strengthen core quantitative reasoning skills and prepare learners for GED Mathematical Reasoning.', '수리 사고의 기초를 다지고 GED 수학 시험을 단계별로 준비하는 예시 강좌입니다.'),
    isDemo: true,
    status: 'demo',
    thumbnail: {
      code: 'GED 101',
      label: 'GED / IGCSE',
      accent: 'navy',
    },
    instructor: {
      id: 'demo-inst-7',
      name: 'Daniel Morales',
      role: L('အထက်တန်း သင်္ချာ (နမူနာ)', 'Secondary Mathematics (Demo)', '중등 수학 (예시)'),
      bio: null,
      isDemo: true,
    },
    sections: [
      {
        id: 'sec-1',
        title: L('အပိုင်း ၁ - အချိုး၊ ရာခိုင်နှုန်းနှင့် အက္ခရာကိန်းတန်းများ (စီစဉ်ဆဲ)', 'Module 1: Ratios, Percentages & Algebraic Expressions (Planned)', '1단원: 비율, 퍼센트, 대수식 (예정)'),
        lessons: [],
      },
      {
        id: 'sec-2',
        title: L('အပိုင်း ၂ - မျဉ်းဖြောင့်ဂရပ်ဖ်၊ မညီမျှခြင်းနှင့် ဂျီသြမေတြီ အခြေခံ (စီစဉ်ဆဲ)', 'Module 2: Linear Graphs, Inequalities & Geometry Basics (Planned)', '2단원: 직선 그래프, 부등식, 기하 기초 (예정)'),
        lessons: [],
      },
    ],
    enrollment: {
      enabled: false,
      trackProgress: true,
    },
  },
  {
    id: 'demo-igcse-201',
    slug: 'igcse-coordinated-sciences',
    title: L('IGCSE သိပ္ပံ - ဇီဝ၊ ဓာတုနှင့် ရူပဗေဒ အခြေခံသဘောတရားများ', 'IGCSE Sciences: Core Concepts in Biology, Chemistry & Physics', 'IGCSE 과학: 생물, 화학, 물리 핵심 개념'),
    category: 'GED/IGCSE',
    difficulty: 'Intermediate',
    duration: L('၁၂ ပတ် (တစ်ပတ် ၅ နာရီ)', '12 weeks (5 hrs/week)', '12주 (주 5시간)'),
    shortDescription:
      L('IGCSE သင်ရိုးထဲက အဓိက သိပ္ပံသဘောတရား၊ စမ်းသပ်ချက် ပြုလုပ်ပုံနဲ့ စာမေးပွဲပုံစံ မေးခွန်းတွေကို ပြန်လေ့လာပါမယ်။', 'Review key scientific principles, experimental design, and structured exam-style questions across the IGCSE syllabus.', 'IGCSE 전 범위의 핵심 과학 원리, 실험 설계, 시험형 문제를 복습합니다.'),
    fullDescription:
      L('IGCSE ဇီဝဗေဒ၊ ဓာတုဗေဒနဲ့ ရူပဗေဒက အဓိကအကြောင်းအရာတွေကို အပတ်စဉ် သင်ခန်းစာအဖြစ် ခွဲပေးထားပြီး သဘောတရားတွေကို ပြန်လှန်လေ့လာနိုင်တဲ့ နမူနာသင်တန်းပါ။', 'An intermediate sample course organizing core IGCSE Biology, Chemistry, and Physics topics into clear weekly study units with structured conceptual reviews.', 'IGCSE 생물, 화학, 물리의 핵심 주제를 주간 단위로 나누고 개념을 정리하는 중급 예시 강좌입니다.'),
    isDemo: true,
    status: 'demo',
    thumbnail: {
      code: 'IGCSE 201',
      label: 'GED / IGCSE',
      accent: 'slate',
    },
    instructor: {
      id: 'demo-inst-8',
      name: 'Dr. Nadia Rahman',
      role: L('အထက်တန်း သိပ္ပံ (နမူနာ)', 'Secondary Science Education (Demo)', '중등 과학 교육 (예시)'),
      bio: null,
      isDemo: true,
    },
    sections: [
      {
        id: 'sec-1',
        title: L('အပိုင်း ၁ - ဆဲလ်၊ အက်တမ်တည်ဆောက်ပုံနှင့် အား (စီစဉ်ဆဲ)', 'Module 1: Cell Biology, Atomic Structure & Forces (Planned)', '1단원: 세포, 원자 구조, 힘 (예정)'),
        lessons: [],
      },
      {
        id: 'sec-2',
        title: L('အပိုင်း ၂ - ဒေတာဖတ်ခြင်းနှင့် စာမေးပွဲ ဖြေဆိုနည်း (စီစဉ်ဆဲ)', 'Module 2: Data Interpretation & Structured Exam Responses (Planned)', '2단원: 자료 해석과 서술형 답안 (예정)'),
        lessons: [],
      },
    ],
    enrollment: {
      enabled: false,
      trackProgress: true,
    },
  },
  {
    id: 'demo-igcse-301',
    slug: 'igcse-extended-mathematics-exam-prep',
    title: L('IGCSE Extended သင်္ချာ - ကဲကုလပ် မိတ်ဆက်၊ ဗက်တာနှင့် မေးခွန်းဟောင်း လေ့ကျင့်ခန်း', 'IGCSE Extended Mathematics: Calculus Intro, Vectors & Past-Paper Mastery', 'IGCSE Extended 수학: 미적분 입문, 벡터, 기출문제'),
    category: 'GED/IGCSE',
    difficulty: 'Advanced',
    duration: L('၁၀ ပတ် (တစ်ပတ် ၅ နာရီ)', '10 weeks (5 hrs/week)', '10주 (주 5시간)'),
    shortDescription:
      L('တြီဂိုနိုမေတြီ၊ မက်ထရစ်၊ ဗက်တာအပါအဝင် IGCSE Extended အကြောင်းအရာတွေနဲ့ အဆင့်များတဲ့ ပုစ္ဆာတွေကို လေ့ကျင့်ဖြေရှင်းပါမယ်။', 'Tackle extended-tier IGCSE topics including trigonometry, matrices, vectors, and multi-step exam problem solving.', '삼각비, 행렬, 벡터 등 IGCSE Extended 주제와 여러 단계를 거치는 시험 문제를 풉니다.'),
    fullDescription:
      L('IGCSE Extended သင်္ချာမှာ အမှတ်ကောင်းကောင်း ရချင်တဲ့ ကျောင်းသားတွေအတွက် အဆင့်များတဲ့ ပုစ္ဆာတွေကို တစ်ဆင့်ချင်း ခွဲရှင်းပြပေးတဲ့ အဆင့်မြင့် နမူနာသင်တန်းပါ။', 'An advanced sample exam-preparation course tailored for students aiming for top grades in IGCSE Extended Mathematics through structured multi-step problem breakdowns.', 'IGCSE Extended 수학에서 높은 등급을 목표로 하는 학생을 위해 복잡한 문제를 단계별로 풀어 주는 고급 예시 강좌입니다.'),
    isDemo: true,
    status: 'demo',
    thumbnail: {
      code: 'IGCSE 301',
      label: 'GED / IGCSE',
      accent: 'steel',
    },
    instructor: {
      id: 'demo-inst-9',
      name: 'Prof. Owen Hughes',
      role: L('IGCSE သင်္ချာ သင်ရိုး (နမူနာ)', 'IGCSE Mathematics Curriculum (Demo)', 'IGCSE 수학 교육과정 (예시)'),
      bio: null,
      isDemo: true,
    },
    sections: [
      {
        id: 'sec-1',
        title: L('အပိုင်း ၁ - ဖန်ရှင်၊ တြီဂိုနိုမေတြီနှင့် ကိုဩဒိနိတ် ဂျီသြမေတြီ (စီစဉ်ဆဲ)', 'Module 1: Functions, Trigonometry & Coordinate Geometry (Planned)', '1단원: 함수, 삼각비, 좌표기하 (예정)'),
        lessons: [],
      },
      {
        id: 'sec-2',
        title: L('အပိုင်း ၂ - ဗက်တာ၊ ဖြစ်တန်စွမ်းနှင့် အချိန်သတ်မှတ် ဖြေဆိုခြင်း (စီစဉ်ဆဲ)', 'Module 2: Vectors, Probability & Timed Paper Walkthroughs (Planned)', '2단원: 벡터, 확률, 시간제한 모의시험 풀이 (예정)'),
        lessons: [],
      },
    ],
    enrollment: {
      enabled: false,
      trackProgress: true,
    },
  },
]
