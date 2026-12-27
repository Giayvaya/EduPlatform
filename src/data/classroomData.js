/**
 * Online Classroom Demo Data Layer (Future-Ready for Supabase Integration)
 * ---------------------------------------------------------------------------
 * Reuses existing course metadata from `dashboardData.js`
 * so course titles, categories, and instructors are not duplicated.
 *
 * All video URLs, chapters, lessons, and downloadable files are DEMO content.
 */

import { L, fillText } from '../lib/lang.js'
import { CATEGORY_NAMES, ENROLLED_COURSES } from './dashboardData.js'

export const CLASSROOM_STORAGE_KEYS = {
  // Shared with StudentDashboard so completing a lesson here updates the Dashboard too
  COMPLETED_LESSONS: 'eduplatform_demo_completed_lessons_v1',
  LESSON_NOTES: 'eduplatform_demo_lesson_notes_v1',
}

// The same short sample video for every lesson, in /public/resources/
const SAMPLE_VIDEO = 'resources/sample-lesson.mp4'

// Shared downloadable demo resources hosted in /public/resources/
const MATERIALS = [
  {
    name: L('သင်ခန်းစာ မှတ်စု', 'Chapter Study Notes', '단원 학습 노트'),
    fileName: 'study-notes-demo.pdf',
    fileType: 'PDF',
    fileSize: '1 KB',
  },
  {
    name: L('သင်ခန်းစာ ဆလိုက်', 'Lecture Presentation Slides', '강의 슬라이드'),
    fileName: 'lecture-slides-demo.html',
    fileType: L('ဆလိုက် (HTML)', 'Slides (HTML)', '슬라이드 (HTML)'),
    fileSize: '1.3 KB',
  },
  {
    name: L('လေ့ကျင့်ခန်း စာရွက်', 'Guided Practice Worksheet', '연습 활동지'),
    fileName: 'practice-worksheet-demo.txt',
    fileType: L('လေ့ကျင့်ခန်း (TXT)', 'Worksheet (TXT)', '활동지 (TXT)'),
    fileSize: '1 KB',
  },
  {
    name: L('ထပ်ဆောင်း ဖတ်စာ', 'Additional Reading Guide', '추가 읽기 자료'),
    fileName: 'additional-reading-demo.md',
    fileType: L('ဖတ်စာ (MD)', 'Reading (MD)', '읽기 자료 (MD)'),
    fileSize: '1 KB',
  },
].map((item) => ({ ...item, id: item.fileName, path: `resources/${item.fileName}` }))

const CHAPTERS = [
  L('အခန်း ၁ - မိတ်ဆက်', 'Chapter 1: Introduction', '1장: 들어가기'),
  L('အခန်း ၂ - အခြေခံများ', 'Chapter 2: Fundamentals', '2장: 기초'),
  L('အခန်း ၃ - ဆက်လက်လေ့လာရန်', 'Chapter 3: Advanced Learning', '3장: 심화 학습'),
]

/** Adds the course and lesson names to every text of a lesson. */
function named(lesson, values) {
  return {
    ...lesson,
    title: fillText(lesson.title, values),
    description: lesson.description ? fillText(lesson.description, values) : values.summary,
    objectives: lesson.objectives.map((item) => fillText(item, values)),
  }
}

const toChapters = (course, groups) =>
  groups
    .map((lessons, index) => ({
      id: `${course.id}-ch-${index + 1}`,
      title: CHAPTERS[index],
      lessons,
    }))
    .filter((chapter) => chapter.lessons.length > 0)

