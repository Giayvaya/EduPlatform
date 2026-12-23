/**
 * Student Dashboard Demo Data (Future-Ready for Supabase & Real LMS Integration)
 * ---------------------------------------------------------------------------
 * All records below are DEMO placeholders for UI development.
 * They do not represent real students, real accounts, or live enrollment.
 *
 * Future backend mapping:
 * - DEMO_STUDENT       -> Supabase `profiles` table (authenticated user)
 * - ENROLLED_COURSES   -> `enrollments` joined with `courses` & `lesson_progress`
 * - RECENT_ACTIVITY    -> `activity_logs` / `quiz_attempts`
 * - WEEKLY_STUDY_HOURS -> Aggregated `study_sessions` for the current week
 * - UPCOMING_SCHEDULE  -> `study_schedule` table
 */

export const DASHBOARD_STORAGE_KEYS = {
  COMPLETED_LESSONS: 'eduplatform_demo_completed_lessons_v1',
  COMPLETED_SESSIONS: 'eduplatform_demo_completed_sessions_v1',
}

export const DEMO_STUDENT = {
  id: 'demo-student-kyle',
  firstName: 'Kyle',
  fullName: 'Kyle (Demo Student)',
  program: 'Academic Prep Track • Demo Mode',
  isDemo: true,
}

export const DASHBOARD_COURSE_CATEGORIES = ['Korean', 'IELTS', 'GED/IGCSE']

export const ENROLLED_COURSES = [
  {
    id: 'enrolled-kor-101',
    code: 'KOR 101',
    title: 'Korean Foundations: Hangul & Everyday Grammar',
    category: 'Korean',
    instructor: 'Sample Instructor — Min-Ji Park',
    thumbnailTheme: 'powder',
    lastAccessed: 'Today, 9:30 AM',
    estimatedHours: 18,
    summary:
      'Build a solid foundation in Hangul reading, pronunciation rules, and polite everyday Korean grammar.',
    lessons: [
      {
        id: 'kor-101-l1',
        title: 'Lesson 1: Hangul Consonants & Vowel Sounds',
        duration: '25 min',
        defaultCompleted: true,
      },
      {
        id: 'kor-101-l2',
        title: 'Lesson 2: Syllable Block Structure & Writing Practice',
        duration: '30 min',
        defaultCompleted: true,
      },
      {
        id: 'kor-101-l3',
        title: 'Lesson 3: Batchim (Final Consonants) Pronunciation',
        duration: '35 min',
        defaultCompleted: true,
      },
      {
        id: 'kor-101-l4',
        title: 'Lesson 4: Topic & Subject Particles (은/는, 이/가)',
        duration: '40 min',
        defaultCompleted: false,
      },
      {
        id: 'kor-101-l5',
        title: 'Lesson 5: Polite Present Tense (-아/어요)',
        duration: '35 min',
        defaultCompleted: false,
      },
    ],
  },
  {
    id: 'enrolled-ielts-201',
    code: 'IELTS 201',
    title: 'IELTS Academic Reading & Writing: Band 7.0+ Strategy',
    category: 'IELTS',
    instructor: 'Sample Instructor — James Thornton',
    thumbnailTheme: 'lavender',
    lastAccessed: 'Yesterday',
    estimatedHours: 24,
    summary:
      'Master academic reading question types, Task 1 visual data reports, and coherent Task 2 essays.',
    lessons: [
      {
        id: 'ielts-201-l1',
        title: 'Lesson 1: Skimming & Scanning Academic Passages',
        duration: '30 min',
        defaultCompleted: true,
      },
      {
        id: 'ielts-201-l2',
        title: 'Lesson 2: True / False / Not Given Precision Strategy',
        duration: '40 min',
        defaultCompleted: true,
      },
      {
        id: 'ielts-201-l3',
        title: 'Lesson 3: Writing Task 1 — Describing Trends & Charts',
        duration: '45 min',
        defaultCompleted: true,
      },
      {
        id: 'ielts-201-l4',
        title: 'Lesson 4: Writing Task 2 — Thesis & Paragraph Cohesion',
        duration: '45 min',
        defaultCompleted: true,
      },
      {
        id: 'ielts-201-l5',
        title: 'Lesson 5: Timed Practice Review & Band Rubric Check',
        duration: '50 min',
        defaultCompleted: false,
      },
    ],
  },
  {
    id: 'enrolled-ged-101',
    code: 'GED 101',
    title: 'GED Mathematical Reasoning: Algebra & Problem Solving',
    category: 'GED/IGCSE',
    instructor: 'Sample Instructor — Daniel Morales',
    thumbnailTheme: 'sage',
    lastAccessed: '2 days ago',
    estimatedHours: 20,
    summary:
      'Strengthen algebraic expressions, linear graphs, inequalities, and word-problem reasoning for the GED exam.',
    lessons: [
      {
        id: 'ged-101-l1',
        title: 'Lesson 1: Ratios, Proportions & Percent Change',
        duration: '30 min',
        defaultCompleted: true,
      },
      {
        id: 'ged-101-l2',
        title: 'Lesson 2: Solving Multi-Step Linear Equations',
        duration: '35 min',
        defaultCompleted: true,
      },
      {
        id: 'ged-101-l3',
        title: 'Lesson 3: Slope, Intercepts & Coordinate Graphs',
        duration: '40 min',
        defaultCompleted: false,
      },
      {
        id: 'ged-101-l4',
        title: 'Lesson 4: Systems of Equations & Inequalities',
        duration: '45 min',
        defaultCompleted: false,
      },
    ],
  },
  {
    id: 'enrolled-igcse-201',
    code: 'IGCSE 201',
    title: 'IGCSE Coordinated Sciences: Biology, Chemistry & Physics',
    category: 'GED/IGCSE',
    instructor: 'Sample Instructor — Dr. Nadia Rahman',
    thumbnailTheme: 'peach',
    lastAccessed: '3 days ago',
    estimatedHours: 28,
    summary:
      'Review core IGCSE scientific principles, experimental design, and structured exam responses.',
    lessons: [
      {
        id: 'igcse-201-l1',
        title: 'Lesson 1: Cell Structure & Biological Transport',
        duration: '35 min',
        defaultCompleted: true,
      },
      {
        id: 'igcse-201-l2',
        title: 'Lesson 2: Atomic Structure & Chemical Bonding',
        duration: '40 min',
        defaultCompleted: false,
      },
      {
        id: 'igcse-201-l3',
        title: 'Lesson 3: Forces, Motion & Energy Conservation',
        duration: '40 min',
        defaultCompleted: false,
      },
      {
        id: 'igcse-201-l4',
        title: 'Lesson 4: Experimental Data & Graph Interpretation',
        duration: '35 min',
        defaultCompleted: false,
      },
    ],
  },
]

