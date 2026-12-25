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
      L('TOPIK I မှာ Listening နဲ့ Reading ပါပါတယ်။', 'TOPIK I tests listening and reading.', 'TOPIK I은 듣기와 읽기를 봅니다.'),
      L('မြန်မာနိုင်ငံက စာမေးပွဲကြေးနဲ့ ရက်စွဲကို တရားဝင်ဌာနမှာ စစ်ဆေးပါ။', 'Check the fee and dates in Myanmar with the official office.', '미얀마 응시료와 일정은 공식 기관에서 확인하세요.'),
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
      L('Reading ၂၀ ပုဒ်၊ Listening ၂၀ ပုဒ် ရှိပါတယ်။', '20 reading and 20 listening questions.', '읽기 20문항, 듣기 20문항입니다.'),
      L('အပိုင်းတစ်ပိုင်းကို ၂၅ မိနစ် ဖြေရပါတယ်။', 'Each part takes 25 minutes.', '영역마다 25분입니다.'),
      L('စာမေးပွဲအောင်ရုံနဲ့ အလုပ်ရမယ်လို့ အာမမခံပါဘူး။', 'Passing does not guarantee a job.', '합격해도 취업이 보장되지는 않습니다.'),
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
      L('Listening၊ Reading၊ Writing၊ Speaking ဆိုပြီး ၄ ပိုင်း ရှိပါတယ်။', 'Four parts: Listening, Reading, Writing and Speaking.', '듣기, 읽기, 쓰기, 말하기 네 영역입니다.'),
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
      L('ဘာသာရပ် ၄ ခုရှိပြီး တစ်ခုစီမှာ ၁၄၅ မှတ် ရဖို့ လိုပါတယ်။', 'Four subjects, with 145 needed in each one.', '4과목이며 과목마다 145점이 필요합니다.'),
      L('မြန်မာနိုင်ငံမှာ စာရင်းမသွင်းခင် GED Ready မှာ ၁၄၅ မှတ် ရထားဖို့ လိုပါတယ်။', 'In Myanmar you need 145 on GED Ready before booking.', '미얀마에서는 예약 전에 GED Ready 145점이 필요합니다.'),
      L('ဘာသာရပ်တစ်ခုကို အမေရိကန်ဒေါ်လာ ၉၀ ကျပါတယ်။', 'The fee is USD 90 per subject.', '응시료는 과목당 90달러입니다.'),
      L('အသက် ၁၆–၁၇ နှစ်ဆိုရင် အထူးခွင့်ပြုချက် လိုပါတယ်။', 'Ages 16–17 need an age waiver.', '16~17세는 별도 승인이 필요합니다.'),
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
      L('Cambridge နဲ့ Edexcel တို့ရဲ့ ဘာသာရပ်ကုဒ်နဲ့ သင်ရိုးတွေ မတူပါဘူး။', 'Cambridge and Edexcel use different codes and syllabuses.', 'Cambridge와 Edexcel은 코드와 교육과정이 다릅니다.'),
      L('Cambridge သင်္ချာ 0580 က ၂၀၂၈ ခုနှစ်မှာ သင်ရိုးအသစ် ပြောင်းပါမယ်။', 'Cambridge Mathematics 0580 has a new syllabus from 2028.', 'Cambridge 수학 0580은 2028년부터 새 교육과정입니다.'),
      L('ဘာသာရပ်ကုဒ်နဲ့ ဖြေမယ့်နှစ်ကို စာမေးပွဲဌာနမှာ အတည်ပြုပါ။', 'Confirm your code and exam year with your centre.', '과목 코드와 응시 연도를 시험 센터에서 확인하세요.'),
    ],
    link: 'https://www.cambridgeinternational.org/',
  },
]

