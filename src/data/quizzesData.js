/**
 * Quiz & Examination Demo Data & LocalStorage Helpers
 * ---------------------------------------------------------------------------
 * Connects directly to existing courses in `dashboardData.js` so course titles,
 * codes, and categories remain consistent across EduPlatform.
 *
 * All quizzes, questions, and seed attempts are DEMO data prepared for future
 * Supabase integration (no real backend or authentication connected yet).
 */

import { ENROLLED_COURSES } from './dashboardData.js'

export const QUIZ_STORAGE_KEYS = {
  ATTEMPTS: 'eduplatform_demo_quiz_attempts_v1',
  DRAFTS: 'eduplatform_demo_quiz_drafts_v1',
}

function getCourseInfo(courseId) {
  const match = ENROLLED_COURSES.find((c) => c.id === courseId)
  if (!match) {
    return {
      courseId,
      courseCode: 'EDU',
      courseTitle: 'EduPlatform Course',
      category: 'General',
    }
  }
  return {
    courseId: match.id,
    courseCode: match.code,
    courseTitle: match.title,
    category: match.category,
  }
}

export const DEMO_QUIZZES = [
  {
    id: 'quiz-kor-101-hangul',
    ...getCourseInfo('enrolled-kor-101'),
    title: 'Hangul Pronunciation & Core Particles Quiz',
    difficulty: 'Beginner',
    durationMinutes: 5,
    passingPercentage: 70,
    allowRetake: true,
    instructions: [
      'Read each multiple-choice and true/false question carefully before selecting an answer.',
      'Your selected answers are saved locally while you take the quiz.',
      'You can jump between questions at any time using the Question Navigation panel.',
      'The quiz will automatically submit when the countdown timer reaches 00:00.',
    ],
    questions: [
      {
        id: 'q-kor-1',
        type: 'mcq',
        marks: 2,
        prompt:
          'Which pair of Korean particles is used to mark the topic of a sentence (often showing contrast)?',
        options: ['은 / 는', '이 / 가', '을 / 를', '에서 / 에'],
        correctAnswer: '은 / 는',
        explanation:
          '은 (after a consonant) and 는 (after a vowel) mark the topic of a sentence and are frequently used to introduce a topic or draw a contrast.',
      },
      {
        id: 'q-kor-2',
        type: 'tf',
        marks: 2,
        prompt:
          'True or False: In Hangul, every syllable block must begin with a consonant (using ㅇ as a silent placeholder when starting with a vowel sound).',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation:
          'Hangul syllable blocks always require an initial consonant position. When a syllable begins with a vowel sound (such as 아), the silent consonant ㅇ fills the initial slot.',
      },
      {
        id: 'q-kor-3',
        type: 'mcq',
        marks: 2,
        prompt:
          'What is the polite present-tense (-아/어요) form of the verb 가다 (to go)?',
        options: ['가요', '가어요', '가아요', '갔어요'],
        correctAnswer: '가요',
        explanation:
          'The stem 가 ends in the vowel ㅏ, so it combines with -아요 and contracts naturally to 가요.',
      },
      {
        id: 'q-kor-4',
        type: 'mcq',
        marks: 2,
        prompt:
          'In Korean pronunciation, what is the term for a final consonant placed at the bottom of a syllable block?',
        options: ['받침 (Batchim)', '모음 (Moeum)', '조사 (Josa)', '어간 (Eogan)'],
        correctAnswer: '받침 (Batchim)',
        explanation:
          '받침 (Batchim) refers to the final consonant(s) at the bottom of a Hangul syllable block, such as ㄱ in 박 or ㄴ in 한.',
      },
      {
        id: 'q-kor-5',
        type: 'tf',
        marks: 2,
        prompt:
          'True or False: The object particle 을 is used after nouns that end in a vowel.',
        options: ['True', 'False'],
        correctAnswer: 'False',
        explanation:
          '을 is used after nouns ending in a consonant (e.g., 책을), while 를 is used after nouns ending in a vowel (e.g., 커피를).',
      },
    ],
  },
  {
    id: 'quiz-ielts-201-reading',
    ...getCourseInfo('enrolled-ielts-201'),
    title: 'IELTS Academic Reading & Writing Strategy Check',
    difficulty: 'Intermediate',
    durationMinutes: 6,
    passingPercentage: 70,
    allowRetake: true,
    instructions: [
      'This assessment checks your understanding of IELTS Academic Reading and Writing Task 1 & 2 strategies.',
      'Each question carries equal marks; aim for at least 70% to pass.',
      'Review any unanswered questions in the navigation panel before submitting.',
      'Your answers will be auto-submitted if time expires.',
    ],
    questions: [
      {
        id: 'q-ielts-1',
        type: 'mcq',
        marks: 2,
        prompt:
          'In IELTS Reading "True / False / Not Given" questions, when should you choose "False"?',
        options: [
          'When the passage directly contradicts the statement',
          'When the passage does not mention the topic at all',
          'When the statement uses synonyms not found in the passage',
          'When you are unsure about the author’s tone',
        ],
        correctAnswer: 'When the passage directly contradicts the statement',
        explanation:
          'Choose "False" only when the text explicitly states the opposite of the claim. If the information is missing, choose "Not Given".',
      },
      {
        id: 'q-ielts-2',
        type: 'tf',
        marks: 2,
        prompt:
          'True or False: In IELTS Academic Writing Task 1, including a clear overview paragraph summarizing the main trends is essential for Band 7.0+.',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation:
          'According to the IELTS Task Achievement rubric, presenting a clear overview of the main trends, differences, or stages is required for Band 7 and above.',
      },
      {
        id: 'q-ielts-3',
        type: 'mcq',
        marks: 2,
        prompt:
          'What is the recommended minimum word count for IELTS Academic Writing Task 2?',
        options: ['150 words', '200 words', '250 words', '350 words'],
        correctAnswer: '250 words',
        explanation:
          'Task 1 requires at least 150 words, while Task 2 requires at least 250 words.',
      },
      {
        id: 'q-ielts-4',
        type: 'mcq',
        marks: 2,
        prompt:
          'Which reading technique is best for quickly locating a specific date, name, or percentage in a long academic passage?',
        options: [
          'Scanning',
          'Word-by-word translation',
          'Memorizing the first paragraph',
          'Skipping the questions first',
        ],
        correctAnswer: 'Scanning',
        explanation:
          'Scanning involves moving your eyes rapidly over the text to spot specific keywords, numbers, or proper nouns.',
      },
      {
        id: 'q-ielts-5',
        type: 'tf',
        marks: 2,
        prompt:
          'True or False: In IELTS Writing Task 1 (charts/graphs), you should include personal opinions about why the data changed.',
        options: ['True', 'False'],
        correctAnswer: 'False',
        explanation:
          'Task 1 is an objective report of the visual data provided. You should describe and compare the data without inventing outside reasons or personal opinions.',
      },
    ],
  },
  {
    id: 'quiz-ged-101-algebra',
    ...getCourseInfo('enrolled-ged-101'),
    title: 'GED Mathematical Reasoning — Linear Equations & Slope',
    difficulty: 'Beginner',
    durationMinutes: 8,
    passingPercentage: 75,
    allowRetake: true,
    instructions: [
      'Solve each algebraic problem carefully and select the best answer.',
      'You may move freely between questions before final submission.',
      'A passing score of 75% is required for this demo assessment.',
      'Timer runs continuously once you click Start Quiz.',
    ],
    questions: [
      {
        id: 'q-ged-1',
        type: 'mcq',
        marks: 2,
        prompt: 'Solve for x: 3x - 7 = 14',
        options: ['x = 5', 'x = 7', 'x = 9', 'x = 21'],
        correctAnswer: 'x = 7',
        explanation: 'Add 7 to both sides to get 3x = 21, then divide by 3: x = 7.',
      },
      {
        id: 'q-ged-2',
        type: 'mcq',
        marks: 2,
        prompt:
          'In the slope-intercept equation y = 4x - 5, what is the slope of the line?',
        options: ['-5', '4', '-4', '5'],
        correctAnswer: '4',
        explanation:
          'In y = mx + b, m represents the slope and b represents the y-intercept. Here, m = 4.',
      },
      {
        id: 'q-ged-3',
        type: 'tf',
        marks: 2,
        prompt:
          'True or False: A horizontal line on a coordinate plane has a slope of 0.',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation:
          'Because the vertical change (rise) is 0 for any horizontal change (run), slope = 0 / run = 0.',
      },
      {
        id: 'q-ged-4',
        type: 'mcq',
        marks: 2,
        prompt:
          'A jacket originally costs $80 and is discounted by 25%. What is the sale price?',
        options: ['$55', '$60', '$65', '$70'],
        correctAnswer: '$60',
        explanation:
          '25% of $80 is $20 ($80 × 0.25 = $20). Subtracting $20 from $80 gives $60.',
      },
    ],
  },
  {
    id: 'quiz-igcse-201-sciences',
    ...getCourseInfo('enrolled-igcse-201'),
    title: 'IGCSE Coordinated Sciences — Midterm Concept Exam',
    difficulty: 'Advanced',
    durationMinutes: 10,
    passingPercentage: 70,
    allowRetake: false,
    instructions: [
      'This simulated midterm covers Biology, Chemistry, and Physics fundamentals.',
      'Retakes are disabled for this formal midterm demo to illustrate single-attempt exam behavior.',
      'Check every question in the navigation panel before confirming submission.',
      'When time runs out, your current answers are submitted automatically.',
    ],
    questions: [
      {
        id: 'q-igcse-1',
        type: 'mcq',
        marks: 3,
        prompt:
          'Which organelle is primarily responsible for aerobic respiration and ATP production in eukaryotic cells?',
        options: ['Mitochondrion', 'Ribosome', 'Vacuole', 'Cell wall'],
        correctAnswer: 'Mitochondrion',
        explanation:
          'Mitochondria carry out aerobic respiration, converting glucose and oxygen into usable cellular energy (ATP).',
      },
      {
        id: 'q-igcse-2',
        type: 'tf',
        marks: 2,
        prompt:
          'True or False: Covalent bonds are typically formed when non-metal atoms share pairs of electrons.',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation:
          'Non-metal atoms share outer-shell electrons to achieve stable noble-gas electron configurations, forming covalent bonds.',
      },
      {
        id: 'q-igcse-3',
        type: 'mcq',
        marks: 3,
        prompt:
          'According to Newton’s Second Law (F = m × a), what force is needed to accelerate a 4 kg object at 3 m/s²?',
        options: ['7 N', '12 N', '1.33 N', '0.75 N'],
        correctAnswer: '12 N',
        explanation: 'Force = mass × acceleration = 4 kg × 3 m/s² = 12 N.',
      },
      {
        id: 'q-igcse-4',
        type: 'mcq',
        marks: 2,
        prompt:
          'Which subatomic particle determines the atomic number (identity) of a chemical element?',
        options: ['Proton', 'Neutron', 'Electron', 'Photon'],
        correctAnswer: 'Proton',
        explanation:
          'The atomic number equals the number of protons in the nucleus, which uniquely identifies each element.',
      },
    ],
  },
]

