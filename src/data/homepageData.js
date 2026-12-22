// Structured content for the EduPlatform homepage.
// Keeping data separate makes it easy to update courses, categories, and copy.

export const NAV_LINKS = [
  { label: 'Courses', href: '#courses' },
  { label: 'Categories', href: '#categories' },
  { label: 'Why EduPlatform', href: '#why-choose' },
  { label: 'For Teachers', href: '#why-choose' },
]

export const POPULAR_SEARCHES = [
  'Data Science',
  'Web Development',
  'Academic Writing',
  'Calculus',
  'UX Design',
]

export const HERO_METRICS = [
  { value: '1,200+', label: 'Peer-reviewed courses' },
  { value: '85,000+', label: 'Active students worldwide' },
  { value: '340+', label: 'Faculty & expert instructors' },
]

export const FEATURED_COURSES = [
  {
    id: 'cs-101',
    code: 'CS 104',
    title: 'Foundations of Computer Science & Algorithms',
    category: 'Computer Science',
    instructor: 'Dr. Eleanor Vance',
    institution: 'Department of Computing',
    level: 'Beginner',
    duration: '10 weeks',
    rating: '4.9',
    students: '12,480',
    summary:
      'Build a rigorous foundation in problem solving, data structures, and algorithmic thinking with guided labs.',
  },
  {
    id: 'ds-202',
    code: 'DATA 210',
    title: 'Applied Statistics & Data Science with Python',
    category: 'Data Science',
    instructor: 'Prof. Marcus Chen',
    institution: 'School of Quantitative Studies',
    level: 'Intermediate',
    duration: '8 weeks',
    rating: '4.8',
    students: '9,320',
    summary:
      'Learn statistical inference, exploratory data analysis, and reproducible modeling using real academic datasets.',
  },
  {
    id: 'bus-115',
    code: 'ECON 115',
    title: 'Principles of Microeconomics & Global Markets',
    category: 'Business & Economics',
    instructor: 'Dr. Clara Lindqvist',
    institution: 'Faculty of Economics',
    level: 'Beginner',
    duration: '6 weeks',
    rating: '4.9',
    students: '7,840',
    summary:
      'Analyze market behavior, policy trade-offs, and strategic decision-making through contemporary case studies.',
  },
  {
    id: 'hum-108',
    code: 'WRIT 108',
    title: 'Academic Research & Critical Writing Seminar',
    category: 'Humanities',
    instructor: 'Prof. David Alverez',
    institution: 'Center for Academic Writing',
    level: 'All Levels',
    duration: '6 weeks',
    rating: '4.8',
    students: '6,150',
    summary:
      'Master structured argumentation, literature synthesis, and clear scholarly communication for university coursework.',
  },
  {
    id: 'math-201',
    code: 'MATH 201',
    title: 'Linear Algebra for Science & Engineering',
    category: 'Mathematics',
    instructor: 'Dr. Priya Ramanathan',
    institution: 'Department of Mathematics',
    level: 'Intermediate',
    duration: '12 weeks',
    rating: '4.9',
    students: '10,640',
    summary:
      'Explore vector spaces, matrices, eigenvalues, and their direct applications in physics and machine learning.',
  },
  {
    id: 'des-120',
    code: 'DES 120',
    title: 'Human-Centered Design & Information Architecture',
    category: 'Design & Media',
    instructor: 'Prof. Hannah Okafor',
    institution: 'School of Digital Design',
    level: 'Beginner',
    duration: '8 weeks',
    rating: '4.7',
    students: '5,490',
    summary:
      'Design accessible, research-backed digital interfaces with structured critique and portfolio-ready projects.',
  },
]

export const LEARNING_CATEGORIES = [
  {
    id: 'computer-science',
    name: 'Computer Science',
    courses: 214,
    description: 'Programming, systems, web development, and software architecture.',
    icon: 'code',
  },
  {
    id: 'data-science',
    name: 'Data Science',
    courses: 168,
    description: 'Statistics, machine learning, analytics, and research methods.',
    icon: 'chart',
  },
  {
    id: 'mathematics',
    name: 'Mathematics',
    courses: 142,
    description: 'Calculus, linear algebra, probability, and discrete mathematics.',
    icon: 'compass',
  },
  {
    id: 'business-economics',
    name: 'Business & Economics',
    courses: 185,
    description: 'Finance, organizational strategy, and global economic policy.',
    icon: 'briefcase',
  },
  {
    id: 'humanities',
    name: 'Humanities',
    courses: 129,
    description: 'Academic writing, history, ethics, and critical inquiry.',
    icon: 'book',
  },
  {
    id: 'design-media',
    name: 'Design & Media',
    courses: 96,
    description: 'UX research, typography, visual systems, and digital media.',
    icon: 'layers',
  },
]

export const WHY_CHOOSE_FEATURES = [
  {
    id: 'curriculum',
    icon: 'award',
    title: 'Academically Rigorous Curriculum',
    description:
      'Every course is authored and peer-reviewed by experienced university faculty and industry practitioners with clear learning outcomes.',
  },
  {
    id: 'students-teachers',
    icon: 'users',
    title: 'Built for Both Students & Teachers',
    description:
      'Students benefit from structured study paths and feedback, while educators get streamlined grading, syllabus tools, and cohort analytics.',
  },
  {
    id: 'flexible',
    icon: 'clock',
    title: 'Flexible, Structured Pacing',
    description:
      'Combine self-paced lectures with weekly seminars, downloadable readings, and milestone assessments that fit your schedule.',
  },
  {
    id: 'credentials',
    icon: 'shield',
    title: 'Verified Certificates & Transcripts',
    description:
      'Earn shareable, institution-grade completion records that document your coursework, projects, and mastery.',
  },
]

export const FOOTER_COLUMNS = [
  {
    heading: 'For Students',
    links: [
      { label: 'Course Catalog', href: '#courses' },
      { label: 'Learning Paths', href: '#categories' },
      { label: 'Verified Certificates', href: '#why-choose' },
      { label: 'Student Support', href: '#footer' },
    ],
  },
  {
    heading: 'For Teachers',
    links: [
      { label: 'Teach on EduPlatform', href: '#why-choose' },
      { label: 'Course Authoring Tools', href: '#why-choose' },
      { label: 'Academic Institutions', href: '#why-choose' },
      { label: 'Faculty Guidelines', href: '#footer' },
    ],
  },
  {
    heading: 'Organization',
    links: [
      { label: 'About EduPlatform', href: '#why-choose' },
      { label: 'Academic Standards', href: '#why-choose' },
      { label: 'Accessibility', href: '#footer' },
      { label: 'Contact Us', href: '#footer' },
    ],
  },
]
