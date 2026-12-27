/**
 * Quiz & Examination Demo Data & LocalStorage Helpers
 * ---------------------------------------------------------------------------
 * Connects directly to existing courses in `dashboardData.js` so course titles,
 * codes, and categories remain consistent across MiriStudy.
 *
 * All quizzes, questions, and seed attempts are DEMO data prepared for future
 * Supabase integration (no real backend or authentication connected yet).
 */

import { L } from '../lib/lang.js'
import { ENROLLED_COURSES } from './dashboardData.js'

export const QUIZ_STORAGE_KEYS = {
  ATTEMPTS: 'eduplatform_demo_quiz_attempts_v1',
  DRAFTS: 'eduplatform_demo_quiz_drafts_v1',
}

function getCourseInfo(courseId) {
  const course = ENROLLED_COURSES.find((item) => item.id === courseId)
  return {
    courseId,
    courseCode: course.code,
    courseTitle: course.title,
    category: course.category,
  }
}

const TRUE_FALSE = [L('မှန်', 'True', '참'), L('မှား', 'False', '거짓')]

/** An answer is saved and compared as its English word, so it stays right in every language. */
export const optionValue = (option) => option.en ?? option
export const findOption = (question, value) =>
  question.options.find((option) => optionValue(option) === value) ?? value

/** Days from today at this time, so the demo dates never look old. */
function demoDate(days, hour, minute = 0) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  date.setHours(hour, minute, 0, 0)
  return date.toISOString()
}

