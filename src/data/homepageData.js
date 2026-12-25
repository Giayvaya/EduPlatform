// Structured content for the EduPlatform homepage.
// Keeping data separate makes it easy to update courses, categories, and copy.
// A course's `category` is the `id` of a learning category.
import { L } from '../lib/lang.js'

export const POPULAR_SEARCHES = [
  L('ဒေတာသိပ္ပံ', 'Data Science', '데이터 과학'),
  L('ဝဘ်ဆိုက်ရေးဆွဲခြင်း', 'Web Development', '웹 개발'),
  L('ပညာရပ်ဆိုင်ရာ စာရေးနည်း', 'Academic Writing', '학술 글쓰기'),
  L('ကဲကုလပ်', 'Calculus', '미적분'),
  L('UX သုတေသန', 'UX Research', 'UX 리서치'),
]

export const HERO_METRICS = [
  { value: '1,200+', label: L('အရည်အသွေး စစ်ဆေးပြီး သင်တန်းများ', 'Peer-reviewed courses', '검토를 마친 강좌') },
  { value: '85,000+', label: L('ကမ္ဘာတစ်ဝန်းမှ ကျောင်းသားများ', 'Active students worldwide', '전 세계 수강생') },
  { value: '340+', label: L('ဆရာများနှင့် ကျွမ်းကျင်ပညာရှင်များ', 'Faculty & expert instructors', '교수와 전문 강사') },
]