const ENROLLED_TEXT = [
  {
    description: L(
      '“{course}” သင်တန်းရဲ့ အဖွင့်သင်ခန်းစာပါ။ လေ့ကျင့်ခန်း မလုပ်ခင် အခြေခံသဘောတရားနဲ့ အရေးကြီးတဲ့ ဝေါဟာရတွေကို အရင်ကြည့်ထားပါ။',
      'Introductory demo lesson for {course}. Review the foundational framework and key terms before moving into guided practice.',
      '“{course}”의 첫 예시 강의입니다. 연습으로 넘어가기 전에 기본 틀과 핵심 용어를 먼저 살펴보세요.',
    ),
    objectives: [
      L('“{lesson}” မှာ ဘာတွေ သင်ရမလဲဆိုတာ သိရှိရန်', 'Understand the core scope of {lesson}.', '“{lesson}”에서 배우는 내용을 이해합니다.'),
      L('{category} သင်ခန်းစာတွေမှာ မကြာခဏ တွေ့ရမယ့် ဝေါဟာရတွေကို မှတ်မိရန်', 'Identify key terminology used across {category} coursework.', '{category} 수업에 자주 나오는 핵심 용어를 찾습니다.'),
      L('နောက်သင်ခန်းစာတွေအတွက် ကိုယ်ပိုင်မှတ်စု ပြင်ဆင်ထားရန်', 'Prepare your personal study notes for the upcoming modules.', '다음 단원을 위해 나만의 노트를 준비합니다.'),
    ],
  },
  {
    description: L(
      '“{course}” ရဲ့ အဓိကသဘောတရားတွေကို ဥပမာတွေနဲ့ တစ်ဆင့်ချင်း လေ့လာပါမယ်။ လေ့ကျင့်ခန်းစာရွက်ကို ဒေါင်းလုဒ်လုပ်ပြီး တစ်ပြိုင်တည်း လိုက်လုပ်ကြည့်ပါ။',
      'Core principles and structured walkthroughs for {course}. Follow along with the downloadable worksheet to reinforce each concept.',
      '“{course}”의 핵심 원리를 단계별로 풀어 봅니다. 활동지를 내려받아 함께 따라 하며 개념을 다지세요.',
    ),
    objectives: [
      L('“{lesson}” မှာ သင်ထားတဲ့ နည်းလမ်းတွေကို ကိုယ်တိုင် အသုံးချရန်', 'Apply core methods covered in {lesson}.', '“{lesson}”에서 배운 방법을 직접 써 봅니다.'),
      L('ဥပမာတွေကို တစ်ဆင့်ချင်း လိုက်တွက်၊ လိုက်ဖြေကြည့်ရန်', 'Work through structured examples step by step.', '예제를 한 단계씩 풀어 봅니다.'),
      L('မှားတတ်တဲ့နေရာတွေကို သိပြီး ကိုယ့်အဖြေကိုယ် ပြန်စစ်တတ်ရန်', 'Check common mistakes and self-review strategies.', '자주 하는 실수와 스스로 점검하는 방법을 확인합니다.'),
    ],
  },
  {
    description: L(
      'ရှေ့အခန်းတွေမှာ သင်ခဲ့တာတွေကို ပေါင်းစပ်ပြီး “{course}” ကို ပြန်လှန်လေ့လာပါမယ်။',
      'Upper-level synthesis and review for {course}, bringing together concepts from earlier chapters.',
      '앞 장에서 배운 개념을 모아 “{course}” 전체를 심화 복습합니다.',
    ),
    objectives: [
      L('အဆင့်များတဲ့ မေးခွန်းတွေမှာ သင်ထားသမျှကို ပေါင်းစပ် အသုံးချရန်', 'Combine core principles on multi-step practice prompts.', '여러 단계를 거치는 문제에 핵심 원리를 함께 적용합니다.'),
      L('မှတ်စုကို ပြန်ဖတ်ပြီး ဘယ်လောက် အဆင်သင့်ဖြစ်နေပြီလဲ စစ်ကြည့်ရန်', 'Evaluate your readiness using the downloadable study notes.', '학습 노트를 보며 얼마나 준비됐는지 확인합니다.'),
    ],
  },
]