export const DEMO_QUIZZES = [
  {
    id: 'quiz-kor-101-hangul',
    ...getCourseInfo('enrolled-kor-101'),
    title: L('ဟန်ဂူးလ် အသံထွက်နှင့် အခြေခံဝိဘတ် ဉာဏ်စမ်း', 'Hangul Pronunciation & Core Particles Quiz', '한글 발음과 기본 조사 퀴즈'),
    difficulty: 'Beginner',
    durationMinutes: 5,
    passingPercentage: 70,
    allowRetake: true,
    instructions: [
      L('အဖြေမရွေးခင် မေးခွန်းတစ်ခုချင်းစီကို သေချာဖတ်ပါ။', 'Read each multiple-choice and true/false question carefully before selecting an answer.', '답을 고르기 전에 문제를 끝까지 꼼꼼히 읽으세요.'),
      L('ဖြေနေတုန်း ရွေးထားတဲ့အဖြေတွေကို ဒီဘရောက်ဇာထဲမှာ သိမ်းထားပေးပါတယ်။', 'Your selected answers are saved locally while you take the quiz.', '푸는 동안 고른 답은 이 브라우저에 저장됩니다.'),
      L('မေးခွန်းနံပါတ်ကို နှိပ်ပြီး ကြိုက်တဲ့မေးခွန်းကို အချိန်မရွေး သွားနိုင်ပါတယ်။', 'You can jump between questions at any time using the Question Navigation panel.', '문제 번호를 눌러 언제든 원하는 문제로 옮겨 갈 수 있습니다.'),
      L('အချိန်ကုန်သွားရင် အဖြေတွေကို အလိုအလျောက် တင်ပေးပါမယ်။', 'The quiz will automatically submit when the countdown timer reaches 00:00.', '남은 시간이 00:00이 되면 자동으로 제출됩니다.'),
    ],
    questions: [
      {
        id: 'q-kor-1',
        type: 'mcq',
        marks: 2,
        prompt:
          L('ဝါကျရဲ့ အကြောင်းအရာ (topic) ကို ပြဖို့ ဘယ်ဝိဘတ်အတွဲကို သုံးသလဲ။ (နှိုင်းယှဉ်ပြောတဲ့အခါလည်း သုံးပါတယ်။)', 'Which pair of Korean particles is used to mark the topic of a sentence (often showing contrast)?', '문장의 주제를 나타내는 조사는 무엇일까요? (대조할 때도 자주 씁니다.)'),
        options: ['은 / 는', '이 / 가', '을 / 를', '에서 / 에'],
        correctAnswer: '은 / 는',
        explanation:
          L('ဗျည်းနဲ့ဆုံးရင် 은၊ သရနဲ့ဆုံးရင် 는 ကို သုံးပါတယ်။ ဝါကျရဲ့ အကြောင်းအရာကို စပြောတဲ့အခါ ဒါမှမဟုတ် နှိုင်းယှဉ်တဲ့အခါ သုံးလေ့ရှိပါတယ်။', '은 (after a consonant) and 는 (after a vowel) mark the topic of a sentence and are frequently used to introduce a topic or draw a contrast.', '받침이 있으면 은, 없으면 는을 씁니다. 주제를 꺼내거나 대조할 때 자주 씁니다.'),
      },
      {
        id: 'q-kor-2',
        type: 'tf',
        marks: 2,
        prompt:
          L('မှန်သလား၊ မှားသလား - ဟန်ဂူးလ် စာလုံးတိုင်းကို ဗျည်းနဲ့ စရေးရတယ်။ (သရသံနဲ့ စရင် အသံမထွက်တဲ့ ㅇ ကို ထည့်ရတယ်။)', 'True or False: In Hangul, every syllable block must begin with a consonant (using ㅇ as a silent placeholder when starting with a vowel sound).', '참 또는 거짓: 한글 글자는 모두 자음으로 시작해야 한다. (모음 소리로 시작할 때는 소리 없는 ㅇ을 쓴다.)'),
        options: TRUE_FALSE,
        correctAnswer: 'True',
        explanation:
          L('ဟန်ဂူးလ် စာလုံးမှာ ရှေ့ဆုံးဗျည်းနေရာ အမြဲရှိပါတယ်။ 아 လို သရသံနဲ့ စတဲ့စာလုံးဆိုရင် အသံမထွက်တဲ့ ㅇ ကို အဲဒီနေရာမှာ ထည့်ရေးပါတယ်။', 'Hangul syllable blocks always require an initial consonant position. When a syllable begins with a vowel sound (such as 아), the silent consonant ㅇ fills the initial slot.', '한글 글자에는 항상 첫소리 자리가 있습니다. 아처럼 모음 소리로 시작하면 소리 없는 ㅇ이 그 자리를 채웁니다.'),
      },
      {
        id: 'q-kor-3',
        type: 'mcq',
        marks: 2,
        prompt:
          L('가다 (သွားသည်) ကို ယဉ်ကျေးတဲ့ ပစ္စုပ္ပန်ပုံစံ (-아/어요) ပြောင်းရင် ဘယ်လိုဖြစ်မလဲ။', 'What is the polite present-tense (-아/어요) form of the verb 가다 (to go)?', '동사 가다의 높임 현재형(-아/어요)은 무엇일까요?'),
        options: ['가요', '가어요', '가아요', '갔어요'],
        correctAnswer: '가요',
        explanation:
          L('가 က သရ ㅏ နဲ့ ဆုံးတဲ့အတွက် -아요 နဲ့ တွဲပြီး အသံပေါင်းသွားတော့ 가요 ဖြစ်လာပါတယ်။', 'The stem 가 ends in the vowel ㅏ, so it combines with -아요 and contracts naturally to 가요.', '어간 가가 모음 ㅏ로 끝나므로 -아요와 만나 가요로 줄어듭니다.'),
      },
      {
        id: 'q-kor-4',
        type: 'mcq',
        marks: 2,
        prompt:
          L('ကိုရီးယားစာလုံးရဲ့ အောက်ဆုံးမှာ ရေးတဲ့ ဗျည်းကို ဘယ်လိုခေါ်သလဲ။', 'In Korean pronunciation, what is the term for a final consonant placed at the bottom of a syllable block?', '글자 아래쪽에 쓰는 끝소리 자음을 무엇이라고 할까요?'),
        options: ['받침 (Batchim)', '모음 (Moeum)', '조사 (Josa)', '어간 (Eogan)'],
        correctAnswer: '받침 (Batchim)',
        explanation:
          L('받침 (Batchim) ဆိုတာ ဟန်ဂူးလ်စာလုံးရဲ့ အောက်ဆုံးက ဗျည်းကို ခေါ်တာပါ။ ဥပမာ 박 မှာ ㄱ၊ 한 မှာ ㄴ ဖြစ်ပါတယ်။', '받침 (Batchim) refers to the final consonant(s) at the bottom of a Hangul syllable block, such as ㄱ in 박 or ㄴ in 한.', '받침은 글자 아래쪽에 오는 끝소리 자음입니다. 박의 ㄱ, 한의 ㄴ이 받침입니다.'),
      },
      {
        id: 'q-kor-5',
        type: 'tf',
        marks: 2,
        prompt:
          L('မှန်သလား၊ မှားသလား - ကံပြဝိဘတ် 을 ကို သရနဲ့ဆုံးတဲ့ နာမ်တွေနောက်မှာ သုံးတယ်။', 'True or False: The object particle 을 is used after nouns that end in a vowel.', '참 또는 거짓: 목적격 조사 을은 모음으로 끝나는 명사 뒤에 쓴다.'),
        options: TRUE_FALSE,
        correctAnswer: 'False',
        explanation:
          L('ဗျည်းနဲ့ဆုံးတဲ့ နာမ်နောက်မှာ 을 (ဥပမာ 책을)၊ သရနဲ့ဆုံးတဲ့ နာမ်နောက်မှာ 를 (ဥပမာ 커피를) ကို သုံးပါတယ်။', '을 is used after nouns ending in a consonant (e.g., 책을), while 를 is used after nouns ending in a vowel (e.g., 커피를).', '받침이 있는 명사 뒤에는 을(책을), 받침이 없는 명사 뒤에는 를(커피를)을 씁니다.'),
      },
    ],
  },
  {
    id: 'quiz-ielts-201-reading',
    ...getCourseInfo('enrolled-ielts-201'),
    title: L('IELTS Academic Reading နှင့် Writing ဖြေနည်း ဉာဏ်စမ်း', 'IELTS Academic Reading & Writing Strategy Check', 'IELTS Academic 읽기·쓰기 전략 점검'),
    difficulty: 'Intermediate',
    durationMinutes: 6,
    passingPercentage: 70,
    allowRetake: true,
    instructions: [
      L('IELTS Academic Reading နဲ့ Writing Task 1၊ 2 ဖြေနည်းတွေကို ဘယ်လောက်နားလည်သလဲ စစ်ကြည့်တဲ့ ဉာဏ်စမ်းပါ။', 'This assessment checks your understanding of IELTS Academic Reading and Writing Task 1 & 2 strategies.', 'IELTS Academic 읽기와 Writing Task 1·2 전략을 얼마나 이해했는지 확인합니다.'),
      L('မေးခွန်းတိုင်း အမှတ်တူပါတယ်။ အောင်ဖို့ အနည်းဆုံး ၇၀% ရအောင် ကြိုးစားပါ။', 'Each question carries equal marks; aim for at least 70% to pass.', '모든 문제의 배점은 같습니다. 합격하려면 70% 이상 맞혀야 합니다.'),
      L('မတင်ခင် မဖြေရသေးတဲ့ မေးခွန်း ကျန်မကျန် ပြန်ကြည့်ပါ။', 'Review any unanswered questions in the navigation panel before submitting.', '제출하기 전에 아직 답하지 않은 문제가 있는지 확인하세요.'),
      L('အချိန်ကုန်ရင် အဖြေတွေကို အလိုအလျောက် တင်ပေးပါမယ်။', 'Your answers will be auto-submitted if time expires.', '시간이 끝나면 답이 자동으로 제출됩니다.'),
    ],
    questions: [
      {
        id: 'q-ielts-1',
        type: 'mcq',
        marks: 2,
        prompt:
          L('IELTS Reading ရဲ့ “True / False / Not Given” မေးခွန်းမှာ “False” ကို ဘယ်အချိန် ရွေးရမလဲ။', 'In IELTS Reading "True / False / Not Given" questions, when should you choose "False"?', 'IELTS 읽기의 “True / False / Not Given” 문제에서 “False”는 언제 골라야 할까요?'),
        options: [
          L('စာပိုဒ်ထဲကအချက်နဲ့ မေးခွန်းကအချက် ဆန့်ကျင်နေတဲ့အခါ', 'When the passage directly contradicts the statement', '지문의 내용이 문장과 정면으로 어긋날 때'),
          L('အဲဒီအကြောင်းကို စာပိုဒ်ထဲမှာ လုံးဝ မပြောထားတဲ့အခါ', 'When the passage does not mention the topic at all', '지문에서 그 내용을 전혀 다루지 않을 때'),
          L('စာပိုဒ်ထဲမှာ မပါတဲ့ အဓိပ္ပာယ်တူစကားလုံးကို မေးခွန်းမှာ သုံးထားတဲ့အခါ', 'When the statement uses synonyms not found in the passage', '지문에 없는 비슷한말이 문장에 쓰였을 때'),
          L('စာရေးသူရဲ့ လေသံကို မသေချာတဲ့အခါ', 'When you are unsure about the author’s tone', '글쓴이의 어조가 확실하지 않을 때'),
        ],
        correctAnswer: 'When the passage directly contradicts the statement',
        explanation:
          L('စာထဲမှာ ဆန့်ကျင်ဘက်ကို အတိအလင်း ပြောထားမှသာ “False” ကို ရွေးပါ။ အချက်အလက် မပါရင်တော့ “Not Given” ကို ရွေးပါ။', 'Choose "False" only when the text explicitly states the opposite of the claim. If the information is missing, choose "Not Given".', '글에서 반대되는 내용을 분명히 말할 때만 “False”를 고릅니다. 정보가 없으면 “Not Given”입니다.'),
      },
      {
        id: 'q-ielts-2',
        type: 'tf',
        marks: 2,
        prompt:
          L('မှန်သလား၊ မှားသလား - IELTS Academic Writing Task 1 မှာ Band 7.0 နဲ့အထက် ရဖို့ အဓိကအပြောင်းအလဲတွေကို အနှစ်ချုပ်ပြတဲ့ overview စာပိုဒ် ပါကိုပါရမယ်။', 'True or False: In IELTS Academic Writing Task 1, including a clear overview paragraph summarizing the main trends is essential for Band 7.0+.', '참 또는 거짓: IELTS Academic Writing Task 1에서 Band 7.0 이상을 받으려면 주요 흐름을 요약한 개요 문단이 꼭 필요하다.'),
        options: TRUE_FALSE,
        correctAnswer: 'True',
        explanation:
          L('IELTS ရဲ့ Task Achievement အမှတ်ပေးစည်းမျဉ်းအရ Band 7 နဲ့အထက် ရဖို့ အဓိကအပြောင်းအလဲ၊ ကွာခြားချက် ဒါမှမဟုတ် အဆင့်တွေကို ရှင်းလင်းတဲ့ overview နဲ့ တင်ပြရပါတယ်။', 'According to the IELTS Task Achievement rubric, presenting a clear overview of the main trends, differences, or stages is required for Band 7 and above.', 'IELTS의 Task Achievement 채점 기준에 따르면 Band 7 이상은 주요 흐름, 차이, 단계를 분명한 개요로 보여 주어야 합니다.'),
      },
      {
        id: 'q-ielts-3',
        type: 'mcq',
        marks: 2,
        prompt:
          L('IELTS Academic Writing Task 2 မှာ အနည်းဆုံး စကားလုံး ဘယ်နှလုံး ရေးသင့်သလဲ။', 'What is the recommended minimum word count for IELTS Academic Writing Task 2?', 'IELTS Academic Writing Task 2의 최소 권장 단어 수는 얼마일까요?'),
        options: [L('စကားလုံး ၁၅၀', '150 words', '150단어'), L('စကားလုံး ၂၀၀', '200 words', '200단어'), L('စကားလုံး ၂၅၀', '250 words', '250단어'), L('စကားလုံး ၃၅၀', '350 words', '350단어')],
        correctAnswer: '250 words',
        explanation:
          L('Task 1 ကို အနည်းဆုံး စကားလုံး ၁၅၀၊ Task 2 ကို အနည်းဆုံး ၂၅၀ ရေးရပါတယ်။', 'Task 1 requires at least 150 words, while Task 2 requires at least 250 words.', 'Task 1은 최소 150단어, Task 2는 최소 250단어를 써야 합니다.'),
      },
      {
        id: 'q-ielts-4',
        type: 'mcq',
        marks: 2,
        prompt:
          L('စာပိုဒ်အရှည်ကြီးထဲက ရက်စွဲ၊ နာမည် ဒါမှမဟုတ် ရာခိုင်နှုန်းကို မြန်မြန်ရှာဖို့ ဘယ်ဖတ်နည်းက အကောင်းဆုံးလဲ။', 'Which reading technique is best for quickly locating a specific date, name, or percentage in a long academic passage?', '긴 지문에서 특정 날짜, 이름, 퍼센트를 빨리 찾기에 가장 좋은 읽기 방법은 무엇일까요?'),
        options: [
          L('လိုတဲ့အချက်ကို မျက်စိနဲ့ ရှာဖတ်တာ (Scanning)', 'Scanning', '필요한 정보만 찾아 읽기 (Scanning)'),
          L('တစ်လုံးချင်း ဘာသာပြန်တာ', 'Word-by-word translation', '한 단어씩 번역하기'),
          L('ပထမစာပိုဒ်ကို အလွတ်ကျက်တာ', 'Memorizing the first paragraph', '첫 문단 외우기'),
          L('မေးခွန်းတွေကို အရင် ကျော်ထားတာ', 'Skipping the questions first', '문제를 먼저 건너뛰기'),
        ],
        correctAnswer: 'Scanning',
        explanation:
          L('Scanning ဆိုတာ စာကို မျက်စိနဲ့ မြန်မြန်ကြည့်ပြီး လိုချင်တဲ့ စကားလုံး၊ ဂဏန်း ဒါမှမဟုတ် နာမည်ကို ရှာတဲ့နည်းပါ။', 'Scanning involves moving your eyes rapidly over the text to spot specific keywords, numbers, or proper nouns.', 'Scanning은 글을 빠르게 훑으며 특정 핵심어, 숫자, 고유명사를 찾아내는 방법입니다.'),
      },
      {
        id: 'q-ielts-5',
        type: 'tf',
        marks: 2,
        prompt:
          L('မှန်သလား၊ မှားသလား - IELTS Writing Task 1 (ဇယား၊ ဂရပ်ဖ်) မှာ ဒေတာ ဘာကြောင့် ပြောင်းသွားတယ်ဆိုတာ ကိုယ့်အမြင်ကို ထည့်ရေးသင့်တယ်။', 'True or False: In IELTS Writing Task 1 (charts/graphs), you should include personal opinions about why the data changed.', '참 또는 거짓: IELTS Writing Task 1(표/그래프)에서는 자료가 왜 변했는지 내 의견을 써야 한다.'),
        options: TRUE_FALSE,
        correctAnswer: 'False',
        explanation:
          L('Task 1 က ပေးထားတဲ့ ဒေတာကို ဘက်မလိုက်ဘဲ တင်ပြရတာပါ။ ကိုယ့်အမြင်နဲ့ ကိုယ်တွေးထားတဲ့ အကြောင်းရင်းတွေ မထည့်ဘဲ ဒေတာကိုပဲ ဖော်ပြပြီး နှိုင်းယှဉ်ပါ။', 'Task 1 is an objective report of the visual data provided. You should describe and compare the data without inventing outside reasons or personal opinions.', 'Task 1은 주어진 자료를 객관적으로 설명하는 글입니다. 다른 이유나 개인 의견을 지어내지 말고 자료를 설명하고 비교하세요.'),
      },
    ],
  },
  {
    id: 'quiz-ged-101-algebra',
    ...getCourseInfo('enrolled-ged-101'),
    title: L('GED သင်္ချာ - မျဉ်းဖြောင့်ညီမျှခြင်းနှင့် slope', 'GED Mathematical Reasoning — Linear Equations & Slope', 'GED 수학: 일차방정식과 기울기'),
    difficulty: 'Beginner',
    durationMinutes: 8,
    passingPercentage: 75,
    allowRetake: true,
    instructions: [
      L('ပုစ္ဆာတစ်ပုဒ်ချင်းစီကို သေချာတွက်ပြီး အမှန်ဆုံးအဖြေကို ရွေးပါ။', 'Solve each algebraic problem carefully and select the best answer.', '문제를 차근차근 풀고 가장 알맞은 답을 고르세요.'),
      L('အပြီးမတင်ခင်အထိ မေးခွန်းတွေကြား လွတ်လွတ်လပ်လပ် သွားလာနိုင်ပါတယ်။', 'You may move freely between questions before final submission.', '최종 제출 전까지 문제 사이를 자유롭게 오갈 수 있습니다.'),
      L('ဒီနမူနာ ဉာဏ်စမ်းကို အောင်ဖို့ ၇၅% လိုပါတယ်။', 'A passing score of 75% is required for this demo assessment.', '이 예시 평가의 합격 점수는 75%입니다.'),
      L('“စဖြေမယ်” ကို နှိပ်လိုက်တာနဲ့ အချိန်စမှတ်ပြီး ရပ်လို့မရပါ။', 'Timer runs continuously once you click Start Quiz.', '“시작하기”를 누르면 시간이 멈추지 않고 흐릅니다.'),
    ],
    questions: [
      {
        id: 'q-ged-1',
        type: 'mcq',
        marks: 2,
        prompt: L('x တန်ဖိုးကို ရှာပါ - 3x - 7 = 14', 'Solve for x: 3x - 7 = 14', 'x의 값을 구하세요: 3x - 7 = 14'),
        options: ['x = 5', 'x = 7', 'x = 9', 'x = 21'],
        correctAnswer: 'x = 7',
        explanation: L('နှစ်ဖက်လုံးကို 7 ပေါင်းရင် 3x = 21 ရပါတယ်။ 3 နဲ့ စားတော့ x = 7 ဖြစ်ပါတယ်။', 'Add 7 to both sides to get 3x = 21, then divide by 3: x = 7.', '양변에 7을 더하면 3x = 21이고, 3으로 나누면 x = 7입니다.'),
      },
      {
        id: 'q-ged-2',
        type: 'mcq',
        marks: 2,
        prompt:
          L('y = 4x - 5 ဆိုတဲ့ မျဉ်းဖြောင့်ရဲ့ slope (မျဉ်းစောင်းမှု) က ဘယ်လောက်လဲ။', 'In the slope-intercept equation y = 4x - 5, what is the slope of the line?', '일차함수 y = 4x - 5에서 직선의 기울기는 얼마일까요?'),
        options: ['-5', '4', '-4', '5'],
        correctAnswer: '4',
        explanation:
          L('y = mx + b မှာ m က slope၊ b က y ဝင်ရိုးကို ဖြတ်တဲ့အမှတ် ဖြစ်ပါတယ်။ ဒီမှာ m = 4 ပါ။', 'In y = mx + b, m represents the slope and b represents the y-intercept. Here, m = 4.', 'y = mx + b에서 m은 기울기, b는 y절편입니다. 여기서는 m = 4입니다.'),
      },
      {
        id: 'q-ged-3',
        type: 'tf',
        marks: 2,
        prompt:
          L('မှန်သလား၊ မှားသလား - ရေပြင်ညီမျဉ်းရဲ့ slope က 0 ဖြစ်တယ်။', 'True or False: A horizontal line on a coordinate plane has a slope of 0.', '참 또는 거짓: 좌표평면에서 수평선의 기울기는 0이다.'),
        options: TRUE_FALSE,
        correctAnswer: 'True',
        explanation:
          L('ဘေးတိုက် (run) ဘယ်လောက်ရွေ့ရွေ့ အပေါ်အောက် (rise) က 0 ပဲ ရှိတဲ့အတွက် slope = 0 / run = 0 ဖြစ်ပါတယ်။', 'Because the vertical change (rise) is 0 for any horizontal change (run), slope = 0 / run = 0.', '가로로 얼마나 움직여도 세로 변화량이 0이므로 기울기 = 0 / 가로 변화량 = 0입니다.'),
      },
      {
        id: 'q-ged-4',
        type: 'mcq',
        marks: 2,
        prompt:
          L('မူရင်းဈေး $80 ရှိတဲ့ ဂျာကင်တစ်ထည်ကို 25% လျှော့ပေးထားတယ်။ ရောင်းဈေးက ဘယ်လောက်လဲ။', 'A jacket originally costs $80 and is discounted by 25%. What is the sale price?', '정가가 $80인 재킷을 25% 할인합니다. 할인된 가격은 얼마일까요?'),
        options: ['$55', '$60', '$65', '$70'],
        correctAnswer: '$60',
        explanation:
          L('$80 ရဲ့ 25% က $20 ပါ ($80 × 0.25 = $20)။ $80 ထဲက $20 နုတ်တော့ $60 ရပါတယ်။', '25% of $80 is $20 ($80 × 0.25 = $20). Subtracting $20 from $80 gives $60.', '$80의 25%는 $20입니다($80 × 0.25 = $20). $80에서 $20을 빼면 $60입니다.'),
      },
    ],
  },
  {
    id: 'quiz-igcse-201-sciences',
    ...getCourseInfo('enrolled-igcse-201'),
    title: L('IGCSE သိပ္ပံ - ပညာသင်နှစ်ဝက် စာမေးပွဲ', 'IGCSE Coordinated Sciences — Midterm Concept Exam', 'IGCSE 통합과학: 중간고사'),
    difficulty: 'Advanced',
    durationMinutes: 10,
    passingPercentage: 70,
    allowRetake: false,
    instructions: [
      L('ဇီဝဗေဒ၊ ဓာတုဗေဒနဲ့ ရူပဗေဒ အခြေခံတွေ ပါဝင်တဲ့ စမ်းသပ်စာမေးပွဲပါ။', 'This simulated midterm covers Biology, Chemistry, and Physics fundamentals.', '생물, 화학, 물리의 기초를 다루는 모의 중간고사입니다.'),
      L('ဒီစာမေးပွဲကို တစ်ကြိမ်ပဲ ဖြေခွင့်ရှိပြီး ပြန်ဖြေလို့ မရပါဘူး။', 'Retakes are disabled for this formal midterm demo to illustrate single-attempt exam behavior.', '이 시험은 한 번만 볼 수 있으며 다시 풀 수 없습니다.'),
      L('မတင်ခင် မေးခွန်းအားလုံး ဖြေပြီးမပြီး စစ်ကြည့်ပါ။', 'Check every question in the navigation panel before confirming submission.', '제출하기 전에 모든 문제를 확인하세요.'),
      L('အချိန်ကုန်ရင် အဲဒီအချိန်အထိ ဖြေထားသမျှကို အလိုအလျောက် တင်ပေးပါမယ်။', 'When time runs out, your current answers are submitted automatically.', '시간이 끝나면 그때까지 고른 답이 자동으로 제출됩니다.'),
    ],
    questions: [
      {
        id: 'q-igcse-1',
        type: 'mcq',
        marks: 3,
        prompt:
          L('ယူကာရီယုတ်ဆဲလ် (eukaryotic cell) တွေမှာ အောက်ဆီဂျင်သုံး အသက်ရှူခြင်းနဲ့ ATP ထုတ်လုပ်ခြင်းကို အဓိကလုပ်တဲ့ အစိတ်အပိုင်းက ဘာလဲ။', 'Which organelle is primarily responsible for aerobic respiration and ATP production in eukaryotic cells?', '진핵세포에서 산소 호흡과 ATP 생산을 주로 맡는 세포 소기관은 무엇일까요?'),
        options: [L('မိုက်တိုကွန်ဒရီယာ (Mitochondrion)', 'Mitochondrion', '미토콘드리아 (Mitochondrion)'), L('ရိုင်ဘိုဆုမ်း (Ribosome)', 'Ribosome', '리보솜 (Ribosome)'), L('ဗက်ကျူးအိုးလ် (Vacuole)', 'Vacuole', '액포 (Vacuole)'), L('ဆဲလ်နံရံ (Cell wall)', 'Cell wall', '세포벽 (Cell wall)')],
        correctAnswer: 'Mitochondrion',
        explanation:
          L('မိုက်တိုကွန်ဒရီယာက အောက်ဆီဂျင်သုံးပြီး အသက်ရှူခြင်းကို လုပ်ဆောင်ပါတယ်။ ဂလူးကို့စ်နဲ့ အောက်ဆီဂျင်ကို ဆဲလ်အတွက် စွမ်းအင် (ATP) အဖြစ် ပြောင်းပေးပါတယ်။', 'Mitochondria carry out aerobic respiration, converting glucose and oxygen into usable cellular energy (ATP).', '미토콘드리아는 산소 호흡으로 포도당과 산소를 세포가 쓸 수 있는 에너지(ATP)로 바꿉니다.'),
      },
      {
        id: 'q-igcse-2',
        type: 'tf',
        marks: 2,
        prompt:
          L('မှန်သလား၊ မှားသလား - ကိုဗေးလင့်နှောင်ကြိုး (covalent bond) ဆိုတာ သတ္တုမဟုတ်တဲ့ အက်တမ်တွေက အီလက်ထရွန်အတွဲတွေကို မျှသုံးတဲ့အခါ ဖြစ်လာတာ။', 'True or False: Covalent bonds are typically formed when non-metal atoms share pairs of electrons.', '참 또는 거짓: 공유 결합은 보통 비금속 원자들이 전자쌍을 함께 쓸 때 생긴다.'),
        options: TRUE_FALSE,
        correctAnswer: 'True',
        explanation:
          L('သတ္တုမဟုတ်တဲ့ အက်တမ်တွေက တည်ငြိမ်သွားအောင် အပြင်ဆုံးအခွံက အီလက်ထရွန်တွေကို မျှသုံးကြပြီး ကိုဗေးလင့်နှောင်ကြိုး ဖြစ်လာပါတယ်။', 'Non-metal atoms share outer-shell electrons to achieve stable noble-gas electron configurations, forming covalent bonds.', '비금속 원자들은 비활성 기체처럼 안정된 전자 배치를 이루려고 가장 바깥 전자를 함께 쓰며 공유 결합을 만듭니다.'),
      },
      {
        id: 'q-igcse-3',
        type: 'mcq',
        marks: 3,
        prompt:
          L('နယူတန်ရဲ့ ဒုတိယနိယာမ (F = m × a) အရ 4 kg ရှိတဲ့ အရာဝတ္ထုကို 3 m/s² အရှိန်မြှင့်ဖို့ အား ဘယ်လောက်လိုသလဲ။', 'According to Newton’s Second Law (F = m × a), what force is needed to accelerate a 4 kg object at 3 m/s²?', '뉴턴의 제2법칙(F = m × a)에 따라 4 kg 물체를 3 m/s²로 가속하려면 얼마의 힘이 필요할까요?'),
        options: ['7 N', '12 N', '1.33 N', '0.75 N'],
        correctAnswer: '12 N',
        explanation: L('အား = ဒြပ်ထု × အရှိန် = 4 kg × 3 m/s² = 12 N', 'Force = mass × acceleration = 4 kg × 3 m/s² = 12 N.', '힘 = 질량 × 가속도 = 4 kg × 3 m/s² = 12 N'),
      },
      {
        id: 'q-igcse-4',
        type: 'mcq',
        marks: 2,
        prompt:
          L('ဒြပ်စင်တစ်ခုရဲ့ အက်တမ်အမှတ်စဉ် (atomic number) ကို ဘယ်အမှုန်က ဆုံးဖြတ်သလဲ။', 'Which subatomic particle determines the atomic number (identity) of a chemical element?', '원소의 원자 번호(정체)를 결정하는 입자는 무엇일까요?'),
        options: [L('ပရိုတွန် (Proton)', 'Proton', '양성자 (Proton)'), L('နျူထရွန် (Neutron)', 'Neutron', '중성자 (Neutron)'), L('အီလက်ထရွန် (Electron)', 'Electron', '전자 (Electron)'), L('ဖိုတွန် (Photon)', 'Photon', '광자 (Photon)')],
        correctAnswer: 'Proton',
        explanation:
          L('အက်တမ်အမှတ်စဉ်က နျူကလိယထဲက ပရိုတွန်အရေအတွက်နဲ့ တူပါတယ်။ ဒါကြောင့် ဒြပ်စင်တစ်ခုချင်းစီကို ခွဲခြားသိနိုင်ပါတယ်။', 'The atomic number equals the number of protons in the nucleus, which uniquely identifies each element.', '원자 번호는 원자핵 속 양성자 수와 같으며, 이 수로 원소를 구별합니다.'),
      },
    ],
  },
]