export const FEATURED_COURSES = [
  {
    id: 'cs-101',
    code: 'CS 104',
    title: L('ကွန်ပျူတာသိပ္ပံနှင့် အယ်လ်ဂိုရီသမ် အခြေခံ', 'Foundations of Computer Science & Algorithms', '컴퓨터 과학과 알고리즘 기초'),
    category: 'computer-science',
    instructor: 'Dr. Eleanor Vance',
    institution: L('ကွန်ပျူတာပညာဌာန', 'Department of Computing', '컴퓨터학과'),
    level: L('အခြေခံ', 'Beginner', '초급'),
    duration: L('၁၀ ပတ်', '10 weeks', '10주'),
    rating: '4.9',
    students: '12,480',
    summary:
      L('လက်တွေ့လေ့ကျင့်ခန်းတွေနဲ့အတူ ပြဿနာဖြေရှင်းနည်း၊ ဒေတာတည်ဆောက်ပုံနဲ့ အယ်လ်ဂိုရီသမ် စဉ်းစားနည်းကို အခြေခံကျကျ လေ့လာပါမယ်။', 'Build a rigorous foundation in problem solving, data structures, and algorithmic thinking with guided labs.', '실습을 따라 하며 문제 해결, 자료구조, 알고리즘 사고의 기초를 탄탄히 다집니다.'),
  },
  {
    id: 'ds-202',
    code: 'DATA 210',
    title: L('Python သုံး စာရင်းအင်းနှင့် ဒေတာသိပ္ပံ', 'Applied Statistics & Data Science with Python', 'Python으로 배우는 응용 통계와 데이터 과학'),
    category: 'data-science',
    instructor: 'Prof. Marcus Chen',
    institution: L('သင်္ချာနှင့် စာရင်းအင်းဌာန', 'School of Quantitative Studies', '통계·계량학부'),
    level: L('အလယ်အလတ်', 'Intermediate', '중급'),
    duration: L('၈ ပတ်', '8 weeks', '8주'),
    rating: '4.8',
    students: '9,320',
    summary:
      L('တကယ့် သုတေသနဒေတာတွေကို သုံးပြီး စာရင်းအင်းနည်းနဲ့ ကောက်ချက်ဆွဲတာ၊ ဒေတာကို စူးစမ်းလေ့လာတာနဲ့ မော်ဒယ်တည်ဆောက်တာတွေကို လေ့လာပါမယ်။', 'Learn statistical inference, exploratory data analysis, and reproducible modeling using real academic datasets.', '실제 연구 데이터를 써서 통계적 추론, 탐색적 데이터 분석, 재현 가능한 모델링을 배웁니다.'),
  },
  {
    id: 'bus-115',
    code: 'ECON 115',
    title: L('အဏုစီးပွားဗေဒနှင့် ကမ္ဘာ့ဈေးကွက် အခြေခံ', 'Principles of Microeconomics & Global Markets', '미시경제학 원리와 세계 시장'),
    category: 'business-economics',
    instructor: 'Dr. Clara Lindqvist',
    institution: L('စီးပွားဗေဒဌာန', 'Faculty of Economics', '경제학부'),
    level: L('အခြေခံ', 'Beginner', '초급'),
    duration: L('၆ ပတ်', '6 weeks', '6주'),
    rating: '4.9',
    students: '7,840',
    summary:
      L('လက်ရှိ ဖြစ်ရပ်မှန်တွေကို ကြည့်ပြီး ဈေးကွက်သဘာဝ၊ မူဝါဒတွေရဲ့ အားသာချက် အားနည်းချက်နဲ့ ဗျူဟာကျကျ ဆုံးဖြတ်နည်းကို လေ့လာပါမယ်။', 'Analyze market behavior, policy trade-offs, and strategic decision-making through contemporary case studies.', '최근 사례를 통해 시장의 움직임, 정책의 득실, 전략적 의사결정을 분석합니다.'),
  },
  {
    id: 'hum-108',
    code: 'WRIT 108',
    title: L('သုတေသနနှင့် စာတမ်းရေးနည်း ဆွေးနွေးပွဲ', 'Academic Research & Critical Writing Seminar', '학술 연구와 비판적 글쓰기 세미나'),
    category: 'humanities',
    instructor: 'Prof. David Alverez',
    institution: L('စာတမ်းရေးသားမှု ဗဟိုဌာန', 'Center for Academic Writing', '학술 글쓰기 센터'),
    level: L('အဆင့်အားလုံး', 'All Levels', '모든 수준'),
    duration: L('၆ ပတ်', '6 weeks', '6주'),
    rating: '4.8',
    students: '6,150',
    summary:
      L('တက္ကသိုလ်အဆင့် စာတမ်းတွေအတွက် အကြောင်းပြချက် ခိုင်လုံအောင် ရေးနည်း၊ ကိုးကားစာပေတွေကို စုစည်းနည်းနဲ့ ရှင်းရှင်းလင်းလင်း တင်ပြနည်းကို လေ့လာပါမယ်။', 'Master structured argumentation, literature synthesis, and clear scholarly communication for university coursework.', '대학 과제에 필요한 논증 구성, 문헌 종합, 명확한 학술적 글쓰기를 익힙니다.'),
  },
  {
    id: 'math-201',
    code: 'MATH 201',
    title: L('သိပ္ပံနှင့် အင်ဂျင်နီယာ ကျောင်းသားများအတွက် Linear Algebra', 'Linear Algebra for Science & Engineering', '이공계를 위한 선형대수'),
    category: 'mathematics',
    instructor: 'Dr. Priya Ramanathan',
    institution: L('သင်္ချာဌာန', 'Department of Mathematics', '수학과'),
    level: L('အလယ်အလတ်', 'Intermediate', '중급'),
    duration: L('၁၂ ပတ်', '12 weeks', '12주'),
    rating: '4.9',
    students: '10,640',
    summary:
      L('Vector space၊ matrix၊ eigenvalue တွေကို လေ့လာပြီး ရူပဗေဒနဲ့ machine learning မှာ ဘယ်လို အသုံးချလဲဆိုတာ ကြည့်ပါမယ်။', 'Explore vector spaces, matrices, eigenvalues, and their direct applications in physics and machine learning.', '벡터 공간, 행렬, 고윳값을 배우고 물리학과 머신러닝에 어떻게 쓰이는지 살펴봅니다.'),
  },
  {
    id: 'des-120',
    code: 'DES 120',
    title: L('အသုံးပြုသူကို ဗဟိုပြုတဲ့ ဒီဇိုင်းနှင့် အချက်အလက် စီစဉ်ပုံ', 'Human-Centered Design & Information Architecture', '사람 중심 디자인과 정보 설계'),
    category: 'design-media',
    instructor: 'Prof. Hannah Okafor',
    institution: L('ဒစ်ဂျစ်တယ် ဒီဇိုင်းဌာန', 'School of Digital Design', '디지털디자인학부'),
    level: L('အခြေခံ', 'Beginner', '초급'),
    duration: L('၈ ပတ်', '8 weeks', '8주'),
    rating: '4.7',
    students: '5,490',
    summary:
      L('လူတိုင်း သုံးရလွယ်တဲ့ ဝဘ်ဆိုက်နဲ့ အက်ပ်တွေကို သုတေသနအပေါ် အခြေခံပြီး ဒီဇိုင်းဆွဲပါမယ်။ ကိုယ့် portfolio ထဲ ထည့်နိုင်မယ့် ပရောဂျက်တွေလည်း လုပ်ရပါမယ်။', 'Design accessible, research-backed digital interfaces with structured critique and portfolio-ready projects.', '조사를 바탕으로 누구나 쓰기 쉬운 화면을 설계하고, 포트폴리오에 넣을 프로젝트를 완성합니다.'),
  },
]

