/**
 * Three invented teachers and their courses, to look at the site before real ones exist. The prices are invented too.
 * Only data: the database gets it from samples.js, and a site without a database from src/lib/demo.js.
 */

/** How long a sample course stays open, and the rules of its test. */
export const COURSE_DAYS = 120
export const TEST_RULES = { minutes: 10, passPercent: 60 }

// Each text is Burmese, English, Korean.
export const STAGES = [
  { name: ['အခြေခံ', 'Basics', '기초'], note: ['အစကနေ စလေ့လာမယ့်သူတွေအတွက်ပါ။', 'For complete beginners.', '처음 시작하는 분을 위한 단계입니다.'] },
  { name: ['စွမ်းရည်မြှင့်', 'Skills', '실력'], note: ['အခြေခံပြီးသွားရင် ဆက်လေ့လာရမယ့် အဆင့်ပါ။', 'The next step after the basics.', '기초를 마친 뒤 이어서 듣는 단계입니다.'] },
  { name: ['စာမေးပွဲလေ့ကျင့်', 'Exam practice', '실전'], note: ['စာမေးပွဲပုံစံအတိုင်း လေ့ကျင့်ပါမယ်။', 'Practise in the format of the real exam.', '실제 시험 형식으로 연습합니다.'] },
]
export const ABOUT = [
  'ဒါက ဝဘ်ဆိုက်ပုံစံကို ပြဖို့ လုပ်ထားတဲ့ နမူနာပါ။ တကယ့်ဆရာ မဟုတ်ပါဘူး။ ဒီနေရာမှာ တကယ့်ဆရာရဲ့ ပညာအရည်အချင်းနဲ့ သင်ကြားရေး အတွေ့အကြုံကို ဖော်ပြပါမယ်။',
  'This is a sample to show how the site works, not a real person. A real teacher’s qualifications and experience will go here.',
  '사이트 구성을 보여 주기 위한 예시로, 실제 인물이 아닙니다. 실제 선생님의 자격과 강의 경력이 이곳에 소개됩니다.',
]

