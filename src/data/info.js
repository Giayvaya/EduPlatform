import { L } from '../lib/lang'

// Exam facts must come from the official site. Update `CHECKED_ON` only after
// every fact below has been compared with its official page again.
export const CHECKED_ON = '2026-12-23'

export const EXAM_GUIDES = [
  {
    id: 'topik',
    exam: 'korean',
    name: 'TOPIK',
    about: L(
      'နိုင်ငံခြားသားများအတွက် ကိုရီးယားဘာသာ အရည်အချင်းစစ် စာမေးပွဲ',
      'A Korean language test for non-native speakers',
      '외국인을 위한 한국어능력시험',
    ),
    facts: [
      L('TOPIK I က အဆင့် ၁–၂၊ TOPIK II က အဆင့် ၃–၆ ဖြစ်ပါတယ်။', 'TOPIK I covers levels 1–2 and TOPIK II covers levels 3–6.', 'TOPIK I은 1~2급, TOPIK II는 3~6급입니다.'),
      L('TOPIK I မှာ Listening နဲ့ Reading ပါပါတယ်။', 'TOPIK I tests listening and reading.', 'TOPIK I은 듣기와 읽기를 평가합니다.'),
      L('မြန်မာနိုင်ငံက စာမေးပွဲကြေးနဲ့ ရက်စွဲကို တရားဝင်ဌာနမှာ စစ်ဆေးပါ။', 'Check the fees and dates for Myanmar with the official test office.', '미얀마 응시료와 일정은 공식 기관에서 확인하세요.'),
    ],
    link: 'https://www.topik.go.kr/',
  },
  {
    id: 'eps',
    exam: 'korean',
    name: 'EPS-TOPIK',
    about: L(
      'ကိုရီးယား အလုပ်သမားခွင့်ပြုစနစ် (EPS) အတွက် ဘာသာစကား စာမေးပွဲ',
      'The language test for Korea’s Employment Permit System',
      '한국 고용허가제를 위한 한국어 시험',
    ),
    facts: [
      L('Reading ၂၀ ပုဒ်၊ Listening ၂၀ ပုဒ် ရှိပါတယ်။', '20 reading and 20 listening questions.', '읽기 20문항, 듣기 20문항으로 구성됩니다.'),
      L('အပိုင်းတစ်ပိုင်းကို ၂၅ မိနစ် ဖြေရပါတယ်။', 'Each part takes 25 minutes.', '영역별 시험 시간은 25분입니다.'),
      L('စာမေးပွဲအောင်ရုံနဲ့ အလုပ်ရမယ်လို့ အာမမခံပါဘူး။', 'Passing does not guarantee a job.', '합격이 취업을 보장하지는 않습니다.'),
    ],
    link: 'https://epstopik.hrdkorea.or.kr/',
  },
  {
    id: 'ielts',
    exam: 'ielts',
    name: 'IELTS',
    about: L(
      'ပညာရေးနဲ့ အလုပ်အတွက် အင်္ဂလိပ်စာ စာမေးပွဲ',
      'An English test for study and work',
      '유학과 취업을 위한 영어 시험',
    ),
    facts: [
      L('Listening၊ Reading၊ Writing၊ Speaking ဆိုပြီး ၄ ပိုင်း ရှိပါတယ်။', 'Four parts: Listening, Reading, Writing and Speaking.', '듣기, 읽기, 쓰기, 말하기 네 영역으로 구성됩니다.'),
      L('Academic နဲ့ General Training ဆိုပြီး နှစ်မျိုး ရှိပါတယ်။', 'There are two types: Academic and General Training.', 'Academic과 General Training 두 종류가 있습니다.'),
      L('သွားမယ့်နိုင်ငံရဲ့ ဗီဇာစည်းမျဉ်းကို အရင်ဆုံး စစ်ဆေးပါ။', 'Check the visa rules of your destination first.', '가려는 나라의 비자 규정을 먼저 확인하세요.'),
    ],
    link: 'https://ielts.org/',
  },
  {
    id: 'ged',
    exam: 'ged',
    name: 'GED',
    about: L(
      'အမေရိကန် အထက်တန်းကျောင်းအောင် အဆင့်မီ စာမေးပွဲ',
      'A US high school equivalency test',
      '미국 고등학교 졸업 학력 시험',
    ),
    facts: [
      L('ဘာသာရပ် ၄ ခုရှိပြီး တစ်ခုစီမှာ ၁၄၅ မှတ် ရဖို့ လိုပါတယ်။', 'There are four subjects, and you need 145 in each one.', '네 과목이며, 과목마다 145점 이상을 받아야 합니다.'),
      L('မြန်မာနိုင်ငံမှာ စာရင်းမသွင်းခင် GED Ready မှာ ၁၄၅ မှတ် ရထားဖို့ လိုပါတယ်။', 'In Myanmar, you need 145 on GED Ready before you can book.', '미얀마에서는 예약하기 전에 GED Ready에서 145점을 받아야 합니다.'),
      L('ဘာသာရပ်တစ်ခုကို အမေရိကန်ဒေါ်လာ ၉၀ ကျပါတယ်။', 'The fee is USD 90 per subject.', '응시료는 과목당 90달러입니다.'),
      L('အသက် ၁၆–၁၇ နှစ်ဆိုရင် အထူးခွင့်ပြုချက် လိုပါတယ်။', 'If you’re 16 or 17, you need special permission (an age waiver).', '만 16~17세는 별도 승인이 필요합니다.'),
    ],
    link: 'https://www.ged.com/en/policies/myanmar/',
  },
  {
    id: 'igcse',
    exam: 'igcse',
    name: 'IGCSE',
    about: L(
      'Cambridge နဲ့ Pearson Edexcel တို့ရဲ့ နိုင်ငံတကာ အလယ်တန်းအဆင့် စာမေးပွဲ',
      'International secondary exams from Cambridge and Pearson Edexcel',
      'Cambridge와 Pearson Edexcel의 국제 중등 과정 시험',
    ),
    facts: [
      L('Cambridge နဲ့ Edexcel တို့ရဲ့ ဘာသာရပ်ကုဒ်နဲ့ သင်ရိုးတွေ မတူပါဘူး။', 'Cambridge and Edexcel use different subject codes and syllabuses.', 'Cambridge와 Edexcel은 과목 코드와 교육과정이 다릅니다.'),
      L('Cambridge သင်္ချာ 0580 က ၂၀၂၈ ခုနှစ်မှာ သင်ရိုးအသစ် ပြောင်းပါမယ်။', 'Cambridge Mathematics 0580 has a new syllabus from 2028.', 'Cambridge 수학 0580은 2028년부터 교육과정이 바뀝니다.'),
      L('ဘာသာရပ်ကုဒ်နဲ့ ဖြေမယ့်နှစ်ကို စာမေးပွဲဌာနမှာ အတည်ပြုပါ။', 'Confirm your subject code and exam year with your exam centre.', '과목 코드와 응시 연도를 시험 센터에서 확인하세요.'),
    ],
    link: 'https://www.cambridgeinternational.org/',
  },
]