export const LEARNING_CATEGORIES = [
  {
    id: 'computer-science',
    name: L('ကွန်ပျူတာသိပ္ပံ', 'Computer Science', '컴퓨터 과학'),
    courses: 214,
    description: L('ပရိုဂရမ်ရေးခြင်း၊ ကွန်ပျူတာစနစ်များ၊ ဝဘ်ဆိုက်ရေးဆွဲခြင်းနှင့် ဆော့ဖ်ဝဲ တည်ဆောက်ပုံ', 'Programming, systems, web development, and software architecture.', '프로그래밍, 시스템, 웹 개발, 소프트웨어 구조'),
    icon: 'code',
  },
  {
    id: 'data-science',
    name: L('ဒေတာသိပ္ပံ', 'Data Science', '데이터 과학'),
    courses: 168,
    description: L('စာရင်းအင်း၊ machine learning၊ ဒေတာခွဲခြမ်းစိတ်ဖြာခြင်းနှင့် သုတေသနနည်းလမ်းများ', 'Statistics, machine learning, analytics, and research methods.', '통계, 머신러닝, 데이터 분석, 연구 방법'),
    icon: 'chart',
  },
  {
    id: 'mathematics',
    name: L('သင်္ချာ', 'Mathematics', '수학'),
    courses: 142,
    description: L('ကဲကုလပ်၊ linear algebra၊ ဖြစ်တန်စွမ်းနှင့် discrete သင်္ချာ', 'Calculus, linear algebra, probability, and discrete mathematics.', '미적분, 선형대수, 확률, 이산수학'),
    icon: 'compass',
  },
  {
    id: 'business-economics',
    name: L('စီးပွားရေးနှင့် စီးပွားဗေဒ', 'Business & Economics', '경영·경제'),
    courses: 185,
    description: L('ငွေကြေးစီမံခန့်ခွဲမှု၊ လုပ်ငန်းဗျူဟာနှင့် ကမ္ဘာ့စီးပွားရေး မူဝါဒ', 'Finance, organizational strategy, and global economic policy.', '재무, 조직 전략, 세계 경제 정책'),
    icon: 'briefcase',
  },
  {
    id: 'humanities',
    name: L('ဝိဇ္ဇာ ဘာသာရပ်များ', 'Humanities', '인문학'),
    courses: 129,
    description: L('ပညာရပ်ဆိုင်ရာ စာရေးနည်း၊ သမိုင်း၊ ကျင့်ဝတ်နှင့် ဝေဖန်ပိုင်းခြား စဉ်းစားခြင်း', 'Academic writing, history, ethics, and critical inquiry.', '학술 글쓰기, 역사, 윤리, 비판적 탐구'),
    icon: 'book',
  },
  {
    id: 'design-media',
    name: L('ဒီဇိုင်းနှင့် မီဒီယာ', 'Design & Media', '디자인·미디어'),
    courses: 96,
    description: L('UX သုတေသန၊ စာလုံးဒီဇိုင်း၊ ရုပ်ပုံဒီဇိုင်းနှင့် ဒစ်ဂျစ်တယ် မီဒီယာ', 'UX research, typography, visual systems, and digital media.', 'UX 리서치, 타이포그래피, 시각 체계, 디지털 미디어'),
    icon: 'layers',
  },
]

