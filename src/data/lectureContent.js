import { L } from '../lib/lang.js'

// Everything a lesson needs, in one place: the slides of the video, the short report,
// the quiz, the test and the textbook. After a change run `npm run lectures`, so the
// video and the PDFs say the same as the page.
//
// Words of the language being taught are plain strings. They are the same for every reader.
// A question may have `text`: the sentence it asks about.

const BLANK = L('ကွက်လပ်မှာ ဘာထည့်ရမလဲ။', 'What goes in the gap?', '빈칸에 들어갈 말은?')
const MEANING = L('ဒီဝါကျက ဘာအဓိပ္ပာယ်လဲ။', 'What does this sentence mean?', '이 문장의 뜻은?')
const WRONG = L('ဘယ်ဝါကျက မှားနေလဲ။', 'Which sentence is wrong?', '틀린 문장은?')

const KOREAN = {
  slides: [
    { lines: ['저는 민민입니다.'], note: L('ဒီသင်ခန်းစာမှာ ကိုယ့်ကိုယ်ကို ကိုရီးယားလို မိတ်ဆက်တတ်အောင် လေ့လာပါမယ်။', 'In this lesson you learn to introduce yourself in Korean.', '이번 강의에서는 한국어로 자기소개하는 법을 배웁니다.') },
    { lines: ['저는 + 이름 + 입니다', '저는 아웅아웅입니다.'], note: L('저는 နဲ့ 입니다 ကြားမှာ ကိုယ့်နာမည်ကို ထည့်ပါ။', 'Put your name between 저는 and 입니다.', '‘저는’과 ‘입니다’ 사이에 이름을 넣으세요.') },
    { lines: ['저는 학생입니다.', '저는 요리사입니다.'], note: L('အလုပ်အကိုင်ကိုလည်း ဒီပုံစံအတိုင်း ပြောပါတယ်။ 학생 က ကျောင်းသား၊ 요리사 က စားဖိုမှူးပါ။', 'Jobs work the same way. 학생 is a student and 요리사 is a cook.', '직업도 똑같이 말합니다.') },
    { lines: ['저 → 저는', '선생님 → 선생님은'], note: L('သရနဲ့ ဆုံးရင် 는၊ အောက်ဗျည်းနဲ့ ဆုံးရင် 은 ကို သုံးပါ။', 'Use 는 after a vowel and 은 after a final consonant.', '모음 뒤에는 ‘는’, 받침 뒤에는 ‘은’을 씁니다.') },
    { lines: ['학생입니까?', '네, 학생입니다.'], note: L('မေးချင်ရင် 입니다 နေရာမှာ 입니까? လို့ ပြောပါ။', 'To ask, change 입니다 to 입니까?', '물을 때는 ‘입니다’를 ‘입니까?’로 바꿉니다.') },
    { lines: ['학생이 아닙니다.', '의사가 아닙니다.'], note: L('မဟုတ်ဘူးလို့ ပြောရင် အောက်ဗျည်းနောက်မှာ 이 아닙니다၊ သရနောက်မှာ 가 아닙니다 ကို သုံးပါ။', 'To say “not”, use 이 아닙니다 after a final consonant and 가 아닙니다 after a vowel.', '아니라고 할 때는 받침 뒤에 ‘이 아닙니다’, 모음 뒤에 ‘가 아닙니다’를 씁니다.') },
    { lines: ['저는 ○○입니다.'], note: L('အခု ကိုယ့်နာမည်နဲ့ အသံထွက်ပြီး ပြောကြည့်ပါ။ ပြီးရင် ဉာဏ်စမ်းကို ဖြေပါ။', 'Now say it aloud with your own name. Then take the quiz.', '이제 자기 이름으로 소리 내어 말해 보고 퀴즈를 풀어 보세요.') },
  ],
  report: {
    core: L('저는 နဲ့ 입니다 ကြားမှာ နာမည် ဒါမှမဟုတ် အလုပ်အကိုင်ကို ထည့်လိုက်ရင် မိတ်ဆက်စကား ဖြစ်သွားပါတယ်။', 'Put your name or job between 저는 and 입니다, and you have introduced yourself.', '‘저는’과 ‘입니다’ 사이에 이름이나 직업을 넣으면 자기소개가 됩니다.'),
    points: [
      { point: L('은 နဲ့ 는', '은 and 는', '‘은’과 ‘는’'), detail: L('အောက်ဗျည်းနောက်မှာ 은၊ သရနောက်မှာ 는 ကို သုံးပါတယ်။ 선생님은၊ 저는', '은 follows a final consonant and 는 follows a vowel: 선생님은, 저는.', '받침 뒤에는 ‘은’, 모음 뒤에는 ‘는’을 씁니다. (선생님은, 저는)') },
      { point: L('မေးခွန်းက 입니까?', 'A question ends in 입니까?', '물을 때는 ‘입니까?’'), detail: L('학생입니까? လို့ မေးရင် 네, 학생입니다 လို့ ဖြေပါတယ်။', 'Ask 학생입니까? and answer 네, 학생입니다.', '“학생입니까?”라고 물으면 “네, 학생입니다.”라고 대답합니다.') },
      { point: L('မဟုတ်ဘူးဆိုရင် 아닙니다', '“Not” is 아닙니다', '아니라고 할 때는 ‘아닙니다’'), detail: L('အောက်ဗျည်းနောက်မှာ 이၊ သရနောက်မှာ 가 ထည့်ပါ။ 학생이 아닙니다၊ 의사가 아닙니다', 'Add 이 after a final consonant and 가 after a vowel: 학생이 아닙니다, 의사가 아닙니다.', '받침 뒤에는 ‘이’, 모음 뒤에는 ‘가’를 붙입니다. (학생이 아닙니다, 의사가 아닙니다)') },
    ],
    mistakes: [['저은 학생입니다.', '저는 학생입니다.'], ['의사이 아닙니다.', '의사가 아닙니다.'], ['학생입니다?', '학생입니까?']],
  },
  quiz: [
    { q: BLANK, text: '저___ 학생입니다.', options: ['은', '는', '이', '를'], answer: 1, why: L('저 က သရနဲ့ ဆုံးလို့ 는 ကို သုံးပါတယ်။', '저 ends in a vowel, so it takes 는.', '‘저’는 모음으로 끝나므로 ‘는’을 씁니다.') },
    { q: MEANING, text: '저는 의사입니다.', options: [L('ကျွန်တော် ဆရာဝန်ပါ', 'I am a doctor.', '나는 의사다.'), L('ကျွန်တော် ဆရာဝန် မဟုတ်ပါဘူး', 'I am not a doctor.', '나는 의사가 아니다.'), L('ဆရာဝန်လား', 'Are you a doctor?', '의사인가?'), L('ဆရာဝန် ရှိလား', 'Is there a doctor?', '의사가 있는가?')], answer: 0, why: L('의사 က ဆရာဝန်ပါ။ 입니다 နဲ့ ဆုံးလို့ ပုံမှန်ဝါကျ ဖြစ်ပါတယ်။', '의사 is a doctor, and 입니다 makes a plain statement.', '‘의사’에 ‘입니다’를 붙인 평서문입니다.') },
    { q: L('“ကျောင်းသားလား” လို့ မေးတဲ့ ဝါကျကို ရွေးပါ။', 'Choose the sentence that asks “Are you a student?”', '학생인지 묻는 문장을 고르세요.'), options: ['학생입니다.', '학생이 아닙니다.', '학생입니까?', '저는 학생입니다.'], answer: 2, why: L('မေးခွန်းက 입니까? နဲ့ ဆုံးပါတယ်။', 'A question ends in 입니까?', '묻는 문장은 ‘입니까?’로 끝납니다.') },
    { q: BLANK, text: '저는 학생___ 아닙니다.', options: ['가', '를', '에', '이'], answer: 3, why: L('학생 မှာ အောက်ဗျည်း ပါလို့ 이 ကို သုံးပါတယ်။', '학생 ends in a final consonant, so it takes 이.', '‘학생’에는 받침이 있으므로 ‘이’를 씁니다.') },
  ],
  test: [
    { q: BLANK, text: '선생님___ 미얀마 사람입니다.', options: ['은', '는', '를', '에'], answer: 0, why: L('선생님 က အောက်ဗျည်းနဲ့ ဆုံးလို့ 은 ပါ။', '선생님 ends in a final consonant, so it takes 은.', '‘선생님’은 받침으로 끝나므로 ‘은’입니다.') },
    { q: L('“ကျွန်တော် စားဖိုမှူးပါ” ကို ရွေးပါ။', 'Choose “I am a cook.”', '"나는 요리사다"에 맞는 문장을 고르세요.'), options: ['요리사입니까?', '저는 요리사입니다.', '저는 요리사가 아닙니다.', '저는 의사입니다.'], answer: 1, why: L('요리사 က စားဖိုမှူးပါ။ 저는 နဲ့ 입니다 ကြားမှာ ထည့်ပါတယ်။', '요리사 is a cook. It goes between 저는 and 입니다.', '‘요리사’를 ‘저는’과 ‘입니다’ 사이에 넣습니다.') },
    { q: BLANK, text: '저는 의사___ 아닙니다.', options: ['이', '를', '가', '에'], answer: 2, why: L('의사 က သရနဲ့ ဆုံးလို့ 가 ပါ။', '의사 ends in a vowel, so it takes 가.', '‘의사’는 모음으로 끝나므로 ‘가’입니다.') },
    { q: MEANING, text: '회사원입니까?', options: [L('ကုမ္ပဏီဝန်ထမ်းပါ', 'I am an office worker.', '나는 회사원이다.'), L('ကုမ္ပဏီဝန်ထမ်း မဟုတ်ပါဘူး', 'I am not an office worker.', '나는 회사원이 아니다.'), L('ကုမ္ပဏီက ဘယ်မှာလဲ', 'Where is the office?', '회사가 어디인가?'), L('ကုမ္ပဏီဝန်ထမ်းလား', 'Are you an office worker?', '회사원인가?')], answer: 3, why: L('입니까? နဲ့ ဆုံးလို့ မေးခွန်းပါ။', 'It ends in 입니까?, so it is a question.', '‘입니까?’로 끝나므로 묻는 문장입니다.') },
    { q: BLANK, text: '가: 학생입니까?  나: 네, ______.', options: ['학생입니다', '학생이 아닙니다', '학생입니까', '의사입니다'], answer: 0, why: L('네 က ဟုတ်ကဲ့ပါ။ ဒါကြောင့် 학생입니다 လို့ ဆက်ဖြေပါတယ်။', '네 means yes, so the answer goes on with 학생입니다.', '‘네’라고 했으므로 ‘학생입니다’가 이어집니다.') },
    { q: WRONG, options: ['저는 민민입니다.', '민민은 학생입니다.', '저은 학생입니다.', '저는 학생이 아닙니다.'], answer: 2, why: L('저 နောက်မှာ 는 ကို သုံးရပါတယ်။', '저 must take 는.', '‘저’ 뒤에는 ‘는’을 써야 합니다.') },
    { q: BLANK, text: '가: 의사입니까?  나: 아니요, ______.', options: ['의사입니다', '의사가 아닙니다', '의사이 아닙니다', '의사입니까'], answer: 1, why: L('아니요 က မဟုတ်ပါဘူးလို့ ဖြေတာပါ။ 의사 က သရနဲ့ ဆုံးလို့ 가 아닙니다 ပါ။', '아니요 means no. 의사 ends in a vowel, so it is 가 아닙니다.', '‘아니요’라고 했고, ‘의사’는 모음으로 끝나므로 ‘가 아닙니다’입니다.') },
    { q: L('은 ကို ဘယ်စကားလုံးနောက်မှာ သုံးရမလဲ။', 'Which word takes 은?', '‘은’이 붙는 말은?'), options: ['저', '의사', '요리사', '학생'], answer: 3, why: L('학생 တစ်ခုပဲ အောက်ဗျည်းနဲ့ ဆုံးပါတယ်။', 'Only 학생 ends in a final consonant.', '‘학생’만 받침으로 끝납니다.') },
  ],
  textbook: {
    intro: L('ဗီဒီယိုကို အရင်ကြည့်ပြီးမှ ဒီစာအုပ်ကို ဖတ်ပါ။ ဥပမာကို အသံထွက်ဖတ်ပြီး လေ့ကျင့်ခန်းကို လုပ်ပါ။', 'Watch the video first. Read each example aloud, then do the exercises.', '영상을 먼저 보고 예문을 소리 내어 읽은 뒤 연습 문제를 푸세요.'),
    units: [
      {
        heading: L('နာမည်နဲ့ အလုပ်အကိုင် ပြောခြင်း', 'Your name and your job', '이름과 직업 말하기'),
        body: L('저는 က “ကျွန်တော်” ဒါမှမဟုတ် “ကျွန်မ” ပါ။ 입니다 ကို ဝါကျအဆုံးမှာ ထားပြီး ယဉ်ယဉ်ကျေးကျေး ပြောပါတယ်။\n\n학생 ကျောင်းသား၊ 의사 ဆရာဝန်၊ 요리사 စားဖိုမှူး၊ 회사원 ကုမ္ပဏီဝန်ထမ်း', '저는 means “I”. 입니다 comes at the end of the sentence and is polite.\n\n학생 student, 의사 doctor, 요리사 cook, 회사원 office worker', '‘저는’은 자기를 낮추어 부르는 말이고, ‘입니다’는 문장 끝에 오는 공손한 말입니다.\n\n학생, 의사, 요리사, 회사원'),
        problem: L('“ကျွန်တော် ဆရာဝန်ပါ” ကို ကိုရီးယားလို ရေးပါ။', 'Write “I am a doctor” in Korean.', '의사라고 자기소개해 보세요.'),
        solution: '저는 + 의사 + 입니다 → 저는 의사입니다.',
        exercises: [
          { q: L('ကိုယ့်နာမည်နဲ့ ပြည့်စုံအောင် ရေးပါ။ 저는 ______입니다.', 'Complete it with your own name: 저는 ______입니다.', '자기 이름으로 완성하세요. 저는 ______입니다.'), a: '저는 민민입니다.' },
          { q: L('“ကျွန်တော် ကျောင်းသားပါ” ကို ကိုရီးယားလို ရေးပါ။', 'Write “I am a student” in Korean.', '학생이라고 자기소개하세요.'), a: '저는 학생입니다.' },
          { q: L('“ကျွန်တော် ကုမ္ပဏီဝန်ထမ်းပါ” ကို ကိုရီးယားလို ရေးပါ။', 'Write “I am an office worker” in Korean.', '회사원이라고 자기소개하세요.'), a: '저는 회사원입니다.' },
        ],
      },
      {
        heading: L('은 နဲ့ 는 ရွေးနည်း', 'Choosing 은 or 는', '‘은’과 ‘는’ 고르기'),
        body: L('နာမ်ရဲ့ နောက်ဆုံးစာလုံးကို ကြည့်ပါ။ အောက်ဗျည်း ပါရင် 은၊ မပါရင် 는 ကို သုံးပါ။', 'Look at the last block of the noun. With a final consonant use 은. Without one use 는.', '명사의 마지막 글자를 보세요. 받침이 있으면 ‘은’, 없으면 ‘는’을 씁니다.'),
        problem: L('선생님( ) မှာ 은 လား 는 လား။', 'Is it 은 or 는 after 선생님?', '선생님 뒤에는 은일까요, 는일까요?'),
        solution: L('နောက်ဆုံးစာလုံး 님 မှာ အောက်ဗျည်း ㅁ ပါလို့ 선생님은 ဖြစ်ပါတယ်။', 'The last block 님 has the final consonant ㅁ, so it is 선생님은.', '마지막 글자 ‘님’에 받침 ㅁ이 있으므로 ‘선생님은’입니다.'),
        exercises: [
          { q: L('은 ဒါမှမဟုတ် 는 ထည့်ပါ။ 의사( )', 'Add 은 or 는: 의사( )', '은이나 는을 넣으세요. 의사( )'), a: '의사는' },
          { q: L('은 ဒါမှမဟုတ် 는 ထည့်ပါ။ 회사원( )', 'Add 은 or 는: 회사원( )', '은이나 는을 넣으세요. 회사원( )'), a: '회사원은' },
          { q: L('은 ဒါမှမဟုတ် 는 ထည့်ပါ။ 친구( )', 'Add 은 or 는: 친구( )', '은이나 는을 넣으세요. 친구( )'), a: '친구는' },
        ],
      },
      {
        heading: L('မေးခြင်းနဲ့ ငြင်းခြင်း', 'Asking and saying no', '묻기와 아니라고 말하기'),
        body: L('မေးရင် 입니까? နဲ့ ဆုံးပါတယ်။ မဟုတ်ဘူးလို့ ပြောရင် အောက်ဗျည်းနောက်မှာ 이 아닙니다၊ သရနောက်မှာ 가 아닙니다 ကို သုံးပါ။', 'A question ends in 입니까? To say “not”, use 이 아닙니다 after a final consonant and 가 아닙니다 after a vowel.', '물을 때는 ‘입니까?’로 끝냅니다. 아니라고 할 때는 받침 뒤에 ‘이 아닙니다’, 모음 뒤에 ‘가 아닙니다’를 씁니다.'),
        problem: L('학생입니까? လို့ မေးရင် “မဟုတ်ပါဘူး” လို့ ဖြေပါ။', 'Answer no to 학생입니까?', '“학생입니까?”에 아니라고 대답하세요.'),
        solution: L('학생 မှာ အောက်ဗျည်း ပါပါတယ်။ → 아니요, 학생이 아닙니다.', '학생 has a final consonant. → 아니요, 학생이 아닙니다.', '‘학생’에는 받침이 있습니다. → 아니요, 학생이 아닙니다.'),
        exercises: [
          { q: L('မေးခွန်း ပြောင်းပါ။ 의사입니다.', 'Make it a question: 의사입니다.', '묻는 문장으로 바꾸세요. 의사입니다.'), a: '의사입니까?' },
          { q: L('ငြင်းတဲ့ဝါကျ ပြောင်းပါ။ 저는 의사입니다.', 'Make it negative: 저는 의사입니다.', '아니라는 문장으로 바꾸세요. 저는 의사입니다.'), a: '저는 의사가 아닙니다.' },
          { q: L('ငြင်းတဲ့ဝါကျ ပြောင်းပါ။ 저는 회사원입니다.', 'Make it negative: 저는 회사원입니다.', '아니라는 문장으로 바꾸세요. 저는 회사원입니다.'), a: '저는 회사원이 아닙니다.' },
        ],
      },
    ],
  },
}

