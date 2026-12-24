/**
 * Online Classroom Demo Data Layer (Future-Ready for Supabase Integration)
 * ---------------------------------------------------------------------------
 * Reuses existing course metadata from `dashboardData.js` and `coursesData.js`
 * so course titles, categories, and instructors are not duplicated.
 *
 * All video URLs, chapters, lessons, and downloadable files are DEMO content.
 */

import { DEMO_COURSES } from './coursesData'
import { ENROLLED_COURSES } from './dashboardData'

export const CLASSROOM_STORAGE_KEYS = {
  // Shared with StudentDashboard so completing a lesson here updates the Dashboard too
  COMPLETED_LESSONS: 'eduplatform_demo_completed_lessons_v1',
  LESSON_NOTES: 'eduplatform_demo_lesson_notes_v1',
}

// Publicly accessible sample MP4 videos for HTML5 <video> testing (demo only)
const SAMPLE_VIDEOS = {
  intro:
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
  fundamentals:
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
  practice:
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
  advanced:
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
}

// Shared downloadable demo resources hosted in /public/resources/
function getDefaultMaterials(courseCode) {
  return [
    {
      id: `${courseCode}-mat-1`,
      name: `${courseCode} — Chapter Study Notes`,
      fileName: 'study-notes-demo.pdf',
      fileType: 'PDF',
      fileSize: '1 KB',
      path: 'resources/study-notes-demo.pdf',
    },
    {
      id: `${courseCode}-mat-2`,
      name: `${courseCode} — Lecture Presentation Slides`,
      fileName: 'lecture-slides-demo.html',
      fileType: 'Slides (HTML)',
      fileSize: '1.3 KB',
      path: 'resources/lecture-slides-demo.html',
    },
    {
      id: `${courseCode}-mat-3`,
      name: `${courseCode} — Guided Practice Worksheet`,
      fileName: 'practice-worksheet-demo.txt',
      fileType: 'Worksheet (TXT)',
      fileSize: '1 KB',
      path: 'resources/practice-worksheet-demo.txt',
    },
    {
      id: `${courseCode}-mat-4`,
      name: `${courseCode} — Additional Reading Guide`,
      fileName: 'additional-reading-demo.md',
      fileType: 'Reading (MD)',
      fileSize: '1 KB',
      path: 'resources/additional-reading-demo.md',
    },
  ]
}

/**
 * Build a 3-chapter curriculum from an enrolled course's existing lessons
 * (preserving the exact lesson IDs used by StudentDashboard) plus additional
 * structured chapters so every classroom feels complete and consistent.
 */
function buildChaptersForEnrolledCourse(course) {
  const existing = course.lessons || []

  const introLessons = existing.slice(0, 2).map((lesson, idx) => ({
    id: lesson.id,
    title: lesson.title,
    duration: lesson.duration,
    videoUrl: idx === 0 ? SAMPLE_VIDEOS.intro : SAMPLE_VIDEOS.fundamentals,
    description: `Introductory demo lesson for ${course.title}. Review the foundational framework and key terms before moving into guided practice.`,
    objectives: [
      `Understand the core scope of ${lesson.title}.`,
      `Identify key terminology used across ${course.category} coursework.`,
      'Prepare your personal study notes for the upcoming modules.',
    ],
  }))

  const fundamentalsLessons = existing.slice(2, 4).map((lesson, idx) => ({
    id: lesson.id,
    title: lesson.title,
    duration: lesson.duration,
    videoUrl: idx === 0 ? SAMPLE_VIDEOS.practice : SAMPLE_VIDEOS.advanced,
    description: `Core principles and structured walkthroughs for ${course.title}. Follow along with the downloadable worksheet to reinforce each concept.`,
    objectives: [
      `Apply core methods covered in ${lesson.title}.`,
      'Work through structured examples step by step.',
      'Check common mistakes and self-review strategies.',
    ],
  }))

  const advancedExisting = existing.slice(4).map((lesson) => ({
    id: lesson.id,
    title: lesson.title,
    duration: lesson.duration,
    videoUrl: SAMPLE_VIDEOS.intro,
    description: `Upper-level synthesis and review for ${course.title}, bringing together concepts from earlier chapters.`,
    objectives: [
      'Combine core principles on multi-step practice prompts.',
      'Evaluate your readiness using the downloadable study notes.',
    ],
  }))

  const advancedLessons = [
    ...advancedExisting,
    {
      id: `${course.id}-adv-review`,
      title: 'Final Review & Exam Readiness Checklist',
      duration: '20 min',
      // Intentionally null on the final review lesson to demonstrate graceful unavailable video handling
      videoUrl: null,
      description:
        'A structured text-and-worksheet final review lesson. Video recording is not attached for this demo lesson—use the study notes and personal notes panel below to complete your review.',
      objectives: [
        'Audit your completed lessons across all three chapters.',
        'Download the practice worksheet and complete the self-check.',
        'Record final review reminders in your personal lesson notes.',
      ],
    },
  ]

  return [
    {
      id: `${course.id}-ch-1`,
      title: 'Chapter 1: Introduction',
      lessons: introLessons,
    },
    {
      id: `${course.id}-ch-2`,
      title: 'Chapter 2: Fundamentals',
      lessons: fundamentalsLessons,
    },
    {
      id: `${course.id}-ch-3`,
      title: 'Chapter 3: Advanced Learning',
      lessons: advancedLessons,
    },
  ].filter((chapter) => chapter.lessons.length > 0)
}