// No teacher has been confirmed yet, so no names or careers are shown.
export const TEACHER_SLOTS = [
  { exam: 'korean', mark: '한', needs: L('TOPIK အဆင့်နှင့် သင်ကြားမှု အတွေ့အကြုံ', 'TOPIK level and teaching experience', 'TOPIK 급수와 강의 경력') },
  { exam: 'ielts', mark: 'Aa', needs: L('IELTS အမှတ်နှင့် သင်ကြားမှု အတွေ့အကြုံ', 'IELTS score and teaching experience', 'IELTS 점수와 강의 경력') },
  { exam: 'ged', mark: 'x²', needs: L('ဘာသာရပ်ဆိုင်ရာ ဘွဲ့နှင့် သင်ကြားမှု အတွေ့အကြုံ', 'Subject degree and teaching experience', '전공 학위와 강의 경력') },
]

// Draft only. A Myanmar lawyer must approve it before anything is sold.
export const REFUND_RULES = [
  {
    when: L('ဝယ်ပြီး ၇ ရက်အတွင်း၊ သင်ခန်းစာ မကြည့်ရသေးရင်', 'Within 7 days, nothing watched', '7일 이내, 강의를 듣지 않은 경우'),
    result: L('ငွေအပြည့် ပြန်အမ်းပါမယ်', 'Full refund', '전액 환불'),
  },
  {
    when: L('သင်ခန်းစာတချို့ ကြည့်ပြီးရင်', 'Some lessons watched', '일부 강의를 들은 경우'),
    result: L('ကြည့်ပြီးတဲ့ သင်ခန်းစာအရေအတွက်အလိုက် နုတ်ပြီး ပြန်အမ်းပါမယ်', 'Refund minus the lessons watched', '들은 강의 수만큼 빼고 환불'),
  },
  {
    when: L('EduPlatform ဘက်က သင်တန်းရပ်ရင်', 'We stop the course', '회사 사정으로 중단된 경우'),
    result: L('ကျန်တဲ့ သင်ခန်းစာအားလုံးအတွက် ပြန်အမ်းပါမယ်', 'Refund for all remaining lessons', '남은 강의 전액 환불'),
  },
]

export const FAQS = [
  {
    q: L('ယခု စာရင်းသွင်းလို့ ရပြီလား။', 'Can I enrol now?', '지금 수강 신청할 수 있나요?'),
    a: L('မရသေးပါဘူး။ ဒါက စမ်းသပ်ဝဘ်ဆိုက် ဖြစ်လို့ ကျောင်းသားလက်ခံတာ၊ ငွေလက်ခံတာ မလုပ်သေးပါဘူး။', 'Not yet. This is a preview site. We are not recruiting students or taking payments.', '아직 안 됩니다. 이 사이트는 시안이며 학생 모집과 결제를 하지 않습니다.'),
  },
  {
    q: L('အလုပ် ဒါမှမဟုတ် ဗီဇာ လုပ်ပေးပါသလား။', 'Do you arrange jobs or visas?', '취업이나 비자를 도와주나요?'),
    a: L('မလုပ်ပေးပါဘူး။ သင်ခန်းစာတွေပဲ ပြင်ဆင်ပေးပါတယ်။ စရန်ငွေနဲ့ နိုင်ငံကူးလက်မှတ်လည်း ဘယ်တော့မှ မတောင်းပါဘူး။', 'No. We only prepare lessons. We never ask for deposits or passports.', '아니요. 강의만 준비합니다. 예치금이나 여권을 요구하지 않습니다.'),
  },
  {
    q: L('အင်တာနက် နှေးရင် ကြည့်လို့ရမလား။', 'Will lessons work on slow internet?', '인터넷이 느려도 볼 수 있나요?'),
    a: L('အရည်အသွေးနိမ့် ဗီဒီယိုနဲ့ အသံသီးသန့် ရွေးလို့ရအောင် စီစဉ်ထားပါတယ်။ မြန်မာနိုင်ငံမှာ စမ်းသပ်ပြီးမှ အတည်ပြုပါမယ်။', 'Low-quality video and audio-only options are planned. We will confirm them after testing in Myanmar.', '저화질 영상과 음성 전용 옵션을 계획하고 있으며, 미얀마에서 시험한 뒤 확정합니다.'),
  },
  {
    q: L('စာမေးပွဲအောင်ရန် အာမခံပါသလား။', 'Do you guarantee a pass?', '합격을 보장하나요?'),
    a: L('အာမမခံပါဘူး။ ရလဒ်က ကိုယ့်လေ့လာမှုနဲ့ စာမေးပွဲအခြေအနေပေါ် မူတည်ပါတယ်။', 'No. Results depend on your study and on the exam.', '보장하지 않습니다. 결과는 공부와 시험에 따라 달라집니다.'),
  },
]

