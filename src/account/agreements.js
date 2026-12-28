import { L } from '../lib/lang'

/* Drafts. A lawyer must check both before real accounts open. When PRIVACY or TERMS_OF_USE changes, raise PRIVACY_VERSION in server/workflow.js. */

export const TERMS_OF_USE = [
  L('အကောင့်တစ်ခုကို လူတစ်ယောက်ပဲ သုံးရပါမယ်။ စကားဝှက်ကို တခြားသူနဲ့ မမျှသုံးပါနဲ့။', 'One account is for one person. Don’t share your password.', '계정 하나는 한 사람만 씁니다. 비밀번호를 다른 사람과 함께 쓰지 마세요.'),
  L('ကိုယ့်နာမည်၊ အီးမေးလ်နဲ့ မွေးသက္ကရာဇ်ကို အမှန်အတိုင်း ဖြည့်ပါ။', 'Give your real name, email address and date of birth.', '이름, 이메일, 생년월일은 사실대로 입력하세요.'),
  L('ဗီဒီယို၊ ဉာဏ်စမ်းနဲ့ စာအုပ်တွေက ကိုယ်တိုင် လေ့လာဖို့ပါ။ ကူးယူတာ၊ ပြန်ရောင်းတာ၊ တခြားသူဆီ ဖြန့်တာ မလုပ်ရပါဘူး။', 'Videos, quizzes and textbooks are for your own study. Don’t copy, resell or pass them on.', '영상, 퀴즈, 교재는 본인 학습용입니다. 복사하거나 되팔거나 다른 사람에게 나눠 줄 수 없습니다.'),
  L('သင်တန်းရဲ့ ဈေးနှုန်းနဲ့ ကြည့်လို့ရမယ့်ကာလကို မဝယ်ခင် ပြပေးပါမယ်။', 'You will see the price and the access period of a course before you buy it.', '강좌의 가격과 수강 기간은 구매하기 전에 보여 드립니다.'),
  L('ဒီစည်းကမ်းတွေကို ချိုးဖောက်ရင် အကောင့်ကို ရပ်ဆိုင်းနိုင်ပါတယ်။', 'We may suspend an account that breaks these rules.', '이 약관을 어기면 계정 이용이 정지될 수 있습니다.'),
]

export const PRIVACY = [
  L('အီးမေးလ်၊ အမည်၊ မွေးသက္ကရာဇ်နဲ့ (ထည့်ထားရင်) ဖုန်းနံပါတ်ကို သိမ်းထားပါမယ်။', 'We store your email address, name, date of birth and, if you give it, your phone number.', '이메일, 이름, 생년월일과 (입력한 경우) 전화번호를 저장합니다.'),
  L(
    'ဝယ်ထားတဲ့ သင်တန်းတွေ၊ ကြည့်ပြီးသမျှ သင်ခန်းစာ၊ ဉာဏ်စမ်းနဲ့ စာမေးပွဲရမှတ်၊ မှတ်စုနဲ့ မေးခွန်းတွေကိုလည်း သိမ်းထားပါမယ်။',
    'We also store your purchases, the lessons you’ve watched, your quiz and test scores, notes and questions.',
    '구매한 강좌, 들은 강의, 퀴즈와 시험 점수, 노트, 질문도 저장합니다.',
  ),
  L(
    'အကောင့်ဝင်ဖို့၊ ကုဒ်ပို့ဖို့၊ သင်တန်းဖွင့်ပေးဖို့နဲ့ ဆက်သွယ်ဖို့ပဲ သုံးပါမယ်။ မွေးသက္ကရာဇ်ကိုတော့ အုပ်ထိန်းသူရဲ့ ခွင့်ပြုချက် လို၊ မလို သိဖို့ပဲ သုံးပါမယ်။',
    'We use them only to sign you in, send you codes, open your courses and contact you. Your date of birth only tells us whether a guardian has to agree.',
    '로그인, 인증번호 발송, 강좌 제공, 연락 목적으로만 사용합니다. 생년월일은 보호자 동의가 필요한지 확인하는 데만 씁니다.',
  ),
  L('ဗီဒီယိုကို ခိုးကူးတာ ကာကွယ်ဖို့ ဝယ်ထားတဲ့ သင်ခန်းစာ ဗီဒီယိုပေါ်မှာ ကိုယ့်အီးမေးလ်ကို ပြထားပါမယ်။', 'To protect the videos from being copied, your email address is shown over the lessons you bought.', '영상 무단 복제를 막기 위해 구매한 강의 영상 위에 본인 이메일이 표시됩니다.'),
  L('စကားဝှက်ကို ဝန်ထမ်းတွေတောင် မမြင်နိုင်ပါဘူး။', 'Nobody can read your password, not even our staff.', '비밀번호는 직원도 볼 수 없습니다.'),
]

export const DRAFT = L('ဒီစာသားက မူကြမ်းပဲ ရှိပါသေးတယ်။ မဖွင့်ခင် ရှေ့နေက စစ်ဆေးရပါမယ်။', 'This text is a draft. A lawyer must check it before we open.', '이 내용은 초안입니다. 서비스를 열기 전에 변호사 확인이 필요합니다.')