const ENGLISH = {
  slides: [
    { lines: ['I went.', 'I have gone.'], note: L('Past simple နဲ့ Present perfect ဘာကွာလဲ ဒီသင်ခန်းစာမှာ လေ့လာပါမယ်။', 'In this lesson you learn the difference between the past simple and the present perfect.', '이번 강의에서는 과거형과 현재완료의 차이를 배웁니다.') },
    { lines: ['I visited Bagan in 2023.', 'in 2023 = finished time'], note: L('ပြီးသွားတဲ့ အချိန်ကို ပြောရင် Past simple ကို သုံးပါ။', 'When you name a finished time, use the past simple.', '끝난 시점을 말하면 과거형을 씁니다.') },
    { lines: ['I have visited Bagan.', 'no time = experience'], note: L('အချိန်ကို မပြောဘဲ အတွေ့အကြုံပဲ ပြောရင် Present perfect ကို သုံးပါ။', 'When you talk about experience and give no time, use the present perfect.', '시점 없이 경험만 말하면 현재완료를 씁니다.') },
    { lines: ['yesterday · last week · ago', 'ever · never · already · yet'], note: L('အပေါ်က စကားလုံးတွေက Past simple၊ အောက်ကဟာတွေက Present perfect နဲ့ တွဲလေ့ရှိပါတယ်။', 'The words above go with the past simple. The words below often go with the present perfect.', '위의 말은 과거형과, 아래의 말은 현재완료와 자주 씁니다.') },
    { lines: ['since 2020', 'for three years'], note: L('အခုထိ ဆက်ဖြစ်နေရင် Present perfect ပါ။ since က စတဲ့အချိန်၊ for က ကြာချိန်ပါ။', 'For something that still goes on, use the present perfect. Since gives the start and for gives the length.', '지금까지 이어지면 현재완료를 씁니다. since는 시작점, for는 기간입니다.') },
    { lines: ['✗ I have seen him yesterday.', '✓ I saw him yesterday.'], note: L('yesterday က ပြီးသွားတဲ့ အချိန်မို့ Present perfect နဲ့ မတွဲရပါဘူး။', 'Yesterday is finished, so it does not go with the present perfect.', 'yesterday는 끝난 시점이라 현재완료와 함께 쓰지 않습니다.') },
    { lines: ['Finished time?', 'Yes → past simple'], note: L('ပြီးသွားတဲ့ အချိန် ပါ၊ မပါ အရင်စစ်ပါ။ ပြီးရင် ဉာဏ်စမ်းကို ဖြေပါ။', 'Always ask first: is there a finished time? Now take the quiz.', '끝난 시점이 있는지 먼저 확인하세요. 이제 퀴즈를 풀어 보세요.') },
  ],
  report: {
    core: L('ပြီးသွားတဲ့ အချိန် ပါရင် Past simple၊ အချိန်မပါဘဲ အခုနဲ့ ဆက်စပ်နေရင် Present perfect ပါ။', 'With a finished time, use the past simple. With no time and a link to now, use the present perfect.', '끝난 시점이 있으면 과거형, 시점 없이 지금과 이어지면 현재완료입니다.'),
    points: [
      { point: L('Past simple နဲ့ တွဲတဲ့ စကားလုံး', 'Words for the past simple', '과거형과 쓰는 말'), detail: L('yesterday၊ last week၊ in 2023၊ two days ago တို့ ပါရင် Past simple ကို သုံးပါ။', 'Use the past simple with yesterday, last week, in 2023 and two days ago.', 'yesterday, last week, in 2023, two days ago가 있으면 과거형을 씁니다.') },
      { point: L('အတွေ့အကြုံကို ပြောရင်', 'For experience', '경험을 말할 때'), detail: L('have သို့မဟုတ် has နောက်မှာ V3 ကို ထားပါ။ I have visited Bagan.', 'Use have or has and the third form of the verb: I have visited Bagan.', 'have나 has 뒤에 과거분사를 씁니다. I have visited Bagan.') },
      { point: L('since နဲ့ for', 'since and for', 'since와 for'), detail: L('since 2020 က စတဲ့အချိန်ကို ပြပါတယ်။ for three years က ကြာချိန်ကို ပြပါတယ်။', 'since 2020 gives the start. for three years gives the length.', 'since 2020은 시작한 때, for three years는 기간입니다.') },
    ],
    mistakes: [['I have seen him yesterday.', 'I saw him yesterday.'], ['She has lived here since three years.', 'She has lived here for three years.'], ['Did you ever eaten kimchi?', 'Have you ever eaten kimchi?']],
  },
  quiz: [
    { q: BLANK, text: 'I ___ him yesterday.', options: ['have seen', 'saw', 'has seen', 'seen'], answer: 1, why: L('yesterday က ပြီးသွားတဲ့ အချိန်မို့ saw ပါ။', 'Yesterday is a finished time, so it is saw.', 'yesterday는 끝난 시점이므로 saw입니다.') },
    { q: BLANK, text: 'She has lived here ___ 2020.', options: ['since', 'for', 'ago', 'at'], answer: 0, why: L('2020 က စတဲ့အချိန်မို့ since ပါ။', '2020 is when it started, so it is since.', '2020은 시작한 때이므로 since입니다.') },
    { q: BLANK, text: '___ you ever eaten kimchi?', options: ['Did', 'Do', 'Are', 'Have'], answer: 3, why: L('ever နဲ့ eaten ပါလို့ Have နဲ့ စပါတယ်။', 'With ever and eaten, the question starts with Have.', 'ever와 eaten이 있으므로 Have로 시작합니다.') },
    { q: L('မှန်တဲ့ဝါကျကို ရွေးပါ။', 'Choose the correct sentence.', '맞는 문장을 고르세요.'), options: ['I have finished it last night.', 'I has finished it last night.', 'I finished it last night.', 'I finish it last night.'], answer: 2, why: L('last night က ပြီးသွားတဲ့ အချိန်မို့ finished ပါ။', 'Last night is a finished time, so it is finished.', 'last night은 끝난 시점이므로 finished입니다.') },
  ],
  test: [
    { q: BLANK, text: 'We ___ to Bagan last year.', options: ['went', 'have gone', 'have been', 'gone'], answer: 0, why: L('last year က ပြီးသွားတဲ့ အချိန်ပါ။', 'Last year is a finished time.', 'last year는 끝난 시점입니다.') },
    { q: BLANK, text: 'They have worked here ___ three years.', options: ['since', 'ago', 'for', 'at'], answer: 2, why: L('three years က ကြာချိန်မို့ for ပါ။', 'Three years is a length of time, so it is for.', 'three years는 기간이므로 for입니다.') },
    { q: BLANK, text: 'I have never ___ snow.', options: ['saw', 'seen', 'see', 'seeing'], answer: 1, why: L('have နောက်မှာ V3 ဖြစ်တဲ့ seen ကို သုံးပါတယ်။', 'After have, use the third form: seen.', 'have 뒤에는 과거분사 seen을 씁니다.') },
    { q: BLANK, text: 'The class ___ ten minutes ago.', options: ['has started', 'have started', 'starting', 'started'], answer: 3, why: L('ago ပါရင် Past simple ပါ။', 'Ago goes with the past simple.', 'ago는 과거형과 씁니다.') },
    { q: BLANK, text: 'He ___ in Yangon since he was a child.', options: ['has lived', 'lives', 'live', 'is live'], answer: 0, why: L('ငယ်ငယ်ကတည်းက အခုထိ နေတာမို့ has lived ပါ။', 'It started in childhood and still goes on, so it is has lived.', '어릴 때부터 지금까지 이어지므로 has lived입니다.') },
    { q: WRONG, options: ['I have already eaten.', 'I have met her in 2022.', 'She went home at six.', 'Have you finished yet?'], answer: 1, why: L('in 2022 ပါလို့ I met her in 2022 လို့ ပြောရပါတယ်။', 'With in 2022 it must be: I met her in 2022.', 'in 2022가 있으므로 I met her in 2022가 맞습니다.') },
    { q: MEANING, text: 'I have lost my key.', options: [L('သော့ကို မနေ့က ပြန်တွေ့ပါတယ်', 'I found the key yesterday.', '어제 열쇠를 찾았다.'), L('သော့ တစ်ခါမှ မရှိဖူးပါဘူး', 'I never had a key.', '열쇠를 가진 적이 없다.'), L('သော့ပျောက်သွားပြီး အခုထိ မတွေ့သေးပါဘူး', 'The key is lost and I still do not have it.', '열쇠를 잃어버려 지금도 없다.'), L('သော့ကို မနက်ဖြန် ဝယ်ပါမယ်', 'I will buy a key tomorrow.', '내일 열쇠를 살 것이다.')], answer: 2, why: L('Present perfect က အခုထိ သက်ရောက်နေတဲ့ ရလဒ်ကို ပြပါတယ်။', 'The present perfect shows a result that matters now.', '현재완료는 지금까지 이어지는 결과를 나타냅니다.') },
    { q: BLANK, text: 'When ___ you arrive?', options: ['have', 'has', 'are', 'did'], answer: 3, why: L('When နဲ့ ပြီးသွားတဲ့ အချိန်ကို မေးရင် did ကို သုံးပါတယ်။', 'When asks for a finished time, so it takes did.', 'When은 끝난 시점을 물으므로 did를 씁니다.') },
  ],
  textbook: {
    intro: L('ဗီဒီယိုကို အရင်ကြည့်ပြီးမှ ဒီစာအုပ်ကို ဖတ်ပါ။ ဝါကျတိုင်းမှာ အချိန်ပြစကားလုံးကို အရင်ရှာပါ။', 'Watch the video first. In every sentence, look for the time word before you choose.', '영상을 먼저 보세요. 문장마다 시간을 나타내는 말을 먼저 찾으세요.'),
    units: [
      {
        heading: L('ပြီးသွားတဲ့ အချိန်', 'A finished time', '끝난 시점'),
        body: L('yesterday၊ last night၊ in 2023၊ two days ago တို့က ပြီးသွားတဲ့ အချိန်တွေပါ။ ဒီစကားလုံးတွေ ပါရင် Past simple ကို သုံးပါ။', 'Yesterday, last night, in 2023 and two days ago are finished times. With these words, use the past simple.', 'yesterday, last night, in 2023, two days ago는 끝난 시점입니다. 이런 말이 있으면 과거형을 씁니다.'),
        problem: 'I ______ (buy) this book last week.',
        solution: L('last week က ပြီးသွားတဲ့ အချိန်ပါ။ → I bought this book last week.', 'Last week is finished. → I bought this book last week.', 'last week는 끝난 시점입니다. → I bought this book last week.'),
        exercises: [
          { q: 'We ______ (eat) at six yesterday.', a: 'We ate at six yesterday.' },
          { q: 'She ______ (call) me two days ago.', a: 'She called me two days ago.' },
          { q: 'They ______ (move) to Mandalay in 2021.', a: 'They moved to Mandalay in 2021.' },
        ],
      },
      {
        heading: L('အတွေ့အကြုံ', 'Experience', '경험'),
        body: L('ဘယ်တုန်းကလဲ မပြောဘဲ လုပ်ဖူး၊ မလုပ်ဖူးပဲ ပြောရင် have သို့မဟုတ် has နဲ့ V3 ကို သုံးပါ။ ever က မေးခွန်းမှာ၊ never က မလုပ်ဖူးတဲ့အခါမှာ သုံးပါတယ်။', 'To say that you have or have not done something, with no time, use have or has and the third form. Use ever in questions and never for “not once”.', '언제인지 말하지 않고 해 본 적이 있는지만 말할 때 have나 has와 과거분사를 씁니다. ever는 질문에, never는 한 번도 없을 때 씁니다.'),
        problem: '______ you ever ______ (be) to Korea?',
        solution: L('ever ပါလို့ Present perfect ပါ။ → Have you ever been to Korea?', 'Ever goes with the present perfect. → Have you ever been to Korea?', 'ever가 있으므로 현재완료입니다. → Have you ever been to Korea?'),
        exercises: [
          { q: 'I ______ never ______ (ride) a horse.', a: 'I have never ridden a horse.' },
          { q: 'She ______ (visit) Japan twice.', a: 'She has visited Japan twice.' },
          { q: '______ he ever ______ (write) a report?', a: 'Has he ever written a report?' },
        ],
      },
      {
        heading: L('since နဲ့ for', 'since and for', 'since와 for'),
        body: L('အတိတ်မှာ စပြီး အခုထိ ဆက်ဖြစ်နေတာကို Present perfect နဲ့ ပြောပါတယ်။ since နောက်မှာ စတဲ့အချိန်၊ for နောက်မှာ ကြာချိန်ကို ထားပါ။', 'Use the present perfect for something that started in the past and still goes on. Put the start after since and the length after for.', '과거에 시작해 지금도 이어지는 일은 현재완료로 말합니다. since 뒤에는 시작한 때, for 뒤에는 기간을 씁니다.'),
        problem: 'I have studied English ______ five years.',
        solution: L('five years က ကြာချိန်ပါ။ → I have studied English for five years.', 'Five years is a length. → I have studied English for five years.', 'five years는 기간입니다. → I have studied English for five years.'),
        exercises: [
          { q: 'He has worked here ______ Monday.', a: 'He has worked here since Monday.' },
          { q: 'We have known each other ______ ten years.', a: 'We have known each other for ten years.' },
          { q: 'It has rained ______ this morning.', a: 'It has rained since this morning.' },
        ],
      },
    ],
  },
}