export const LEVEL_TEST = [
  { q: L('“na” လို့ အသံထွက်တဲ့ စာလုံးကို ရွေးပါ။', 'Which one is read “na”?', '"na"로 읽는 글자는?'), options: ['너', '나', '노', '누'], answer: 1 },
  { q: L('밥 ကို ဘယ်လို ဖတ်ပါသလဲ။', 'How is 밥 read?', '밥은 어떻게 읽나요?'), options: ['bam', 'ban', 'bap', 'bang'], answer: 2 },
  {
    q: L('물 ရဲ့ အဓိပ္ပာယ်ကို ရွေးပါ။', 'What does 물 mean?', '물의 뜻은?'),
    options: [L('မီး', 'fire', '불'), L('ရေ', 'water', '마시는 물'), L('ထမင်း', 'cooked rice', '밥'), L('လမ်း', 'road', '길')],
    answer: 1,
  },
  {
    q: L('안녕하세요 ကို ဘယ်အချိန်မှာ သုံးပါသလဲ။', 'When do you say 안녕하세요?', '안녕하세요는 언제 쓰나요?'),
    options: [L('နှုတ်ဆက်သောအခါ', 'When greeting someone', '인사할 때'), L('တောင်းပန်သောအခါ', 'When apologising', '사과할 때'), L('ဈေးမေးသောအခါ', 'When asking a price', '가격을 물을 때'), L('ငြင်းသောအခါ', 'When refusing', '거절할 때')],
    answer: 0,
  },
  { q: L('저는 학생___. ကွက်လပ်ဖြည့်ပါ။', 'Complete: 저는 학생___.', '빈칸: 저는 학생___.'), options: ['예요', '이에요', '를', '에서'], answer: 1 },
  { q: L('물___ 마셔요. ကွက်လပ်ဖြည့်ပါ။', 'Complete: 물___ 마셔요.', '빈칸: 물___ 마셔요.'), options: ['를', '을', '에', '와'], answer: 1 },
  { q: L('저는 지금 학교___ 가요. ကွက်လပ်ဖြည့်ပါ။', 'Complete: 저는 지금 학교___ 가요.', '빈칸: 저는 지금 학교___ 가요.'), options: ['에', '을', '에서', '이'], answer: 0 },
  { q: L('어제 친구를 ___. ကွက်လပ်ဖြည့်ပါ။', 'Complete: 어제 친구를 ___.', '빈칸: 어제 친구를 ___.'), options: ['만나요', '만날 거예요', '만났어요', '만나세요'], answer: 2 },
  { q: L('비가 ___ 우산을 가져가세요. ကွက်လပ်ဖြည့်ပါ။', 'Complete: 비가 ___ 우산을 가져가세요.', '빈칸: 비가 ___ 우산을 가져가세요.'), options: ['오지만', '오니까', '오려고', '오거나'], answer: 1 },
  { q: L('한국에 ___ 지 2년이 됐어요. ကွက်လပ်ဖြည့်ပါ။', 'Complete: 한국에 ___ 지 2년이 됐어요.', '빈칸: 한국에 ___ 지 2년이 됐어요.'), options: ['올', '오는', '온', '오던'], answer: 2 },
]