export const UPCOMING_EXAMS = [
  { id: 'exam-1', quizId: 'quiz-igcse-201-sciences', startsAt: demoDate(2, 10) },
  { id: 'exam-2', quizId: 'quiz-ged-101-algebra', startsAt: demoDate(4, 14) },
]

// Realistic seed history so students immediately see how Quiz History & improvement tracking work
export const INITIAL_DEMO_ATTEMPTS = [
  {
    id: 'seed-attempt-1',
    quizId: 'quiz-kor-101-hangul',
    score: 8,
    totalMarks: 10,
    percentage: 80,
    passed: true,
    correctCount: 4,
    incorrectCount: 1,
    timeTakenSeconds: 165,
    completedAt: demoDate(-3, 19, 40),
    answers: {
      'q-kor-1': '은 / 는',
      'q-kor-2': 'True',
      'q-kor-3': '가요',
      'q-kor-4': '받침 (Batchim)',
      'q-kor-5': 'True',
    },
  },
  {
    id: 'seed-attempt-2',
    quizId: 'quiz-ielts-201-reading',
    score: 6,
    totalMarks: 10,
    percentage: 60,
    passed: false,
    correctCount: 3,
    incorrectCount: 2,
    timeTakenSeconds: 210,
    completedAt: demoDate(-4, 16, 15),
    answers: {
      'q-ielts-1': 'When the passage directly contradicts the statement',
      'q-ielts-2': 'True',
      'q-ielts-3': '200 words',
      'q-ielts-4': 'Scanning',
      'q-ielts-5': 'True',
    },
  },
]

