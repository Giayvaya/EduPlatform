/**
 * MiriStudy — Student Announcements Demo Data & LocalStorage Helpers
 * ---------------------------------------------------------------------------
 * All announcements below are DEMO content for student UI preview only.
 * Read/unread status is stored locally in the visitor's browser.
 */

import { L } from '../lib/lang.js'

export const ANNOUNCEMENTS_STORAGE_KEY = 'miristudy_demo_read_announcements_v1'

export const ANNOUNCEMENT_CATEGORIES = [
  {
    id: 'general',
    label: L('အထွေထွေ', 'General', '일반'),
    description: L(
      'ပလက်ဖောင်း သတင်းများနှင့် အရေးကြီး အသိပေးချက်များ',
      'Platform news and important updates',
      '플랫폼 소식과 중요 안내',
    ),
    color: '#3478F6',
    softBg: '#DCE8F5',
  },
  {
    id: 'courses',
    label: L('သင်တန်းများ', 'Courses', '강좌'),
    description: L(
      'သင်တန်းအသစ်၊ သင်ခန်းစာနှင့် လေ့လာရေး ဖိုင်များ',
      'New courses, lessons, and learning materials',
      '새 강좌, 강의, 학습 자료',
    ),
    color: '#8B5CF6',
    softBg: '#E9E2F4',
  },
  {
    id: 'exams',
    label: L('စာမေးပွဲများ', 'Exams', '시험'),
    description: L(
      'TOPIK၊ EPS-TOPIK၊ IELTS၊ GED စာမေးပွဲ အသိပေးချက်များ',
      'TOPIK, EPS-TOPIK, IELTS, GED, and exam notices',
      'TOPIK, EPS-TOPIK, IELTS, GED 시험 안내',
    ),
    color: '#F97316',
    softBg: '#F7E5DE',
  },
  {
    id: 'events',
    label: L('အစီအစဉ်များ', 'Events', '행사'),
    description: L(
      'လာမည့် အလုပ်ရုံဆွေးနွေးပွဲနှင့် လေ့လာရေး လှုပ်ရှားမှုများ',
      'Upcoming workshops, activities, and learning events',
      '예정된 워크숍과 학습 행사',
    ),
    color: '#EC4899',
    softBg: '#F3E8ED',
  },
]

export const findAnnouncementCategory = (id) =>
  ANNOUNCEMENT_CATEGORIES.find((item) => item.id === id) ??
  ANNOUNCEMENT_CATEGORIES[0]

