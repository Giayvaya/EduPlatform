// Structured content for the MiriStudy homepage.
// The courses themselves come from the course list (src/lib/courseList.js).
import { L } from '../lib/lang.js'

/** Written the same in every language. Each one finds a course in the list. */
export const POPULAR_SEARCHES = ['TOPIK', 'EPS-TOPIK', 'IELTS', 'GED', 'IGCSE']

/** One for each subject filter of the course list. `exam` opens that filter. */
export const LEARNING_CATEGORIES = [
  {
    exam: 'korean',
    icon: 'book',
    description: L('ဟန်ဂူးလ် အခြေခံကနေ TOPIK နဲ့ EPS-TOPIK အထိ', 'From the Hangul alphabet to TOPIK and EPS-TOPIK', '한글 기초부터 TOPIK, EPS-TOPIK까지'),
  },
  {
    exam: 'ielts',
    icon: 'layers',
    description: L('IELTS Academic အတွက် သဒ္ဒါနဲ့ ဖြေဆိုနည်း', 'Grammar and answering skills for IELTS Academic', 'IELTS Academic 대비 문법과 답안 작성법'),
  },
  {
    exam: 'ged',
    icon: 'compass',
    description: L('GED နဲ့ Cambridge IGCSE အတွက် သင်္ချာ', 'Maths for GED and Cambridge IGCSE', 'GED와 Cambridge IGCSE 대비 수학'),
  },
]

// Say only what the site really does.
export const WHY_CHOOSE_FEATURES = [
  {
    id: 'curriculum',
    icon: 'layers',
    title: L('အဆင့်လိုက် စီထားတဲ့ သင်ရိုး', 'A step-by-step curriculum', '단계별 커리큘럼'),
    description: L(
      'ဆရာတစ်ယောက်စီရဲ့ သင်တန်းတွေကို အခြေခံကနေ စာမေးပွဲအထိ အစဉ်လိုက် စီထားပါတယ်။ ဒါကြောင့် နောက်ထပ် ဘာဆက်လေ့လာရမလဲဆိုတာ အလွယ်တကူ သိနိုင်ပါတယ်။',
      'Each teacher’s courses run in order, from the basics to the exam, so you always know what comes next.',
      '선생님별로 기초부터 시험 대비까지 강좌를 순서대로 정리해 두어, 다음에 무엇을 들을지 바로 알 수 있습니다.',
    ),
  },
  {
    id: 'together',
    icon: 'book',
    title: L('ဗီဒီယို၊ ဉာဏ်စမ်းနဲ့ စာအုပ် တစ်စုတည်း', 'Videos, quizzes and textbook together', '영상, 퀴즈, 교재를 한 번에'),
    description: L(
      'သင်တန်းတစ်ခု ဝယ်လိုက်တာနဲ့ ဗီဒီယိုသင်ခန်းစာ၊ ဉာဏ်စမ်းနဲ့ စာအုပ်ကို တစ်ခါတည်း သုံးလို့ရပါတယ်။',
      'Buy one course and you get its video lessons, quizzes and textbook all at once.',
      '강좌 하나만 구매하면 영상 강의와 퀴즈, 교재를 모두 이용할 수 있습니다.',
    ),
  },
  {
    id: 'flexible',
    icon: 'clock',
    title: L('ကိုယ့်အချိန်နဲ့ကိုယ် လေ့လာနိုင်', 'Learn at your own pace', '내 일정에 맞춘 학습'),
    description: L(
      'အားတဲ့အချိန်မှာ ကြည့်နိုင်ပြီး ရပ်ထားတဲ့နေရာကနေ ဆက်ကြည့်လို့ရပါတယ်။ ပြီးသွားတဲ့ သင်ခန်းစာတွေကိုလည်း မှတ်ထားပေးပါတယ်။',
      'Watch whenever you have time and pick up where you left off. Completed lessons are marked for you.',
      '원하는 시간에 듣고, 멈춘 곳부터 이어서 들을 수 있습니다. 완료한 강의도 표시됩니다.',
    ),
  },
  {
    id: 'questions',
    icon: 'users',
    title: L('မရှင်းတာရှိရင် မေးနိုင်', 'Ask when you’re stuck', '궁금하면 바로 질문'),
    description: L(
      'သင်ခန်းစာတိုင်းမှာ မေးခွန်းမေးလို့ရပါတယ်။ တခြားကျောင်းသားတွေရဲ့ မေးခွန်းနဲ့ အဖြေတွေကိုလည်း ဖတ်နိုင်ပါတယ်။',
      'You can ask about any lesson, and read other students’ questions and answers.',
      '모든 강의에 질문을 남길 수 있고, 다른 학생의 질문과 답변도 볼 수 있습니다.',
    ),
  },
]
