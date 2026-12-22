/**
 * Demo Course Catalog Data & Future-Ready Course Schema
 * ---------------------------------------------------------------------------
 * All courses below are DEMO sample entries for layout and UI development.
 * None of the instructors, syllabi, or materials represent real live courses.
 *
 * When connecting a real backend/database later, replace `DEMO_COURSES` with
 * an API fetch that returns objects matching this structure:
 *
 * Course Record Shape (Future-Ready):
 * {
 *   id: string,                     // Unique database ID
 *   slug: string,                   // URL-friendly identifier
 *   title: string,                  // Course title
 *   category: 'Korean' | 'IELTS' | 'GED/IGCSE',
 *   difficulty: 'Beginner' | 'Intermediate' | 'Advanced',
 *   duration: string,               // Estimated completion time
 *   shortDescription: string,       // Summary shown on catalog cards
 *   fullDescription: string,        // Detailed overview for course detail page
 *   isDemo: boolean,                // True for sample placeholder data
 *   status: 'demo' | 'draft' | 'published' | 'archived', // For instructor dashboard
 *   thumbnail: {
 *     code: string,                 // Short academic code (e.g., "KOR 101")
 *     label: string,                // Discipline subtitle shown on placeholder cover
 *     accent: 'navy' | 'slate' | 'steel',
 *   },
 *   instructor: {
 *     id: string,                   // Future instructor profile ID
 *     name: string,                 // Sample instructor name (demo)
 *     role: string,                 // Sample title/department
 *     bio: string | null,           // Future instructor profile bio
 *     isDemo: boolean,
 *   },
 *   // Future Course Management Placeholders:
 *   // Sections will hold video lectures, downloadable PDFs, and quizzes.
 *   sections: Array<{
 *     id: string,
 *     title: string,
 *     lessons: Array<{
 *       id: string,
 *       title: string,
 *       type: 'video' | 'reading' | 'quiz',
 *       videoUrl: string | null,
 *       resources: Array<{ id: string, title: string, fileUrl: string }>,
 *     }>,
 *   }>,
 *   enrollment: {
 *     enabled: boolean,             // Will be true once enrollment is built
 *     trackProgress: boolean,       // Ready for student progress tracking
 *   },
 * }
 */

export const COURSE_CATEGORIES = ['Korean', 'IELTS', 'GED/IGCSE']

export const DIFFICULTY_LEVELS = ['Beginner', 'Intermediate', 'Advanced']