export const WHY_CHOOSE_FEATURES = [
  {
    id: 'curriculum',
    icon: 'award',
    title: L('စနစ်တကျ ပြင်ဆင်ထားတဲ့ သင်ရိုး', 'Academically Rigorous Curriculum', '탄탄한 교육과정'),
    description:
      L('သင်တန်းတိုင်းကို အတွေ့အကြုံရှိတဲ့ တက္ကသိုလ်ဆရာတွေနဲ့ လုပ်ငန်းခွင်က ကျွမ်းကျင်သူတွေ ရေးသားပြီး အပြန်အလှန် စစ်ဆေးထားပါတယ်။ သင်ပြီးရင် ဘာတွေ တတ်သွားမလဲဆိုတာလည်း ရှင်းရှင်းလင်းလင်း ပြထားပါတယ်။', 'Every course is authored and peer-reviewed by experienced university faculty and industry practitioners with clear learning outcomes.', '모든 강좌는 경험 많은 대학 교수와 현업 전문가가 만들고 서로 검토합니다. 배우고 나면 무엇을 할 수 있는지도 분명히 알려 드립니다.'),
  },
  {
    id: 'students-teachers',
    icon: 'users',
    title: L('ကျောင်းသားရော ဆရာပါ အဆင်ပြေအောင်', 'Built for Both Students & Teachers', '학생과 교사 모두를 위한 공간'),
    description:
      L('ကျောင်းသားတွေက အဆင့်လိုက် လေ့လာရင်း အကြံပြုချက် ရနိုင်ပါတယ်။ ဆရာတွေအတွက်လည်း အမှတ်ပေးတာ၊ သင်ခန်းစာ စီစဉ်တာနဲ့ အတန်းရဲ့ တိုးတက်မှုကို ကြည့်တာ ပိုလွယ်ပါတယ်။', 'Students benefit from structured study paths and feedback, while educators get streamlined grading, syllabus tools, and cohort analytics.', '학생은 단계별 학습과 피드백을 받고, 교사는 채점과 수업 계획, 학급 분석을 더 쉽게 할 수 있습니다.'),
  },
  {
    id: 'flexible',
    icon: 'clock',
    title: L('ကိုယ့်အချိန်နဲ့ကိုယ် လေ့လာနိုင်', 'Flexible, Structured Pacing', '내 일정에 맞춘 학습'),
    description:
      L('အားတဲ့အချိန် ကြည့်နိုင်တဲ့ သင်ခန်းစာတွေအပြင် အပတ်စဉ် ဆွေးနွေးပွဲ၊ ဒေါင်းလုဒ်လုပ်နိုင်တဲ့ ဖတ်စာနဲ့ အဆင့်လိုက် စစ်ဆေးမှုတွေလည်း ပါဝင်ပါတယ်။', 'Combine self-paced lectures with weekly seminars, downloadable readings, and milestone assessments that fit your schedule.', '원하는 때에 듣는 강의에 주간 세미나, 내려받는 읽기 자료, 단계별 평가를 더했습니다.'),
  },
  {
    id: 'credentials',
    icon: 'shield',
    title: L('အသိအမှတ်ပြု လက်မှတ်နှင့် မှတ်တမ်း', 'Verified Certificates & Transcripts', '검증된 수료증과 성적표'),
    description:
      L('သင်ယူခဲ့တဲ့ သင်ခန်းစာ၊ ပရောဂျက်နဲ့ ကျွမ်းကျင်မှုတွေကို ဖော်ပြထားတဲ့ သင်တန်းဆင်းလက်မှတ်ကို ရယူပြီး အခြားသူတွေကို ပြသနိုင်ပါတယ်။', 'Earn shareable, institution-grade completion records that document your coursework, projects, and mastery.', '수업과 프로젝트, 성취를 담은 수료 기록을 받아 다른 사람에게 보여 줄 수 있습니다.'),
  },
]