export const RECENT_ACTIVITY = [
  {
    id: 'act-1',
    type: 'lesson',
    title: 'Completed "Writing Task 2 — Thesis & Paragraph Cohesion"',
    course: 'IELTS 201',
    date: 'Today, 10:15 AM',
    badge: 'Lesson Completed',
  },
  {
    id: 'act-2',
    type: 'quiz',
    title: 'Scored 92% on Hangul Batchim Pronunciation Quiz',
    course: 'KOR 101',
    date: 'Yesterday, 7:40 PM',
    badge: 'Quiz Result • 92%',
  },
  {
    id: 'act-3',
    type: 'lesson',
    title: 'Completed "Solving Multi-Step Linear Equations"',
    course: 'GED 101',
    date: '2 days ago',
    badge: 'Lesson Completed',
  },
  {
    id: 'act-4',
    type: 'quiz',
    title: 'Scored 88% on IELTS Academic Reading Drill #3',
    course: 'IELTS 201',
    date: '3 days ago',
    badge: 'Quiz Result • 88%',
  },
  {
    id: 'act-5',
    type: 'achievement',
    title: 'Unlocked "Consistent Scholar — 5-Day Study Streak"',
    course: 'EduPlatform',
    date: '4 days ago',
    badge: 'Achievement',
  },
]

export const WEEKLY_STUDY_HOURS = [
  { day: 'Mon', hours: 2.5, focus: 'Korean & IELTS' },
  { day: 'Tue', hours: 1.8, focus: 'GED Math' },
  { day: 'Wed', hours: 3.2, focus: 'IELTS Writing' },
  { day: 'Thu', hours: 2.0, focus: 'IGCSE Sciences' },
  { day: 'Fri', hours: 2.8, focus: 'Korean Grammar' },
  { day: 'Sat', hours: 3.5, focus: 'Practice Review' },
  { day: 'Sun', hours: 1.7, focus: 'Weekly Recap' },
]

export const UPCOMING_SCHEDULE = [
  {
    id: 'sched-1',
    subject: 'Korean Foundations — Particle Practice (은/는, 이/가)',
    category: 'Korean',
    date: 'Today',
    time: '4:00 PM – 4:45 PM',
    defaultCompleted: false,
  },
  {
    id: 'sched-2',
    subject: 'IELTS Writing Task 2 — Timed Essay Outline',
    category: 'IELTS',
    date: 'Tomorrow',
    time: '10:30 AM – 11:30 AM',
    defaultCompleted: false,
  },
  {
    id: 'sched-3',
    subject: 'GED Math — Linear Graphs & Slope Review',
    category: 'GED/IGCSE',
    date: 'Thu, Dec 24',
    time: '2:00 PM – 3:00 PM',
    defaultCompleted: false,
  },
  {
    id: 'sched-4',
    subject: 'IGCSE Sciences — Atomic Structure Summary Notes',
    category: 'GED/IGCSE',
    date: 'Fri, Dec 25',
    time: '11:00 AM – 12:00 PM',
    defaultCompleted: false,
  },
]

export const DEMO_ACHIEVEMENTS_COUNT = 6

export const DEMO_STUDY_NOTES = [
  {
    id: 'note-1',
    course: 'KOR 101',
    title: 'Key Differences: 은/는 vs 이/가',
    excerpt:
      'Use 은/는 to introduce a topic or contrast; use 이/가 to emphasize the specific subject performing the action.',
    updatedAt: 'Updated 2 days ago',
  },
  {
    id: 'note-2',
    course: 'IELTS 201',
    title: 'Task 2 Body Paragraph Structure',
    excerpt:
      'Topic sentence → Explanation → Concrete academic example → Link back to thesis statement.',
    updatedAt: 'Updated yesterday',
  },
  {
    id: 'note-3',
    course: 'GED 101',
    title: 'Slope-Intercept Formula Quick Reference',
    excerpt:
      'y = mx + b, where m is the slope (rise/run) and b is the y-intercept where the line crosses the y-axis.',
    updatedAt: 'Updated 3 days ago',
  },
]