const JAPANESE = {
  slides: [
    { lines: ['これ・それ・あれ'], note: L('ဒီသင်ခန်းစာမှာ ပစ္စည်းကို ညွှန်ပြပြီး ဂျပန်လို မေးတတ်အောင် လေ့လာပါမယ်။', 'In this lesson you learn to point at things and ask about them in Japanese.', '이번 강의에서는 물건을 가리키며 일본어로 묻는 법을 배웁니다.') },
    { lines: ['これ', 'kore'], note: L('ပြောတဲ့သူနဲ့ နီးရင် これ ပါ။', 'Something near the speaker is これ.', '말하는 사람에게 가까우면 これ입니다.') },
    { lines: ['それ', 'sore'], note: L('နားထောင်တဲ့သူနဲ့ နီးရင် それ ပါ။', 'Something near the listener is それ.', '듣는 사람에게 가까우면 それ입니다.') },
    { lines: ['あれ', 'are'], note: L('နှစ်ယောက်လုံးနဲ့ ဝေးရင် あれ ပါ။', 'Something far from both of you is あれ.', '두 사람 모두에게서 멀면 あれ입니다.') },
    { lines: ['これは 本です。', 'kore wa hon desu'], note: L('“ဒါက စာအုပ်ပါ” လို့ ပြောတာပါ။ は ကို ဒီနေရာမှာ wa လို့ အသံထွက်ပါတယ်။', '“This is a book.” Here は is read wa.', '"이것은 책입니다"라는 뜻입니다. 여기서 は는 wa로 읽습니다.') },
    { lines: ['これは 何ですか。', 'それは 辞書です。'], note: L('အဆုံးမှာ か ထည့်ရင် မေးခွန်း ဖြစ်ပါတယ်။ 何 က ဘာလဲ၊ 辞書 က အဘိဓာန်ပါ။', 'Add か at the end to ask. 何 is what and 辞書 is a dictionary.', '끝에 か를 붙이면 묻는 말이 됩니다. 何은 무엇, 辞書는 사전입니다.') },
    { lines: ['これは 本では ありません。', 'kore wa hon dewa arimasen'], note: L('မဟုတ်ဘူးလို့ ပြောရင် では ありません ကို သုံးပါ။ ပြီးရင် ဉာဏ်စမ်းကို ဖြေပါ။', 'To say “not”, use では ありません. Now take the quiz.', '아니라고 할 때는 では ありません을 씁니다. 이제 퀴즈를 풀어 보세요.') },
  ],
  report: {
    core: L('ပြောတဲ့သူနဲ့ နီးရင် これ၊ နားထောင်တဲ့သူနဲ့ နီးရင် それ၊ နှစ်ယောက်လုံးနဲ့ ဝေးရင် あれ ပါ။', 'これ is near the speaker, それ is near the listener, and あれ is far from both.', '말하는 사람 가까이는 これ, 듣는 사람 가까이는 それ, 둘 다 멀면 あれ입니다.'),
    points: [
      { point: 'A は B です', detail: L('“A က B ပါ” လို့ ပြောတာပါ။ は ကို wa လို့ အသံထွက်ပါတယ်။ これは 本です。', 'It means “A is B”. は is read wa: これは 本です。', '"A는 B입니다"라는 뜻입니다. は는 wa로 읽습니다. これは 本です。') },
      { point: L('မေးခွန်းက か', 'か makes a question', 'か를 붙이면 질문'), detail: L('です နောက်မှာ か ထည့်ပါ။ これは 何ですか။ လို့ မေးပါတယ်။', 'Add か after です: これは 何ですか。', 'です 뒤에 か를 붙입니다. これは 何ですか。') },
      { point: L('မဟုတ်ဘူးဆိုရင် では ありません', '“Not” is では ありません', '아니라고 할 때는 では ありません'), detail: L('です နေရာမှာ では ありません ကို ထားပါ။ これは 本では ありません。', 'Put では ありません in place of です: これは 本では ありません。', 'です 자리에 では ありません을 씁니다. これは 本では ありません。') },
    ],
    mistakes: [['これ 本は です。', 'これは 本です。'], ['何は これですか。', 'これは 何ですか。'], ['これは 本ですでは ありません。', 'これは 本では ありません。']],
  },
  quiz: [
    { q: L('ကိုယ့်လက်ထဲက ပစ္စည်းကို ဘယ်လို ခေါ်မလဲ။', 'You hold it in your own hand. Which word?', '내 손에 든 물건을 가리키는 말은?'), options: ['それ', 'これ', 'あれ', '何'], answer: 1, why: L('ပြောတဲ့သူနဲ့ နီးလို့ これ ပါ။', 'It is near the speaker, so it is これ.', '말하는 사람에게 가까우므로 これ입니다.') },
    { q: L('နားထောင်တဲ့သူ ကိုင်ထားတဲ့ ပစ္စည်းကို ဘယ်လို ခေါ်မလဲ။', 'The listener is holding it. Which word?', '듣는 사람이 든 물건을 가리키는 말은?'), options: ['あれ', 'これ', '何', 'それ'], answer: 3, why: L('နားထောင်တဲ့သူနဲ့ နီးလို့ それ ပါ။', 'It is near the listener, so it is それ.', '듣는 사람에게 가까우므로 それ입니다.') },
    { q: BLANK, text: 'これ___ 本です。', options: ['は', 'を', 'に', 'か'], answer: 0, why: L('အကြောင်းအရာကို は နဲ့ ပြပါတယ်။', 'は marks what you are talking about.', '무엇에 대해 말하는지는 は로 나타냅니다.') },
    { q: MEANING, text: 'あれは 何ですか。', options: [L('ဒါက စာအုပ်လား', 'Is this a book?', '이것은 책입니까?'), L('ဒါက ဘာလဲ', 'What is this here?', '이것은 무엇입니까?'), L('ဟိုဟာက ဘာလဲ', 'What is that over there?', '저것은 무엇입니까?'), L('ဟိုဟာက အဘိဓာန်ပါ', 'That over there is a dictionary.', '저것은 사전입니다.')], answer: 2, why: L('あれ က အဝေးကဟာ၊ 何ですか က ဘာလဲလို့ မေးတာပါ။', 'あれ is something far away, and 何ですか asks what it is.', 'あれ는 멀리 있는 것, 何ですか는 무엇인지 묻는 말입니다.') },
  ],
  test: [
    { q: L('နှစ်ယောက်လုံးနဲ့ ဝေးတဲ့ ပစ္စည်းကို ဘယ်လို ခေါ်မလဲ။', 'It is far from both people. Which word?', '두 사람 모두에게서 먼 물건을 가리키는 말은?'), options: ['これ', 'それ', 'あれ', '何'], answer: 2, why: L('နှစ်ယောက်လုံးနဲ့ ဝေးရင် あれ ပါ။', 'Far from both is あれ.', '둘 다에게서 멀면 あれ입니다.') },
    { q: L('မေးခွန်းဖြစ်အောင် ဘာထည့်ရမလဲ။', 'What makes it a question?', '묻는 문장이 되려면 무엇을 넣어야 할까요?'), text: 'それは 辞書です___。', options: ['か', 'は', 'を', 'に'], answer: 0, why: L('ဝါကျအဆုံးမှာ か ထည့်ရင် မေးခွန်း ဖြစ်ပါတယ်။', 'か at the end makes a question.', '문장 끝에 か를 붙이면 질문이 됩니다.') },
    { q: MEANING, text: 'これは 水です。', options: [L('ဒါက ရေလား', 'Is this water?', '이것은 물입니까?'), L('ဒါက ရေပါ', 'This is water.', '이것은 물입니다.'), L('ဒါက ရေ မဟုတ်ပါဘူး', 'This is not water.', '이것은 물이 아닙니다.'), L('ဟိုဟာက ရေပါ', 'That over there is water.', '저것은 물입니다.')], answer: 1, why: L('これ က အနီးကဟာ၊ 水 က ရေပါ။', 'これ is something near, and 水 is water.', 'これ는 가까운 것, 水는 물입니다.') },
    { q: L('A က ပစ္စည်းကို ကိုင်ထားပါတယ်။ B ရဲ့ အဖြေကို ဖြည့်ပါ။', 'A is holding the thing. Complete B’s answer.', 'A가 물건을 들고 있습니다. B의 대답을 완성하세요.'), text: 'A: これは 何ですか。  B: ___は 辞書です。', options: ['これ', 'あれ', '何', 'それ'], answer: 3, why: L('B ဘက်က ကြည့်ရင် နားထောင်တဲ့သူ A နဲ့ နီးလို့ それ ပါ။', 'For B, the thing is near the listener A, so it is それ.', 'B에게는 듣는 사람 A 가까이에 있으므로 それ입니다.') },
    { q: WRONG, options: ['これは 本です。', 'それは 本ですか。', 'これ 本は です。', 'あれは 水です。'], answer: 2, why: L('は က これ ရဲ့ နောက်မှာ ချက်ချင်း လာရပါတယ်။', 'は must come straight after これ.', 'は는 これ 바로 뒤에 와야 합니다.') },
    { q: L('“ဒါက ဘာလဲ” ကို ရွေးပါ။', 'Choose “What is this?”', '"이것은 무엇입니까?"를 고르세요.'), options: ['これは 何ですか。', 'これは 本です。', '何は これですか。', 'あれは 何ですか。'], answer: 0, why: L('これは နဲ့ စပြီး 何ですか နဲ့ ဆုံးပါတယ်။', 'It starts with これは and ends with 何ですか.', 'これは로 시작해 何ですか로 끝납니다.') },
    { q: L('これは ထဲက は ကို ဘယ်လို အသံထွက်လဲ။', 'How is は read in これは?', 'これは의 は는 어떻게 읽을까요?'), options: ['ha', 'ho', 'wa', 'ba'], answer: 2, why: L('အကြောင်းအရာကို ပြတဲ့ は ကို wa လို့ အသံထွက်ပါတယ်။', 'は that marks the topic is read wa.', '주제를 나타내는 は는 wa로 읽습니다.') },
    { q: L('“စာအုပ် မဟုတ်ပါဘူး” ဖြစ်အောင် ဖြည့်ပါ။', 'Complete “This is not a book.”', '"이것은 책이 아닙니다"를 완성하세요.'), text: 'これは 本では ______。', options: ['です', 'ありません', 'ですか', '何'], answer: 1, why: L('မဟုတ်ဘူးလို့ ပြောရင် では ありません ပါ။', '“Not” is では ありません.', '아니라고 할 때는 では ありません입니다.') },
  ],
  textbook: {
    intro: L('ဗီဒီယိုကို အရင်ကြည့်ပြီးမှ ဒီစာအုပ်ကို ဖတ်ပါ။ အိမ်ထဲက ပစ္စည်းတွေကို ညွှန်ပြပြီး အသံထွက် လေ့ကျင့်ပါ။', 'Watch the video first. Then point at things in your home and practise aloud.', '영상을 먼저 보고, 집에 있는 물건을 가리키며 소리 내어 연습하세요.'),
    units: [
      {
        heading: L('စကားလုံး သုံးလုံး', 'Three words', '세 가지 말'),
        body: L('これ kore က ပြောတဲ့သူနဲ့ နီးတဲ့ဟာ၊ それ sore က နားထောင်တဲ့သူနဲ့ နီးတဲ့ဟာ၊ あれ are က နှစ်ယောက်လုံးနဲ့ ဝေးတဲ့ဟာပါ။', 'これ kore is near the speaker, それ sore is near the listener, and あれ are is far from both.', 'これ(kore)는 말하는 사람 가까이, それ(sore)는 듣는 사람 가까이, あれ(are)는 둘 다에게서 먼 것입니다.'),
        problem: L('သူငယ်ချင်းရဲ့ လက်ထဲက ဖုန်းကို ဘယ်လို ခေါ်မလဲ။', 'Your friend, who is listening, holds a phone. Which word do you use for it?', '듣고 있는 친구가 든 전화기를 가리키는 말은?'),
        solution: L('နားထောင်တဲ့သူနဲ့ နီးလို့ それ ပါ။', 'It is near the listener, so it is それ.', '듣는 사람에게 가까우므로 それ입니다.'),
        exercises: [
          { q: L('ကိုယ့်ရှေ့က စားပွဲပေါ်မှာ ရှိတဲ့ စာအုပ်', 'A book on the desk right in front of you', '바로 내 앞 책상 위의 책'), a: 'これ' },
          { q: L('လမ်းတစ်ဖက်က အဆောက်အဦး', 'A building across the street from you both', '두 사람 모두에게서 먼 길 건너 건물'), a: 'あれ' },
          { q: L('နားထောင်တဲ့သူရဲ့ အိတ်', 'The bag beside the listener', '듣는 사람 옆의 가방'), a: 'それ' },
        ],
      },
      {
        heading: 'A は B です',
        body: L('“A က B ပါ” လို့ ပြောတဲ့ ပုံစံပါ။ は ကို wa လို့ အသံထွက်ပါတယ်။\n\n本 hon စာအုပ်၊ 水 mizu ရေ၊ 辞書 jisho အဘိဓာန်', 'This pattern says “A is B”. は is read wa.\n\n本 hon book, 水 mizu water, 辞書 jisho dictionary', '"A는 B입니다"라고 말하는 문형입니다. は는 wa로 읽습니다.\n\n本(hon) 책, 水(mizu) 물, 辞書(jisho) 사전'),
        problem: L('“ဒါက ရေပါ” ကို ဂျပန်လို ရေးပါ။', 'Write “This is water” in Japanese.', '"이것은 물입니다"를 일본어로 쓰세요.'),
        solution: 'これ + は + 水 + です → これは 水です。',
        exercises: [
          { q: L('“ဒါက စာအုပ်ပါ” ကို ဂျပန်လို ရေးပါ။', 'Write “This is a book” in Japanese.', '"이것은 책입니다"를 일본어로 쓰세요.'), a: 'これは 本です。' },
          { q: L('“ဟိုဟာက အဘိဓာန်ပါ” ကို ဂျပန်လို ရေးပါ။', 'Write “That over there is a dictionary” in Japanese.', '"저것은 사전입니다"를 일본어로 쓰세요.'), a: 'あれは 辞書です。' },
          { q: L('စကားလုံးတွေကို အစဉ်လိုက် စီပါ။ です / は / それ / 水', 'Put in order: です / は / それ / 水', '순서대로 늘어놓으세요. です / は / それ / 水'), a: 'それは 水です。' },
        ],
      },
      {
        heading: L('မေးခြင်းနဲ့ ငြင်းခြင်း', 'Asking and saying no', '묻기와 아니라고 말하기'),
        body: L('ဝါကျအဆုံးမှာ か ထည့်ရင် မေးခွန်း ဖြစ်ပါတယ်။ 何 ကို ですか ရှေ့မှာ nan လို့ အသံထွက်ပါတယ်။ မဟုတ်ဘူးလို့ ပြောရင် では ありません ကို သုံးပါ။', 'Add か at the end to ask. Before ですか, 何 is read nan. To say “not”, use では ありません.', '문장 끝에 か를 붙이면 질문이 됩니다. ですか 앞에서 何은 nan으로 읽습니다. 아니라고 할 때는 では ありません을 씁니다.'),
        problem: L('これは 水ですか။ လို့ မေးရင် “မဟုတ်ပါဘူး” လို့ ဖြေပါ။', 'Answer no to これは 水ですか。', 'これは 水ですか。에 아니라고 대답하세요.'),
        solution: 'いいえ、それは 水では ありません。',
        exercises: [
          { q: L('မေးခွန်း ပြောင်းပါ။ これは 辞書です。', 'Make it a question: これは 辞書です。', '묻는 문장으로 바꾸세요. これは 辞書です。'), a: 'これは 辞書ですか。' },
          { q: L('ငြင်းတဲ့ဝါကျ ပြောင်းပါ။ これは 辞書です。', 'Make it negative: これは 辞書です。', '아니라는 문장으로 바꾸세요. これは 辞書です。'), a: 'これは 辞書では ありません。' },
          { q: L('“ဟိုဟာက ဘာလဲ” ကို ဂျပန်လို ရေးပါ။', 'Write “What is that over there?” in Japanese.', '"저것은 무엇입니까?"를 일본어로 쓰세요.'), a: 'あれは 何ですか。' },
        ],
      },
    ],
  },
}

export const LECTURE_CONTENT = {
  'korean-intro': KOREAN,
  'english-tenses': ENGLISH,
  'japanese-this-that': JAPANESE,
}