export const DEMO_COURSES = [
  // -------------------------------------------------------------------------
  // KOREAN
  // -------------------------------------------------------------------------
  {
    id: 'demo-kor-101',
    slug: 'korean-hangul-foundations',
    title: 'Korean Foundations: Hangul, Pronunciation & Everyday Grammar',
    category: 'Korean',
    difficulty: 'Beginner',
    duration: '6 weeks (3 hrs/week)',
    shortDescription:
      'Learn to read and write Hangul accurately, build core vocabulary, and form polite everyday Korean sentences.',
    fullDescription:
      'A structured introductory sample course covering the Korean alphabet (Hangul), syllable block rules, foundational grammar particles, and basic conversational structures.',
    isDemo: true,
    status: 'demo',
    thumbnail: {
      code: 'KOR 101',
      label: 'Korean Language',
      accent: 'navy',
    },
    instructor: {
      id: 'demo-inst-1',
      name: 'Sample Instructor — Min-Ji Park',
      role: 'Korean Language Curriculum (Demo)',
      bio: null,
      isDemo: true,
    },
    sections: [
      {
        id: 'sec-1',
        title: 'Module 1: Hangul Consonants, Vowels & Syllable Blocks (Planned)',
        lessons: [],
      },
      {
        id: 'sec-2',
        title: 'Module 2: Essential Particles & Polite Speech Levels (Planned)',
        lessons: [],
      },
    ],
    enrollment: {
      enabled: false,
      trackProgress: true,
    },
  },
  {
    id: 'demo-kor-201',
    slug: 'intermediate-korean-topik-prep',
    title: 'Intermediate Korean Grammar & TOPIK I–II Bridge',
    category: 'Korean',
    difficulty: 'Intermediate',
    duration: '8 weeks (4 hrs/week)',
    shortDescription:
      'Strengthen reading comprehension, complex sentence connectors, and formal/informal registers for TOPIK preparation.',
    fullDescription:
      'Designed for learners who already read Hangul comfortably and want to expand into intermediate grammar patterns, structured reading passages, and listening comprehension.',
    isDemo: true,
    status: 'demo',
    thumbnail: {
      code: 'KOR 201',
      label: 'Korean Language',
      accent: 'slate',
    },
    instructor: {
      id: 'demo-inst-2',
      name: 'Sample Instructor — Hyun-Woo Kim',
      role: 'Applied Korean Studies (Demo)',
      bio: null,
      isDemo: true,
    },
    sections: [
      {
        id: 'sec-1',
        title: 'Module 1: Clause Connectors & Expressing Cause/Contrast (Planned)',
        lessons: [],
      },
      {
        id: 'sec-2',
        title: 'Module 2: Reading Short Essays & TOPIK Practice Sets (Planned)',
        lessons: [],
      },
    ],
    enrollment: {
      enabled: false,
      trackProgress: true,
    },
  },
  {
    id: 'demo-kor-301',
    slug: 'advanced-korean-academic-reading',
    title: 'Advanced Korean Academic Reading, Writing & TOPIK II Essay Skills',
    category: 'Korean',
    difficulty: 'Advanced',
    duration: '10 weeks (5 hrs/week)',
    shortDescription:
      'Analyze formal Korean articles, refine academic writing conventions, and practice structured TOPIK II essay tasks.',
    fullDescription:
      'An upper-level sample syllabus focused on formal Korean discourse, Sino-Korean academic vocabulary, analytical reading, and high-scoring essay organization.',
    isDemo: true,
    status: 'demo',
    thumbnail: {
      code: 'KOR 301',
      label: 'Korean Language',
      accent: 'steel',
    },
    instructor: {
      id: 'demo-inst-3',
      name: 'Sample Instructor — Soo-Jin Lee',
      role: 'Advanced Korean Writing (Demo)',
      bio: null,
      isDemo: true,
    },
    sections: [
      {
        id: 'sec-1',
        title: 'Module 1: Formal Discourse & News Article Analysis (Planned)',
        lessons: [],
      },
      {
        id: 'sec-2',
        title: 'Module 2: TOPIK II Writing Task 53 & 54 Frameworks (Planned)',
        lessons: [],
      },
    ],
    enrollment: {
      enabled: false,
      trackProgress: true,
    },
  },

  // -------------------------------------------------------------------------
  // IELTS
  // -------------------------------------------------------------------------
  {
    id: 'demo-ielts-101',
    slug: 'ielts-academic-foundations',
    title: 'IELTS Academic Foundations: Test Format & Core Skills',
    category: 'IELTS',
    difficulty: 'Beginner',
    duration: '6 weeks (4 hrs/week)',
    shortDescription:
      'Understand all four IELTS Academic sections—Listening, Reading, Writing, and Speaking—with clear scoring rubrics.',
    fullDescription:
      'A beginner-friendly sample course that demystifies IELTS band descriptors, time management strategies, and core academic English habits.',
    isDemo: true,
    status: 'demo',
    thumbnail: {
      code: 'IELTS 101',
      label: 'IELTS Preparation',
      accent: 'navy',
    },
    instructor: {
      id: 'demo-inst-4',
      name: 'Sample Instructor — Claire Bennett',
      role: 'English Assessment Specialist (Demo)',
      bio: null,
      isDemo: true,
    },
    sections: [
      {
        id: 'sec-1',
        title: 'Module 1: Band Descriptors & Listening/Reading Strategies (Planned)',
        lessons: [],
      },
      {
        id: 'sec-2',
        title: 'Module 2: Introduction to Writing Task 1 & Speaking Part 1 (Planned)',
        lessons: [],
      },
    ],
    enrollment: {
      enabled: false,
      trackProgress: true,
    },
  },
  {
    id: 'demo-ielts-201',
    slug: 'ielts-reading-writing-band-7',
    title: 'IELTS Academic Reading & Writing: Band 7.0+ Strategy',
    category: 'IELTS',
    difficulty: 'Intermediate',
    duration: '8 weeks (5 hrs/week)',
    shortDescription:
      'Master skimming, True/False/Not Given questions, data description for Task 1, and coherent Task 2 essays.',
    fullDescription:
      'Focused on bridging the gap from Band 6.0 to Band 7.0+ through structured paragraph development, lexical precision, and timed academic reading drills.',
    isDemo: true,
    status: 'demo',
    thumbnail: {
      code: 'IELTS 201',
      label: 'IELTS Preparation',
      accent: 'slate',
    },
    instructor: {
      id: 'demo-inst-5',
      name: 'Sample Instructor — James Thornton',
      role: 'Academic Writing & IELTS (Demo)',
      bio: null,
      isDemo: true,
    },
    sections: [
      {
        id: 'sec-1',
        title: 'Module 1: High-Accuracy Reading Techniques (Planned)',
        lessons: [],
      },
      {
        id: 'sec-2',
        title: 'Module 2: Task 1 Visual Data & Task 2 Argumentation (Planned)',
        lessons: [],
      },
    ],
    enrollment: {
      enabled: false,
      trackProgress: true,
    },
  },
  {
    id: 'demo-ielts-301',
    slug: 'ielts-mastery-speaking-writing',
    title: 'IELTS Mastery Seminar: Band 8.0+ Writing & Speaking Precision',
    category: 'IELTS',
    difficulty: 'Advanced',
    duration: '6 weeks (4 hrs/week)',
    shortDescription:
      'Refine grammatical range, nuanced argumentation, and fluent spontaneous speaking for top-band academic scores.',
    fullDescription:
      'An advanced sample seminar targeting university applicants who need Band 8.0+ performance in IELTS Academic Writing and Speaking.',
    isDemo: true,
    status: 'demo',
    thumbnail: {
      code: 'IELTS 301',
      label: 'IELTS Preparation',
      accent: 'steel',
    },
    instructor: {
      id: 'demo-inst-6',
      name: 'Sample Instructor — Dr. Amelia Grant',
      role: 'Applied Linguistics (Demo)',
      bio: null,
      isDemo: true,
    },
    sections: [
      {
        id: 'sec-1',
        title: 'Module 1: Cohesion, Tone & Complex Sentence Control (Planned)',
        lessons: [],
      },
      {
        id: 'sec-2',
        title: 'Module 2: Speaking Part 2 & 3 Abstract Discussion Drills (Planned)',
        lessons: [],
      },
    ],
    enrollment: {
      enabled: false,
      trackProgress: true,
    },
  },

  // -------------------------------------------------------------------------
  // GED / IGCSE
  // -------------------------------------------------------------------------
  {
    id: 'demo-ged-101',
    slug: 'ged-mathematical-reasoning-essentials',
    title: 'GED Mathematical Reasoning: Algebra & Problem Solving Essentials',
    category: 'GED/IGCSE',
    difficulty: 'Beginner',
    duration: '8 weeks (4 hrs/week)',
    shortDescription:
      'Build confidence in arithmetic, linear equations, functions, and geometry aligned with the GED Math syllabus.',
    fullDescription:
      'A step-by-step sample foundation course designed to strengthen core quantitative reasoning skills and prepare learners for GED Mathematical Reasoning.',
    isDemo: true,
    status: 'demo',
    thumbnail: {
      code: 'GED 101',
      label: 'GED / IGCSE',
      accent: 'navy',
    },
    instructor: {
      id: 'demo-inst-7',
      name: 'Sample Instructor — Daniel Morales',
      role: 'Secondary Mathematics (Demo)',
      bio: null,
      isDemo: true,
    },
    sections: [
      {
        id: 'sec-1',
        title: 'Module 1: Ratios, Percentages & Algebraic Expressions (Planned)',
        lessons: [],
      },
      {
        id: 'sec-2',
        title: 'Module 2: Linear Graphs, Inequalities & Geometry Basics (Planned)',
        lessons: [],
      },
    ],
    enrollment: {
      enabled: false,
      trackProgress: true,
    },
  },
  {
    id: 'demo-igcse-201',
    slug: 'igcse-coordinated-sciences',
    title: 'IGCSE Sciences: Core Concepts in Biology, Chemistry & Physics',
    category: 'GED/IGCSE',
    difficulty: 'Intermediate',
    duration: '12 weeks (5 hrs/week)',
    shortDescription:
      'Review key scientific principles, experimental design, and structured exam-style questions across the IGCSE syllabus.',
    fullDescription:
      'An intermediate sample course organizing core IGCSE Biology, Chemistry, and Physics topics into clear weekly study units with structured conceptual reviews.',
    isDemo: true,
    status: 'demo',
    thumbnail: {
      code: 'IGCSE 201',
      label: 'GED / IGCSE',
      accent: 'slate',
    },
    instructor: {
      id: 'demo-inst-8',
      name: 'Sample Instructor — Dr. Nadia Rahman',
      role: 'Secondary Science Education (Demo)',
      bio: null,
      isDemo: true,
    },
    sections: [
      {
        id: 'sec-1',
        title: 'Module 1: Cell Biology, Atomic Structure & Forces (Planned)',
        lessons: [],
      },
      {
        id: 'sec-2',
        title: 'Module 2: Data Interpretation & Structured Exam Responses (Planned)',
        lessons: [],
      },
    ],
    enrollment: {
      enabled: false,
      trackProgress: true,
    },
  },
  {
    id: 'demo-igcse-301',
    slug: 'igcse-extended-mathematics-exam-prep',
    title: 'IGCSE Extended Mathematics: Calculus Intro, Vectors & Past-Paper Mastery',
    category: 'GED/IGCSE',
    difficulty: 'Advanced',
    duration: '10 weeks (5 hrs/week)',
    shortDescription:
      'Tackle extended-tier IGCSE topics including trigonometry, matrices, vectors, and multi-step exam problem solving.',
    fullDescription:
      'An advanced sample exam-preparation course tailored for students aiming for top grades in IGCSE Extended Mathematics through structured multi-step problem breakdowns.',
    isDemo: true,
    status: 'demo',
    thumbnail: {
      code: 'IGCSE 301',
      label: 'GED / IGCSE',
      accent: 'steel',
    },
    instructor: {
      id: 'demo-inst-9',
      name: 'Sample Instructor — Prof. Owen Hughes',
      role: 'IGCSE Mathematics Curriculum (Demo)',
      bio: null,
      isDemo: true,
    },
    sections: [
      {
        id: 'sec-1',
        title: 'Module 1: Functions, Trigonometry & Coordinate Geometry (Planned)',
        lessons: [],
      },
      {
        id: 'sec-2',
        title: 'Module 2: Vectors, Probability & Timed Paper Walkthroughs (Planned)',
        lessons: [],
      },
    ],
    enrollment: {
      enabled: false,
      trackProgress: true,
    },
  },
]