export const REFUND_RULES = [
  {
    when: L('ဝယ်ပြီး ၇ ရက်အတွင်း၊ သင်ခန်းစာ မကြည့်ရသေးရင်', 'Within 7 days, no lessons watched', '7일 이내, 강의를 듣지 않은 경우'),
    result: L('ငွေအပြည့် ပြန်အမ်းပါမယ်', 'Full refund', '전액 환불'),
  },
  {
    when: L('သင်ခန်းစာတချို့ ကြည့်ပြီးရင်', 'Some lessons watched', '일부 강의를 들은 경우'),
    result: L('ကြည့်ပြီးတဲ့ သင်ခန်းစာအရေအတွက်အလိုက် နုတ်ပြီး ပြန်အမ်းပါမယ်', 'Refund less the lessons watched', '들은 강의만큼 차감 후 환불'),
  },
  {
    when: L('MiriStudy ဘက်က သင်တန်းရပ်ရင်', 'We stop the course', 'MiriStudy 사정으로 강좌가 중단된 경우'),
    result: L('ကျန်တဲ့ သင်ခန်းစာအားလုံးအတွက် ပြန်အမ်းပါမယ်', 'Refund for all remaining lessons', '남은 강의 수강료 전액 환불'),
  },
]

export const FAQS = [
  {
    q: L('အခု စာရင်းသွင်းလို့ ရပြီလား။', 'Can I enrol now?', '지금 수강 신청할 수 있나요?'),
    a: L('မရသေးပါဘူး။ ဒါက စမ်းသပ်ဆဲ ဝဘ်ဆိုက်မို့ ကျောင်းသားလက်ခံတာနဲ့ ငွေလက်ခံတာ မစသေးပါဘူး။', 'Not yet. This is a preview site, so enrolment and payments aren’t open.', '아직 신청할 수 없습니다. 미리보기 사이트라 수강생 모집과 결제를 시작하지 않았습니다.'),
  },
  {
    q: L('အလုပ် ဒါမှမဟုတ် ဗီဇာ လုပ်ပေးပါသလား။', 'Do you arrange jobs or visas?', '취업이나 비자도 도와주나요?'),
    a: L('မလုပ်ပေးပါဘူး။ သင်ခန်းစာတွေပဲ ပေးပါတယ်။ စရန်ငွေနဲ့ နိုင်ငံကူးလက်မှတ်လည်း ဘယ်တော့မှ မတောင်းပါဘူး။', 'No, we only provide lessons. We never ask for deposits or passports.', '아니요, 강의만 제공합니다. 보증금이나 여권을 요구하지 않습니다.'),
  },
  {
    q: L('အင်တာနက် နှေးရင် ကြည့်လို့ရမလား။', 'Can I watch on slow internet?', '인터넷이 느려도 볼 수 있나요?'),
    a: L('အရည်အသွေးနိမ့် ဗီဒီယိုနဲ့ အသံသီးသန့် ရွေးလို့ရအောင် စီစဉ်ထားပါတယ်။ မြန်မာနိုင်ငံမှာ စမ်းသပ်ပြီးမှ အတည်ပြုပါမယ်။', 'We’re planning low-quality video and audio-only options. We’ll confirm them after testing in Myanmar.', '저화질 영상과 음성만 듣기 기능을 준비하고 있습니다. 미얀마에서 테스트한 뒤 확정합니다.'),
  },
  {
    q: L('စာမေးပွဲအောင်မယ်လို့ အာမခံပါသလား။', 'Do you guarantee I’ll pass?', '합격을 보장하나요?'),
    a: L('အာမမခံပါဘူး။ ရလဒ်က ကိုယ်ဘယ်လောက် ကြိုးစားလဲဆိုတာနဲ့ စာမေးပွဲအခြေအနေပေါ် မူတည်ပါတယ်။', 'No. Your result depends on your own study and on the exam itself.', '보장하지 않습니다. 결과는 본인의 노력과 시험 상황에 따라 달라집니다.'),
  },
]