export const UPCOMING_EXAMS = [
  {
    id: 'exam-1',
    quizId: 'quiz-igcse-201-sciences',
    courseCode: 'IGCSE 201',
    title: 'IGCSE Coordinated Sciences — Midterm Concept Exam',
    date: 'Fri, Dec 26',
    time: '10:00 AM',
    duration: '10 min (Demo)',
  },
  {
    id: 'exam-2',
    quizId: 'quiz-ged-101-algebra',
    courseCode: 'GED 101',
    title: 'GED Mathematical Reasoning — Linear Equations & Slope',
    date: 'Sun, Dec 28',
    time: '2:00 PM',
    duration: '8 min (Demo)',
  },
]

// Realistic seed history so students immediately see how Quiz History & improvement tracking work
export const INITIAL_DEMO_ATTEMPTS = [
  {
    id: 'seed-attempt-1',
    quizId: 'quiz-kor-101-hangul',
    courseCode: 'KOR 101',
    courseTitle: 'Korean Foundations: Hangul & Everyday Grammar',
    quizTitle: 'Hangul Pronunciation & Core Particles Quiz',
    score: 8,
    totalMarks: 10,
    percentage: 80,
    passed: true,
    correctCount: 4,
    incorrectCount: 1,
    timeTakenSeconds: 165,
    completedAt: 'Dec 23, 2026 • 7:40 PM',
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
    courseCode: 'IELTS 201',
    courseTitle: 'IELTS Academic Reading & Writing: Band 7.0+ Strategy',
    quizTitle: 'IELTS Academic Reading & Writing Strategy Check',
    score: 6,
    totalMarks: 10,
    percentage: 60,
    passed: false,
    correctCount: 3,
    incorrectCount: 2,
    timeTakenSeconds: 210,
    completedAt: 'Dec 22, 2026 • 4:15 PM',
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

export function loadQuizAttempts() {
  try {
    const raw = window.localStorage.getItem(QUIZ_STORAGE_KEYS.ATTEMPTS)
    if (!raw) return INITIAL_DEMO_ATTEMPTS
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : INITIAL_DEMO_ATTEMPTS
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
    return parsed && typeof parsed === 'object' ? parsed[quizId] || null : null
  } catch {
    return null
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
