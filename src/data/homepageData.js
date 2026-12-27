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
    description: L('IELTS Academic အတွက် သဒ္ဒါနဲ့ ဖြေဆိုနည်း', 'Grammar and answering skills for IELTS Academic', 'IELTS Academic을 위한 문법과 답안 작성'),
  },
  {
    exam: 'ged',
    icon: 'compass',
    description: L('GED နဲ့ Cambridge IGCSE အတွက် သင်္ချာ', 'Maths for GED and Cambridge IGCSE', 'GED와 Cambridge IGCSE를 위한 수학'),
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