export const DEMO_ANNOUNCEMENTS = [
  {
    id: 'ann-welcome-miristudy',
    category: 'general',
    pinned: true,
    isDemo: true,
    publishedAt: '2026-12-28T09:00:00Z',
    author: L('MiriStudy အဖွဲ့ (နမူနာ)', 'MiriStudy Team (Demo)', 'MiriStudy 팀 (예시)'),
    title: L(
      'MiriStudy မှ ကြိုဆိုပါတယ်!',
      'Welcome to MiriStudy!',
      'MiriStudy에 오신 것을 환영합니다!',
    ),
    summary: L(
      'ကိုရီးယားဘာသာ၊ IELTS၊ GED နဲ့ IGCSE အတွက် စနစ်တကျ လေ့လာနိုင်မယ့် MiriStudy ကျောင်းသား ပလက်ဖောင်း အသစ်ကို စမ်းသပ်ကြည့်ပါ။',
      'Explore your new student learning hub for Korean, IELTS, GED, and IGCSE—complete with structured lessons, quizzes, and study tracking.',
      '한국어, IELTS, GED, IGCSE를 체계적으로 학습할 수 있는 MiriStudy 학생 학습 공간을 둘러보세요.',
    ),
    body: [
      L(
        'MiriStudy ကျောင်းသား ကြေညာချက် စာမျက်နှာမှ ကြိုဆိုပါတယ်။ ဒီနေရာမှာ ပလက်ဖောင်း အသစ်အဆန်းများ၊ သင်တန်းအသစ်များ၊ စာမေးပွဲရက်စွဲများနဲ့ အခမဲ့ အလုပ်ရုံဆွေးနွေးပွဲ အစီအစဉ်တွေကို တစ်နေရာတည်းမှာ ဖတ်ရှုနိုင်ပါမယ်။',
        'Welcome to the MiriStudy Student Announcements board. Here you will find important platform updates, newly released learning materials, exam preparation reminders, and upcoming community workshops—all in one place.',
        'MiriStudy 학생 공지사항에 오신 것을 환영합니다. 이곳에서 플랫폼 소식, 새 학습 자료, 시험 대비 안내, 무료 워크숍 일정을 한눈에 확인할 수 있습니다.',
      ),
      L(
        'ဒီကြေညာချက်များဟာ စမ်းသပ်နမူနာများသာ ဖြစ်ပါတယ်။ ဖတ်ပြီးသား ကြေညာချက်တွေကို သင့်ဘရောက်ဇာထဲမှာ မှတ်သားပေးထားမှာမို့ မဖတ်ရသေးတဲ့ သတင်းတွေကို အလွယ်တကူ ခွဲခြားသိနိုင်ပါတယ်။',
        'Please note that the notices shown here are demonstration samples. Your read and unread status is saved locally in your browser so you can easily keep track of new updates.',
        '표시되는 공지사항은 예시 콘텐츠입니다. 읽음 및 안 읽음 상태는 브라우저에 저장되어 새 소식을 쉽게 구분할 수 있습니다.',
      ),
    ],
    highlights: [
      L('ဘာသာရပ် ၄ ခုအတွက် အရောင်ခွဲခြားထားသော အမျိုးအစားများ', 'Four color-coded announcement categories for quick scanning', '한눈에 구분되는 4가지 색상별 공지 카테고리'),
      L('အရေးကြီး ကြေညာချက်များကို ထိပ်ဆုံးမှာ Pin ပြုလုပ်ထားခြင်း', 'Pinned notices highlighted at the top of the board', '중요 공지를 상단에 고정 표시'),
      L('ဖတ်ပြီး / မဖတ်ရသေး အခြေအနေကို အလိုအလျောက် မှတ်သားခြင်း', 'Automatic read/unread tracking saved in your browser', '읽음/안 읽음 상태 자동 저장'),
    ],
  },
  {
    id: 'ann-korean-materials',
    category: 'courses',
    pinned: true,
    isDemo: true,
    publishedAt: '2026-12-30T08:30:00Z',
    author: L('ကိုရီးယားဘာသာ ဌာန (နမူနာ)', 'Korean Curriculum Team (Demo)', '한국어 과정팀 (예시)'),
    title: L(
      'ကိုရီးယားဘာသာ လေ့လာရေး ဖိုင်အသစ်များ ရရှိနိုင်ပါပြီ',
      'New Korean Learning Materials Available',
      '새 한국어 학습 자료가 올라왔습니다',
    ),
    summary: L(
      'ဟန်ဂူးလ် အသံထွက်လမ်းညွှန်၊ အောက်ဗျည်း (받침) လေ့ကျင့်ခန်း စာရွက်များနဲ့ အခြေခံ ဝါကျတည်ဆောက်ပုံ မှတ်စုများ ထပ်တိုးထားပါတယ်။',
      'Updated Hangul pronunciation guides, batchim practice worksheets, and everyday grammar summary sheets are now ready in the demo classroom.',
      '한글 발음 안내서, 받침 연습 활동지, 기초 문장 정리 노트가 예시 강의실에 추가되었습니다.',
    ),
    body: [
      L(
        'ကိုရီးယားစာ အခြေခံ (KOR 101) နဲ့ TOPIK I ပြင်ဆင်နေတဲ့ ကျောင်းသားများအတွက် လေ့လာရေး ဖိုင်အသစ်များကို အွန်လိုင်းစာသင်ခန်းမှာ ထည့်သွင်းပေးထားပါတယ်။',
        'Students studying Korean Basics (KOR 101) and TOPIK I can now explore updated study sheets inside the Online Classroom. Each material is organized by chapter so you can download notes alongside your lessons.',
        '한국어 기초(KOR 101)와 TOPIK I를 공부하는 학생들을 위해 새 학습 자료를 온라인 강의실에 정리해 두었습니다. 단원별로 정리되어 있어 강의와 함께 내려받을 수 있습니다.',
      ),
      L(
        'အထူးသဖြင့် အောက်ဗျည်း (받침) အသံထွက်နဲ့ 은/는၊ 이/가 သဒ္ဒါ ကွာခြားချက်တွေကို ဥပမာတိုလေးတွေနဲ့ ရှင်းလင်းထားပါတယ်။',
        'This update focuses on clear visual examples for final consonants (받침) and common topic/subject particles (은/는 and 이/가) to help beginners build reading confidence faster.',
        '이번 업데이트에서는 받침 발음과 은/는, 이/가 조사의 차이를 짧은 예문으로 쉽게 익힐 수 있도록 구성했습니다.',
      ),
    ],
    highlights: [
      L('ဟန်ဂူးလ် ဗျည်းနှင့် သရ အသံထွက် ဇယား (PDF နမူနာ)', 'Hangul consonant & vowel reference sheet (Demo PDF)', '한글 자음·모음 발음표 (예시 PDF)'),
      L('အောက်ဗျည်း (받침) လေ့ကျင့်ခန်း စာရွက်', 'Batchim pronunciation practice worksheet', '받침 발음 연습 활동지'),
      L('အွန်လိုင်း စာသင်ခန်းမှ တိုက်ရိုက် ဒေါင်းလုဒ်ရယူနိုင်ခြင်း', 'Downloadable directly inside the Online Classroom', '온라인 강의실에서 바로 내려받기 가능'),
    ],
  },
  {
    id: 'ann-topik-mock-exam',
    category: 'exams',
    pinned: false,
    isDemo: true,
    publishedAt: '2026-12-31T10:15:00Z',
    author: L('စာမေးပွဲ ပြင်ဆင်ရေး အဖွဲ့ (နမူနာ)', 'Assessment & Exams Team (Demo)', '시험 대비팀 (예시)'),
    title: L(
      'လာမည့် TOPIK အစမ်းစာမေးပွဲ အသိပေးချက်',
      'Upcoming TOPIK Mock Examination',
      '다가오는 TOPIK 모의고사 안내',
    ),
    summary: L(
      'TOPIK I နဲ့ II ဖြေဆိုမယ့် ကျောင်းသားများအတွက် အချိန်သတ်မှတ်ထားတဲ့ အစမ်းစာမေးပွဲနဲ့ အဖြေရှင်းလင်းချက် အစီအစဉ်ကို ပြင်ဆင်ထားပါတယ်။',
      'A timed TOPIK I & II practice mock examination window is scheduled next week, featuring instant score breakdown and answer explanations.',
      'TOPIK I·II 응시생을 위한 시간 제한 모의고사와 해설 풀이가 다음 주에 진행될 예정입니다.',
    ),
    body: [
      L(
        'တကယ့် TOPIK စာမေးပွဲ မဖြေခင် အချိန်ခွဲဝေမှု လေ့ကျင့်နိုင်ဖို့ အစမ်းစာမေးပွဲ (Mock Exam) ကို ပြင်ဆင်ထားပါတယ်။ Reading နဲ့ Vocabulary မေးခွန်းပုံစံတွေကို အဓိက လေ့ကျင့်နိုင်ပါမယ်။',
        'To help you practice pacing before test day, we are opening a demo TOPIK mock examination session. You will be able to check your accuracy, review explanations for each question, and track score improvement.',
        '본 시험 전에 시간 배분을 연습할 수 있도록 예시 TOPIK 모의고사를 준비했습니다. 문제별 해설을 확인하고 점수 향상 추이도 살펴볼 수 있습니다.',
      ),
      L(
        'စာမေးပွဲ မဖြေခင် သင်တန်းထဲက ဉာဏ်စမ်းမေးခွန်းတွေကို အရင်စမ်းဖြေထားဖို့ အကြံပြုပါတယ်။',
        'We recommend completing the Hangul & Core Particles quiz in your course dashboard first to warm up.',
        '모의고사 전에 강좌 대시보드의 기초 퀴즈로 먼저 워밍업해 보시길 권합니다.',
      ),
    ],
    highlights: [
      L('TOPIK I & II မေးခွန်းပုံစံ အစမ်းလေ့ကျင့်မှု', 'Timed TOPIK I & II style practice questions', 'TOPIK I·II 유형 시간 제한 연습'),
      L('အဖြေမှန်နှင့် ရှင်းလင်းချက်များ ချက်ချင်း ကြည့်ရှုနိုင်ခြင်း', 'Instant scoring and question-by-question explanations', '즉시 채점 및 문항별 해설 제공'),
      L('EPS-TOPIK၊ IELTS နဲ့ GED အစမ်းစာမေးပွဲများလည်း ဆက်လက်ပါဝင်မည်', 'Additional IELTS and GED practice sets coming soon', 'IELTS 및 GED 모의 문제도 순차 추가 예정'),
    ],
  },
  {
    id: 'ann-korean-speaking-workshop',
    category: 'events',
    pinned: false,
    isDemo: true,
    publishedAt: '2026-12-29T14:00:00Z',
    author: L('ကျောင်းသား လှုပ်ရှားမှု အဖွဲ့ (နမူနာ)', 'Student Events Team (Demo)', '학생 행사팀 (예시)'),
    title: L(
      'အခမဲ့ ကိုရီးယား စကားပြော အလုပ်ရုံဆွေးနွေးပွဲ',
      'Free Korean Speaking Workshop',
      '무료 한국어 말하기 워크숍',
    ),
    summary: L(
      'နေ့စဉ်သုံး ကိုရီးယား စကားပြော ဝါကျတိုများနဲ့ အသံထွက် မှန်ကန်စေဖို့ အခြေခံ ကျောင်းသားများအတွက် အခမဲ့ အွန်လိုင်း ဆွေးနွေးပွဲ။',
      'Join a beginner-friendly demo workshop focused on natural everyday greetings, self-introductions, and confident pronunciation.',
      '초급 학습자를 위해 일상 인사와 자기소개, 자연스러운 발음을 연습하는 무료 온라인 워크숍입니다.',
    ),
    body: [
      L(
        'ကိုရီးယားစာ ဖတ်တတ်ပေမယ့် စကားပြောဖို့ တွန့်ဆုတ်နေတဲ့ ကျောင်းသားများအတွက် ၄၅ မိနစ်ကြာ အခမဲ့ စကားပြော လေ့ကျင့်ခန်း အစီအစဉ်ကို စီစဉ်ထားပါတယ်။',
        'If you can read Hangul but feel hesitant speaking aloud, this 45-minute demo workshop is designed for you. We will practice polite introductions, ordering at a café, and asking simple everyday questions.',
        '한글은 읽을 수 있지만 말하기가 아직 어색한 분들을 위해 45분 무료 연습 워크숍을 준비했습니다. 정중한 자기소개와 일상 대화를 함께 연습합니다.',
      ),
      L(
        'အခြေခံအဆင့် ကျောင်းသားတိုင်း ပါဝင်နိုင်ပြီး ကြိုတင်ပြင်ဆင်မှု အထူးမလိုအပ်ပါဘူး။ (ဒါက စမ်းသပ်အစီအစဉ် ကြေညာချက် နမူနာဖြစ်ပါတယ်။)',
        'All beginner learners are welcome—no prior speaking experience is required. (Demo event announcement for preview purposes.)',
        '초급 학습자라면 누구나 참여할 수 있습니다. (시안용 예시 행사 공지입니다.)',
      ),
    ],
    highlights: [
      L('ကြာချိန် - ၄၅ မိနစ် (အခြေခံ ကျောင်းသားများအတွက်)', 'Duration: 45 minutes • Beginner friendly', '소요 시간: 45분 · 초급자 대상'),
      L('မိတ်ဆက်စကားပြောနှင့် နေ့စဉ်သုံး ဝါကျများ လေ့ကျင့်ခြင်း', 'Focus on polite introductions and daily phrases', '자기소개 및 일상 표현 집중 연습'),
      L('အခမဲ့ တက်ရောက်နိုင်သော အစီအစဉ် (နမူနာ)', 'Free community learning session (Demo)', '무료 학생 학습 세션 (예시)'),
    ],
  },
  {
    id: 'ann-platform-updates',
    category: 'general',
    pinned: false,
    isDemo: true,
    publishedAt: '2026-12-26T11:20:00Z',
    author: L('MiriStudy နည်းပညာအဖွဲ့ (နမူနာ)', 'MiriStudy Product Team (Demo)', 'MiriStudy 제품팀 (예시)'),
    title: L(
      'MiriStudy ပလက်ဖောင်း အရေးကြီး အပ်ဒိတ်များ',
      'Important MiriStudy Platform Updates',
      'MiriStudy 플랫폼 주요 업데이트 안내',
    ),
    summary: L(
      'မြန်မာ၊ အင်္ဂလိပ်၊ ကိုရီးယား ဘာသာစကား ၃ မျိုး ပြောင်းလဲအသုံးပြုနိုင်မှုနဲ့ မိုဘိုင်းဖုန်းပေါ်မှာ ပိုမိုမြန်ဆန်စွာ ကြည့်ရှုနိုင်အောင် ပြင်ဆင်ထားပါတယ်။',
      'Improved Burmese, English, and Korean language switching, smoother mobile layouts, and faster lesson progress syncing in your browser.',
      '미얀마어·영어·한국어 언어 전환 개선, 모바일 화면 최적화, 브라우저 내 학습 진도 저장 기능이 향상되었습니다.',
    ),
    body: [
      L(
        'ကျောင်းသားများ ဖုန်းနဲ့ရော ကွန်ပျူတာနဲ့ပါ သက်တောင့်သက်သာ လေ့လာနိုင်အောင် စာမျက်နှာအားလုံးရဲ့ စာလုံးအရွယ်အစားနဲ့ နေရာချထားမှုတွေကို အဆင့်မြှင့်တင်ထားပါတယ်။',
        'We have refined typography, mobile navigation, and local progress persistence across the dashboard, classroom, and quizzes so studying on a phone or laptop feels smooth and reliable.',
        '휴대폰과 컴퓨터 어디서나 편하게 학습할 수 있도록 대시보드, 강의실, 퀴즈 전반의 모바일 화면과 글꼴 가독성을 다듬었습니다.',
      ),
      L(
        'ထိပ်ဆုံး မီနူးဘားကနေ ဘာသာစကားကို အချိန်မရွေး ပြောင်းလဲနိုင်ပြီး သင်ရွေးထားတဲ့ ဘာသာစကားကို မှတ်သားထားပေးပါတယ်။',
        'You can switch between Burmese, English, and Korean at any time from the top navigation bar, and your preference is remembered automatically.',
        '상단 메뉴에서 언제든 미얀마어, 영어, 한국어로 전환할 수 있으며 선택한 언어가 자동으로 유지됩니다.',
      ),
    ],
    highlights: [
      L('မြန်မာ၊ အင်္ဂလိပ်၊ ကိုရီးယား ၃ ဘာသာ အပြည့်အစုံ', 'Full Burmese, English, and Korean interface support', '미얀마어·영어·한국어 3개 언어 지원'),
      L('မိုဘိုင်းနှင့် တက်ဘလက်အတွက် ပိုမိုကောင်းမွန်သော ဒီဇိုင်း', 'Enhanced responsive layout for mobile and tablet', '모바일·태블릿 반응형 레이아웃 개선'),
      L('အွန်လိုင်း စာသင်ခန်းနှင့် ဒက်ရှ်ဘုတ် တိုးတက်မှု ချိတ်ဆက်မှု', 'Synced lesson progress between Dashboard and Classroom', '대시보드와 강의실 진도 연동'),
    ],
  },
  {
    id: 'ann-new-resources',
    category: 'courses',
    pinned: false,
    isDemo: true,
    publishedAt: '2026-12-24T16:45:00Z',
    author: L('သင်ရိုးညွှန်းတမ်း အဖွဲ့ (နမူနာ)', 'Academic Resources Team (Demo)', '학습 자료팀 (예시)'),
    title: L(
      'ကျောင်းသားများအတွက် လေ့လာရေး အရင်းအမြစ်အသစ်များ',
      'New Learning Resources for Students',
      '학생들을 위한 새 학습 자료 안내',
    ),
    summary: L(
      'IELTS စာရေးနည်း အကျဉ်းချုပ်၊ GED သင်္ချာ ဖော်မြူလာ မှတ်စုနဲ့ ကိုယ်ပိုင်လေ့လာချိန် စီမံနည်း လမ်းညွှန်များ ထည့်သွင်းထားပါတယ်။',
      'Explore new IELTS Writing Task 2 templates, GED Math formula quick-reference notes, and weekly self-study checklists.',
      'IELTS 에세이 구조 요약, GED 수학 공식 정리, 주간 자습 체크리스트가 새롭게 준비되었습니다.',
    ),
    body: [
      L(
        'စာမေးပွဲအတွက် ပြန်လှန်လေ့ကျင့်တဲ့အခါ အချိန်ကုန်သက်သာစေဖို့ အဓိက ဖော်မြူလာတွေနဲ့ စာပိုဒ်တည်ဆောက်ပုံတွေကို တစ်မျက်နှာတည်း စုစည်းပေးထားတဲ့ မှတ်စုအသစ်များ ထည့်သွင်းထားပါတယ်။',
        'To make exam revision more focused, we added concise one-page study guides covering IELTS Writing paragraph structure, GED linear equations, and active-recall checklists.',
        '시험 복습 시간을 줄일 수 있도록 IELTS 에세이 단락 구성, GED 일차방정식 핵심 공식, 자기 점검 체크리스트를 한눈에 볼 수 있게 정리했습니다.',
      ),
      L(
        'အွန်လိုင်းစာသင်ခန်းထဲက Course Materials အပိုင်းမှာ ဖိုင်အားလုံးကို အခမဲ့ ဒေါင်းလုဒ်လုပ်ပြီး စမ်းသပ်ကြည့်နိုင်ပါတယ်။',
        'Open any course inside the Online Classroom and scroll to Course Materials to download the sample study notes, slides, and worksheets.',
        '온라인 강의실의 강의 자료(Course Materials) 영역에서 예시 노트와 활동지를 내려받아 바로 활용해 보세요.',
      ),
    ],
    highlights: [
      L('IELTS Writing Task 2 စာပိုဒ် ဖွဲ့စည်းပုံ နမူနာ', 'IELTS Writing Task 2 paragraph structure guide', 'IELTS Writing Task 2 단락 구성 안내'),
      L('GED သင်္ချာ အခြေခံ ဖော်မြူလာ အကျဉ်းချုပ်', 'GED Math quick-reference formula summary', 'GED 수학 핵심 공식 요약'),
      L('အပတ်စဉ် ကိုယ်ပိုင်လေ့လာမှု စစ်ဆေးရန် ဇယား', 'Weekly active-recall self-study checklist', '주간 자기 주도 복습 체크리스트'),
    ],
  },
]

/** Safely loads read announcement IDs from localStorage. */
export function loadReadAnnouncementIds() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return []
    const raw = window.localStorage.getItem(ANNOUNCEMENTS_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return [...new Set(parsed.filter((id) => typeof id === 'string'))]
  } catch {
    return []
  }
}

/** Persists read announcement IDs to localStorage. */
export function saveReadAnnouncementIds(ids) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return
    const unique = [...new Set(ids.filter((id) => typeof id === 'string'))]
    window.localStorage.setItem(ANNOUNCEMENTS_STORAGE_KEY, JSON.stringify(unique))
  } catch {
    // Ignore storage errors in private browsing
  }
}

/** Returns announcements sorted with pinned items first, then newest date first. */
export function getSortedAnnouncements(list = DEMO_ANNOUNCEMENTS) {
  return [...list].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
    return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  })
}

/** Counts how many announcements have not been read yet. */
export function countUnreadAnnouncements(
  readIds = loadReadAnnouncementIds(),
  list = DEMO_ANNOUNCEMENTS,
) {
  const readSet = new Set(readIds)
  return list.filter((item) => !readSet.has(item.id)).length
}