export const SAMPLES = [
  {
    slug: 'sample-teacher-a',
    exam: 'korean',
    name: ['နမူနာဆရာ A', 'Sample Teacher A', '예시 선생님 A'],
    headline: ['ကိုရီးယားစာကို ပထမဆုံးအကြိမ် လေ့လာမယ့်သူတွေအတွက်', 'For your very first Korean lesson', '한국어를 처음 배우는 분을 위한 수업'],
    courses: [
      {
        stage: 0,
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
      {
        stage: 1,
        slug: 'sample-topik-1',
        price: 45000,
        level: 'Beginner',
        title: ['TOPIK I ပြင်ဆင်ရေး', 'TOPIK I Preparation', 'TOPIK I 대비'],
        intro: ['TOPIK အဆင့် ၁–၂ အတွက် Listening နဲ့ Reading ကို လေ့ကျင့်ပါမယ်။', 'Listening and reading practice for TOPIK levels 1 and 2.', 'TOPIK 1~2급 듣기와 읽기를 연습합니다.'],
        audience: ['ဟန်ဂူးလ် ဖတ်တတ်ပြီး ဝါကျတိုတွေကို နားလည်တဲ့သူ', 'People who can read Hangul and understand short sentences', '한글을 읽고 짧은 문장을 이해하는 분'],
        goals: [
          'မေးခွန်းစကားလုံးကို ကြည့်ပြီး ဘာဖြေရမလဲ သိမယ်\nကြေညာစာတိုတွေကို ဖတ်တတ်မယ်\nစာပိုဒ်တိုရဲ့ အဓိကအချက်ကို ရှာတတ်မယ်',
          'Tell what is being asked from the question word\nRead short notices\nFind the main point of a short passage',
          '의문사를 보고 무엇을 답할지 알 수 있습니다\n짧은 안내문을 읽을 수 있습니다\n짧은 글의 중심 내용을 찾을 수 있습니다',
        ],
        lessons: [
          { title: ['စကားပြောတိုလေးတွေ နားထောင်ကြမယ်', 'Listening to short conversations', '짧은 대화 듣기'], minutes: 1, video: '/samples/korean.mp4' },
          { title: ['ကြေညာစာနဲ့ ကြော်ငြာ ဖတ်ကြမယ်', 'Reading notices and signs', '안내문과 광고 읽기'], minutes: 1, video: '/samples/korean.mp4' },
          { title: ['စာပိုဒ်တိုလေးတွေ ဖတ်ကြမယ်', 'Reading short passages', '짧은 글 읽기'], minutes: 1, video: '/samples/korean.mp4' },
        ],
      },
      {
        stage: 2,
        slug: 'sample-eps-topik',
        price: 40000,
        level: 'Beginner',
        title: ['EPS-TOPIK ပြင်ဆင်ရေး', 'EPS-TOPIK Preparation', 'EPS-TOPIK 대비'],
        intro: ['လုပ်ငန်းခွင်မှာ သုံးတဲ့ စကားလုံးတွေနဲ့ ညွှန်ကြားချက်တွေကို လေ့လာပါမယ်။', 'Words and instructions you’ll use at work.', '직장에서 쓰는 단어과 작업 지시를 배웁니다.'],
        audience: ['EPS-TOPIK ဖြေဖို့ ကိုယ်တိုင် ပြင်ဆင်နေတဲ့သူ', 'People preparing for EPS-TOPIK on their own', 'EPS-TOPIK을 스스로 준비하는 분'],
        goals: [
          'လုပ်ငန်းခွင်သုံး စကားလုံးတွေကို သိမယ်\nဘေးကင်းရေး ဆိုင်းဘုတ်တွေကို ဖတ်တတ်မယ်\nအလုပ်ညွှန်ကြားချက်ကို နားလည်မယ်',
          'Know common words used at work\nRead safety signs\nUnderstand work instructions',
          '직장에서 쓰는 단어을 알 수 있습니다\n안전 표지를 읽을 수 있습니다\n작업 지시를 이해할 수 있습니다',
        ],
        lessons: [
          { title: ['လုပ်ပါ၊ မလုပ်ပါနဲ့', 'Do this, don’t do that', '하세요, 하지 마세요'], minutes: 1, video: '/samples/korean.mp4' },
          { title: ['ဘေးကင်းရေး ဆိုင်းဘုတ်တွေ ဖတ်ကြမယ်', 'Reading safety signs', '안전 표지 읽기'], minutes: 1, video: '/samples/korean.mp4' },
          { title: ['အလုပ်ညွှန်ကြားချက် နားထောင်ကြမယ်', 'Listening to work instructions', '작업 지시 듣기'], minutes: 1, video: '/samples/korean.mp4' },
        ],
      },
    ],
  },
  {
    slug: 'sample-teacher-b',
    exam: 'ielts',
    name: ['နမူနာဆရာ B', 'Sample Teacher B', '예시 선생님 B'],
    headline: ['IELTS အတွက် လိုအပ်တဲ့ သဒ္ဒါကို ရှင်းရှင်းလင်းလင်း', 'Clear grammar for IELTS', 'IELTS에 필요한 문법을 명확하게'],
    courses: [
      {
        stage: 0,
        slug: 'sample-ielts-grammar',
        price: 65000,
        level: 'Intermediate',
        title: ['IELTS အတွက် အင်္ဂလိပ်သဒ္ဒါ', 'Grammar for IELTS', 'IELTS 영문법'],
        intro: ['Writing နဲ့ Speaking မှာ မှားတတ်တဲ့ သဒ္ဒါကို ဥပမာတွေနဲ့ လေ့လာပါမယ်။', 'Grammar that people often get wrong in Writing and Speaking, with examples.', 'Writing과 Speaking에서 자주 틀리는 문법을 예문으로 배웁니다.'],
        audience: ['အခြေခံအင်္ဂလိပ်စာ ရပြီးသား IELTS ဖြေမယ့်သူ', 'IELTS candidates who know basic English', '기초 영어를 알고 IELTS를 준비하는 분'],
        goals: [
          'အတိတ်ကာလ (past tense) ကို မှန်အောင် ရွေးတတ်မယ်\nဝါကျရှည်တွေကို ရှင်းရှင်းလင်းလင်း ရေးတတ်မယ်\nဂရပ်ဖ်အကြောင်း ရေးတဲ့အခါ နှိုင်းယှဉ်တတ်မယ်',
          'Choose the right past tense\nWrite long sentences clearly\nCompare numbers when you describe a graph',
          '과거 시제를 바르게 고를 수 있습니다\n긴 문장을 분명하게 쓸 수 있습니다\n그래프를 설명할 때 수치를 비교할 수 있습니다',
        ],
        lessons: [
          { title: ['Past simple လား၊ Present perfect လား', 'Past simple or present perfect?', '과거형일까, 현재완료형일까?'], minutes: 1, video: '/samples/ielts.mp4' },
          { title: ['ဝါကျတွေကို ချိတ်ဆက်ရေးကြမယ်', 'Joining sentences', '문장 이어 쓰기'], minutes: 1, video: '/samples/ielts.mp4' },
          { title: ['ဂရပ်ဖ်ထဲက ကိန်းဂဏန်းတွေကို နှိုင်းယှဉ်ကြမယ်', 'Comparing numbers in a graph', '그래프의 수치 비교하기'], minutes: 1, video: '/samples/ielts.mp4' },
        ],
      },
    ],
  },
  {
    slug: 'sample-teacher-c',
    exam: 'ged',
    name: ['နမူနာဆရာ C', 'Sample Teacher C', '예시 선생님 C'],
    headline: ['သင်္ချာကို အခြေခံကနေ တစ်ဆင့်ချင်း', 'Maths, one step at a time', '수학을 기초부터 한 단계씩'],
    courses: [
      {
        stage: 0,
        slug: 'sample-ged-maths',
        price: 55000,
        level: 'Beginner',
        title: ['GED သင်္ချာ အခြေခံ', 'GED Maths Basics', 'GED 수학 기초'],
        intro: ['အပိုင်းကိန်း၊ ရာခိုင်နှုန်းနဲ့ ညီမျှခြင်းကို အစကနေ ပြန်လေ့လာပါမယ်။', 'Fractions, percentages and equations from the beginning.', '분수, 퍼센트, 방정식을 처음부터 다시 배웁니다.'],
        audience: ['သင်္ချာကို ပြန်စလေ့လာချင်တဲ့ GED ဖြေမယ့်သူ', 'GED candidates who want to start maths again', '수학을 다시 시작하려는 GED 준비생'],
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
      {
        stage: 1,
        slug: 'sample-igcse-maths',
        exam: 'igcse',
        price: 80000,
        level: 'Advanced',
        title: ['Cambridge IGCSE သင်္ချာ 0580 (Extended)', 'Cambridge IGCSE Mathematics 0580 (Extended)', 'Cambridge IGCSE 수학 0580 (Extended)'],
        intro: ['Extended အဆင့်မှာ ပါတဲ့ အက္ခရာသင်္ချာ၊ တြီဂိုနိုမေတြီနဲ့ ဗက်တာကို လေ့လာပါမယ်။', 'Algebra, trigonometry and vectors at the Extended tier.', 'Extended 단계의 대수, 삼각비, 벡터를 배웁니다.'],
        audience: ['Cambridge 0580 Extended ကို ဖြေမယ့်သူ', 'Students taking Cambridge 0580 Extended', 'Cambridge 0580 Extended를 볼 학생'],
        goals: [
          'ကွင်းဖြည်တတ်မယ်၊ ဆခွဲကိန်း ခွဲတတ်မယ်\nထောင့်မှန်တြိဂံရဲ့ အနားအလျားကို ရှာတတ်မယ်\nဗက်တာတွေကို ပေါင်းတတ်မယ်',
          'Expand brackets and factorise\nFind a side of a right-angled triangle\nAdd vectors',
          '괄호를 풀고 인수분해를 할 수 있습니다\n직각삼각형의 변의 길이를 구할 수 있습니다\n벡터를 더할 수 있습니다',
        ],
        lessons: [
          { title: ['ကွင်းဖြည်ပြီး ဆခွဲကိန်း ခွဲကြမယ်', 'Expanding and factorising', '전개와 인수분해'], minutes: 1, video: '/samples/ged.mp4' },
          { title: ['ထောင့်မှန်တြိဂံနဲ့ sin၊ cos၊ tan', 'Sin, cos and tan in a right-angled triangle', '직각삼각형과 sin, cos, tan'], minutes: 1, video: '/samples/ged.mp4' },
          { title: ['ဗက်တာတွေကို ပေါင်းကြမယ်', 'Adding vectors', '벡터 더하기'], minutes: 1, video: '/samples/ged.mp4' },
        ],
      },
    ],
  },
]