export function getQuizTotalMarks(quiz) {
  if (!quiz || !Array.isArray(quiz.questions)) return 0
  return quiz.questions.reduce((sum, q) => sum + (q.marks || 1), 0)
}

export function getQuizById(quizId) {
  if (!quizId) return null
  return DEMO_QUIZZES.find((q) => q.id === quizId) || null
}

/** A saved attempt that every page can show. Damaged ones are left out. */
const isAttempt = (item) =>
  typeof item?.id === 'string' &&
  typeof item.quizId === 'string' &&
  [item.score, item.totalMarks, item.percentage, item.correctCount, item.incorrectCount, item.timeTakenSeconds].every(Number.isFinite) &&
  !Number.isNaN(Date.parse(item.completedAt)) &&
  Boolean(item.answers) &&
  typeof item.answers === 'object'

export function loadQuizAttempts() {
  try {
    const raw = window.localStorage.getItem(QUIZ_STORAGE_KEYS.ATTEMPTS)
    if (!raw) return INITIAL_DEMO_ATTEMPTS
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter(isAttempt) : INITIAL_DEMO_ATTEMPTS
  } catch {
    return INITIAL_DEMO_ATTEMPTS
  }
}

export function saveQuizAttempts(attempts) {
  try {
    window.localStorage.setItem(
      QUIZ_STORAGE_KEYS.ATTEMPTS,
      JSON.stringify(attempts),
    )
  } catch {
    // Ignore storage errors in restricted browsing modes
  }
}