/**
 * Build a 3-chapter demo curriculum for any catalog course from `DEMO_COURSES`.
 */
function buildChaptersForCatalogCourse(course) {
  return [
    {
      id: `${course.id}-ch-1`,
      title: 'Chapter 1: Introduction',
      lessons: [
        {
          id: `${course.id}-l1`,
          title: 'Welcome to the Course',
          duration: '12 min',
          videoUrl: SAMPLE_VIDEOS.intro,
          description: `Welcome to ${course.title}. Learn how the syllabus is structured and how to get the most out of your weekly study plan.`,
          objectives: [
            'Navigate the course chapters and downloadable resources.',
            'Set a realistic weekly study schedule.',
          ],
        },
        {
          id: `${course.id}-l2`,
          title: 'Course Overview & Learning Objectives',
          duration: '18 min',
          videoUrl: SAMPLE_VIDEOS.fundamentals,
          description: course.fullDescription || course.shortDescription,
          objectives: [
            `Map out the key competencies for ${course.category}.`,
            'Understand how progress is tracked across lessons.',
          ],
        },
      ],
    },
    {
      id: `${course.id}-ch-2`,
      title: 'Chapter 2: Fundamentals',
      lessons: [
        {
          id: `${course.id}-l3`,
          title: 'Core Concepts & Important Principles',
          duration: '28 min',
          videoUrl: SAMPLE_VIDEOS.practice,
          description: `Dive into the foundational rules and academic principles at the heart of ${course.title}.`,
          objectives: [
            'Explain the core principles in your own words.',
            'Apply foundational methods to guided examples.',
          ],
        },
        {
          id: `${course.id}-l4`,
          title: 'Practical Examples & Guided Walkthrough',
          duration: '32 min',
          videoUrl: SAMPLE_VIDEOS.advanced,
          description:
            'Step-by-step practice examples paired with the downloadable worksheet to build confidence.',
          objectives: [
            'Solve structured practice problems independently.',
            'Recognize and correct common errors.',
          ],
        },
      ],
    },
    {
      id: `${course.id}-ch-3`,
      title: 'Chapter 3: Advanced Learning',
      lessons: [
        {
          id: `${course.id}-l5`,
          title: 'Real-World Applications & Final Review',
          duration: '25 min',
          videoUrl: null,
          description:
            'Consolidate your learning using the downloadable study guide and personal notes panel. (Demo lesson without a video source to demonstrate graceful fallback.)',
          objectives: [
            'Synthesize concepts from Chapters 1 and 2.',
            'Complete the final self-review checklist.',
          ],
        },
      ],
    },
  ]
}

// Lookup helper that resolves either an Enrolled Dashboard course or a Catalog course
export function getClassroomCourseById(courseId) {
  if (!courseId) return null

  const enrolledMatch = ENROLLED_COURSES.find((c) => c.id === courseId)
  if (enrolledMatch) {
    return {
      id: enrolledMatch.id,
      code: enrolledMatch.code,
      title: enrolledMatch.title,
      category: enrolledMatch.category,
      instructorName: enrolledMatch.instructor,
      instructorBio:
        'Demo curriculum facilitator on EduPlatform. Full instructor profiles will be connected in a future database update.',
      summary: enrolledMatch.summary,
      isDemo: true,
      chapters: buildChaptersForEnrolledCourse(enrolledMatch),
      materials: getDefaultMaterials(enrolledMatch.code),
    }
  }

  const catalogMatch = DEMO_COURSES.find((c) => c.id === courseId)
  if (catalogMatch) {
    return {
      id: catalogMatch.id,
      code: catalogMatch.thumbnail?.code || 'DEMO',
      title: catalogMatch.title,
      category: catalogMatch.category,
      instructorName: catalogMatch.instructor?.name || 'Sample Instructor',
      instructorBio: `${catalogMatch.instructor?.role || 'Demo Instructor'} — Sample profile for classroom preview.`,
      summary: catalogMatch.fullDescription || catalogMatch.shortDescription,
      isDemo: true,
      chapters: buildChaptersForCatalogCourse(catalogMatch),
      materials: getDefaultMaterials(catalogMatch.thumbnail?.code || 'DEMO'),
    }
  }

  return null
}

// Flatten all lessons in chapter order for Prev/Next navigation and progress calculation
export function getFlatLessons(course) {
  if (!course || !Array.isArray(course.chapters)) return []
  return course.chapters.flatMap((chapter) =>
    chapter.lessons.map((lesson) => ({
      ...lesson,
      chapterId: chapter.id,
      chapterTitle: chapter.title,
    })),
  )
}