const FINAL_REVIEW = {
  title: L('နောက်ဆုံး ပြန်လှန်လေ့လာခြင်းနှင့် စာမေးပွဲ မဖြေခင် စစ်ဆေးရန်', 'Final Review & Exam Readiness Checklist', '최종 복습과 시험 준비 점검표'),
  minutes: 20,
  // Intentionally null on the final review lesson to demonstrate graceful unavailable video handling
  videoUrl: null,
  description: L(
    'ဒီသင်ခန်းစာမှာ ဗီဒီယို မပါပါ။ သင်ခန်းစာမှတ်စုနဲ့ အောက်က ကိုယ်ပိုင်မှတ်စုကို သုံးပြီး အစအဆုံး ပြန်လေ့လာပါ။',
    'A structured text-and-worksheet final review lesson. Video recording is not attached for this demo lesson—use the study notes and personal notes panel below to complete your review.',
    '글과 활동지로 하는 최종 복습입니다. 이 예시 강의에는 영상이 없으니 학습 노트와 아래 내 노트로 복습을 마무리하세요.',
  ),
  objectives: [
    L('အခန်း ၃ ခန်းလုံးက သင်ခန်းစာတွေ ပြီးမပြီး ပြန်စစ်ရန်', 'Audit your completed lessons across all three chapters.', '세 장에서 완료한 강의를 점검합니다.'),
    L('လေ့ကျင့်ခန်းစာရွက်ကို ဒေါင်းလုဒ်လုပ်ပြီး ကိုယ်တိုင် ဖြေကြည့်ရန်', 'Download the practice worksheet and complete the self-check.', '연습 활동지를 내려받아 스스로 점검합니다.'),
    L('မမေ့သင့်တဲ့ အချက်တွေကို ကိုယ်ပိုင်မှတ်စုမှာ ရေးထားရန်', 'Record final review reminders in your personal lesson notes.', '마지막으로 기억할 내용을 내 노트에 적습니다.'),
  ],
}

const LESSON_TITLE = L('သင်ခန်းစာ {number} - {title}', 'Lesson {number}: {title}', '{number}강: {title}')
const BURMESE_NUMBERS = ['၁', '၂', '၃', '၄', '၅', '၆', '၇', '၈', '၉']

/**
 * Build a 3-chapter curriculum from an enrolled course's existing lessons
 * (preserving the exact lesson IDs used by StudentDashboard) plus additional
 * structured chapters so every classroom feels complete and consistent.
 */
function buildChaptersForEnrolledCourse(course, category) {
  const lessons = course.lessons.map((lesson, index) => {
    const number = { my: BURMESE_NUMBERS[index], en: index + 1, ko: index + 1 }
    return named(
      {
        id: lesson.id,
        title: fillText(LESSON_TITLE, { number, title: lesson.title }),
        minutes: lesson.minutes,
        videoUrl: SAMPLE_VIDEO,
        ...ENROLLED_TEXT[Math.min(2, Math.floor(index / 2))],
      },
      { course: course.title, lesson: lesson.title, category },
    )
  })

  return toChapters(course, [
    lessons.slice(0, 2),
    lessons.slice(2, 4),
    [...lessons.slice(4), { ...FINAL_REVIEW, id: `${course.id}-adv-review` }],
  ])
}

const isNote = (note) => typeof note?.id === 'string' && typeof note.content === 'string' && !Number.isNaN(Date.parse(note.updatedAt))

/** The visitor's notes in this browser, as { 'course::lesson': [note] }. Damaged ones are left out. */
export function loadLessonNotes() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(CLASSROOM_STORAGE_KEYS.LESSON_NOTES)) ?? {}
    return Object.fromEntries(Object.entries(saved).filter(([, notes]) => Array.isArray(notes)).map(([key, notes]) => [key, notes.filter(isNote)]))
  } catch {
    return {}
  }
}

export function clearLessonNotes() {
  try {
    window.localStorage.removeItem(CLASSROOM_STORAGE_KEYS.LESSON_NOTES)
  } catch {
    // Ignore storage errors in restricted browsing modes
  }
}

/** The classroom of one course of the example dashboard. */
export function getClassroomCourseById(courseId) {
  const course = ENROLLED_COURSES.find((item) => item.id === courseId)
  if (!course) return null

  const category = CATEGORY_NAMES[course.category] ?? course.category
  return {
    id: course.id,
    code: course.code,
    title: course.title,
    category,
    instructorName: course.instructor,
    chapters: buildChaptersForEnrolledCourse(course, category),
    materials: MATERIALS,
  }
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