export function loadQuizDraft(quizId) {
  try {
    const raw = window.localStorage.getItem(QUIZ_STORAGE_KEYS.DRAFTS)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    const draft = parsed?.[quizId]
    // Drafts of an earlier version have no end time.
    return Number.isFinite(draft?.endsAt) ? draft : null
  } catch {
    return null
  }
}

/**
 * True while an unfinished quiz can go on. One with a single attempt stays open after its time as well:
 * opening it hands in the saved answers, so it cannot be started a second time.
 */
export const hasOpenQuizDraft = (quiz) => {
  const draft = loadQuizDraft(quiz.id)
  return Boolean(draft) && (!quiz.allowRetake || draft.endsAt > Date.now())
}

/** Forgets every unfinished quiz. */
export function clearQuizDrafts() {
  try {
    window.localStorage.removeItem(QUIZ_STORAGE_KEYS.DRAFTS)
  } catch {
    // Ignore storage errors
  }
}

export function saveQuizDraft(quizId, draft) {
  try {
    const raw = window.localStorage.getItem(QUIZ_STORAGE_KEYS.DRAFTS)
    const existing = raw ? JSON.parse(raw) : {}
    const next = { ...(existing || {}), [quizId]: draft }
    window.localStorage.setItem(QUIZ_STORAGE_KEYS.DRAFTS, JSON.stringify(next))
  } catch {
    // Ignore storage errors
  }
}

export function clearQuizDraft(quizId) {
  try {
    const raw = window.localStorage.getItem(QUIZ_STORAGE_KEYS.DRAFTS)
    if (!raw) return
    const existing = JSON.parse(raw)
    if (existing && typeof existing === 'object') {
      delete existing[quizId]
      window.localStorage.setItem(
        QUIZ_STORAGE_KEYS.DRAFTS,
        JSON.stringify(existing),
      )
    }
  } catch {
    // Ignore storage errors
  }
}

export function computeQuizSummaryStats(attempts) {
  const uniqueCompletedQuizIds = new Set(attempts.map((a) => a.quizId))
  const averageScore =
    attempts.length > 0
      ? Math.round(
          attempts.reduce((sum, a) => sum + a.percentage, 0) / attempts.length,
        )
      : 0

  return {
    availableCount: DEMO_QUIZZES.length,
    completedQuizzesCount: uniqueCompletedQuizIds.size,
    totalAttemptsCount: attempts.length,
    averageScore,
    upcomingCount: UPCOMING_EXAMS.length,
  }
}

export function formatDurationSeconds(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds || 0))
  const mins = Math.floor(safe / 60)
  const secs = safe % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}