export const LEVEL_TEST = [
  { q: L('“na” လို့ အသံထွက်တဲ့ စာလုံးကို ရွေးပါ။', 'Which one is read “na”?', '“na”로 읽는 글자는 무엇인가요?'), options: ['너', '나', '노', '누'], answer: 1 },
  { q: L('밥 ကို ဘယ်လို ဖတ်ပါသလဲ။', 'How is 밥 read?', '‘밥’은 어떻게 읽나요?'), options: ['bam', 'ban', 'bap', 'bang'], answer: 2 },
  {
    q: L('물 ရဲ့ အဓိပ္ပာယ်ကို ရွေးပါ။', 'What does 물 mean?', '‘물’은 무슨 뜻인가요?'),
    options: [L('မီး', 'fire', '불'), L('ရေ', 'water', '마시는 물'), L('ထမင်း', 'cooked rice', '밥'), L('လမ်း', 'road', '길')],
    answer: 1,
  },
  {
    q: L('안녕하세요 ကို ဘယ်အချိန်မှာ သုံးပါသလဲ။', 'When do you say 안녕하세요?', '‘안녕하세요’는 언제 쓰나요?'),
    options: [L('နှုတ်ဆက်တဲ့အခါ', 'When greeting someone', '인사할 때'), L('တောင်းပန်တဲ့အခါ', 'When apologising', '사과할 때'), L('ဈေးမေးတဲ့အခါ', 'When asking a price', '가격을 물을 때'), L('ငြင်းတဲ့အခါ', 'When refusing', '거절할 때')],
    answer: 0,
  },
  { q: L('저는 학생___. ကွက်လပ်မှာ ဘာဖြည့်မလဲ။', 'Fill in the blank: 저는 학생___.', '빈칸에 알맞은 말을 고르세요: 저는 학생___.'), options: ['예요', '이에요', '를', '에서'], answer: 1 },
  { q: L('물___ 마셔요. ကွက်လပ်မှာ ဘာဖြည့်မလဲ။', 'Fill in the blank: 물___ 마셔요.', '빈칸에 알맞은 말을 고르세요: 물___ 마셔요.'), options: ['를', '을', '에', '와'], answer: 1 },
  { q: L('저는 지금 학교___ 가요. ကွက်လပ်မှာ ဘာဖြည့်မလဲ။', 'Fill in the blank: 저는 지금 학교___ 가요.', '빈칸에 알맞은 말을 고르세요: 저는 지금 학교___ 가요.'), options: ['에', '을', '에서', '이'], answer: 0 },
  { q: L('어제 친구를 ___. ကွက်လပ်မှာ ဘာဖြည့်မလဲ။', 'Fill in the blank: 어제 친구를 ___.', '빈칸에 알맞은 말을 고르세요: 어제 친구를 ___.'), options: ['만나요', '만날 거예요', '만났어요', '만나세요'], answer: 2 },
  { q: L('비가 ___ 우산을 가져가세요. ကွက်လပ်မှာ ဘာဖြည့်မလဲ။', 'Fill in the blank: 비가 ___ 우산을 가져가세요.', '빈칸에 알맞은 말을 고르세요: 비가 ___ 우산을 가져가세요.'), options: ['오지만', '오니까', '오려고', '오거나'], answer: 1 },
  { q: L('한국에 ___ 지 2년이 됐어요. ကွက်လပ်မှာ ဘာဖြည့်မလဲ။', 'Fill in the blank: 한국에 ___ 지 2년이 됐어요.', '빈칸에 알맞은 말을 고르세요: 한국에 ___ 지 2년이 됐어요.'), options: ['올', '오는', '온', '오던'], answer: 2 },
]
