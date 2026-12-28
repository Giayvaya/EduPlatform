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
  // Shared with the dashboard, so completing a lesson here shows there too
  COMPLETED_LESSONS: 'eduplatform_demo_completed_lessons_v1',
  LESSON_NOTES: 'eduplatform_demo_lesson_notes_v1',
}

// The same short sample video for every lesson, in /public/resources/
const SAMPLE_VIDEO = 'resources/sample-lesson.mp4'

// Shared downloadable demo resources hosted in /public/resources/
const MATERIALS = [
  {
    name: L('သင်ခန်းစာ မှတ်စု', 'Study notes', '단원 학습 노트'),
    fileName: 'study-notes-demo.pdf',
    fileType: 'PDF',
    fileSize: '1 KB',
  },
  {
    name: L('သင်ခန်းစာ ဆလိုက်', 'Lesson slides', '강의 슬라이드'),
    fileName: 'lecture-slides-demo.html',
    fileType: L('ဆလိုက် (HTML)', 'Slides (HTML)', '슬라이드 (HTML)'),
    fileSize: '1.5 KB',
  },
  {
    name: L('လေ့ကျင့်ခန်း စာရွက်', 'Practice worksheet', '연습지'),
    fileName: 'practice-worksheet-demo.txt',
    fileType: L('လေ့ကျင့်ခန်း (TXT)', 'Worksheet (TXT)', '연습지 (TXT)'),
    fileSize: '1 KB',
  },
  {
    name: L('ထပ်ဆောင်း ဖတ်စာ', 'Extra reading', '추가 읽기 자료'),
    fileName: 'additional-reading-demo.md',
    fileType: L('ဖတ်စာ (MD)', 'Reading (MD)', '읽기 자료 (MD)'),
    fileSize: '1 KB',
  },
].map((item) => ({ ...item, id: item.fileName, path: `resources/${item.fileName}` }))

const CHAPTERS = [
  L('အခန်း ၁ - မိတ်ဆက်', 'Chapter 1: Introduction', '1장: 들어가기'),
  L('အခန်း ၂ - အခြေခံများ', 'Chapter 2: Fundamentals', '2장: 기초'),
  L('အခန်း ၃ - ဆက်လက်လေ့လာရန်', 'Chapter 3: Going further', '3장: 심화 학습'),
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
      'The opening lesson of “{course}”. Look over the basic ideas and key terms before you start practising.',
      '“{course}”의 첫 강의입니다. 연습을 시작하기 전에 기본 개념과 핵심 용어를 먼저 살펴보세요.',
    ),
    objectives: [
      L('“{lesson}” မှာ ဘာတွေ သင်ရမလဲဆိုတာ သိရှိရန်', 'Understand what “{lesson}” covers.', '“{lesson}”에서 배우는 내용을 이해합니다.'),
      L('{category} သင်ခန်းစာတွေမှာ မကြာခဏ တွေ့ရမယ့် ဝေါဟာရတွေကို မှတ်မိရန်', 'Learn the key terms used in {category} lessons.', '{category} 수업에 자주 나오는 핵심 용어를 익힙니다.'),
      L('နောက်သင်ခန်းစာတွေအတွက် ကိုယ်ပိုင်မှတ်စု ပြင်ဆင်ထားရန်', 'Start your own notes for the lessons ahead.', '다음 단원을 위해 나만의 노트를 준비합니다.'),
    ],
  },
  {
    description: L(
      '“{course}” ရဲ့ အဓိကသဘောတရားတွေကို ဥပမာတွေနဲ့ တစ်ဆင့်ချင်း လေ့လာပါမယ်။ လေ့ကျင့်ခန်းစာရွက်ကို ဒေါင်းလုဒ်လုပ်ပြီး တစ်ပြိုင်တည်း လိုက်လုပ်ကြည့်ပါ။',
      'Work through the main ideas of “{course}” step by step, with examples. Download the worksheet and follow along.',
      '“{course}”의 핵심 개념을 예시와 함께 단계별로 배웁니다. 연습지를 내려받아 함께 풀어 보세요.',
    ),
    objectives: [
      L('“{lesson}” မှာ သင်ထားတဲ့ နည်းလမ်းတွေကို ကိုယ်တိုင် အသုံးချရန်', 'Use the methods covered in “{lesson}”.', '“{lesson}”에서 배운 방법을 직접 써 봅니다.'),
      L('ဥပမာတွေကို တစ်ဆင့်ချင်း လိုက်တွက်၊ လိုက်ဖြေကြည့်ရန်', 'Work through the examples one step at a time.', '예제를 한 단계씩 풀어 봅니다.'),
      L('မှားတတ်တဲ့နေရာတွေကို သိပြီး ကိုယ့်အဖြေကိုယ် ပြန်စစ်တတ်ရန်', 'Spot common mistakes and check your own answers.', '자주 하는 실수와 스스로 점검하는 방법을 확인합니다.'),
    ],
  },
  {
    description: L(
      'ရှေ့အခန်းတွေမှာ သင်ခဲ့တာတွေကို ပေါင်းစပ်ပြီး “{course}” ကို ပြန်လှန်လေ့လာပါမယ်။',
      'Review “{course}” by bringing together what you learned in the earlier chapters.',
      '앞에서 배운 개념을 모아 “{course}” 전체를 복습합니다.',
    ),
    objectives: [
      L('အဆင့်ဆင့် စဉ်းစားရတဲ့ မေးခွန်းတွေမှာ သင်ထားသမျှကို ပေါင်းစပ် အသုံးချရန်', 'Combine what you’ve learned to answer multi-step questions.', '여러 단계를 거치는 문제에 핵심 원리를 함께 적용합니다.'),
      L('မှတ်စုကို ပြန်ဖတ်ပြီး ဘယ်လောက် အဆင်သင့်ဖြစ်နေပြီလဲ စစ်ကြည့်ရန်', 'Use the study notes to check how ready you are.', '학습 노트를 보며 얼마나 준비됐는지 확인합니다.'),
    ],
  },
]

const FINAL_REVIEW = {
  title: L('နောက်ဆုံး ပြန်လှန်လေ့လာခြင်းနဲ့ စာမေးပွဲမဖြေခင် စစ်ဆေးရန်', 'Final review and exam checklist', '최종 복습과 시험 준비 점검표'),
  minutes: 20,
  // Intentionally null on the final review lesson to demonstrate graceful unavailable video handling
  videoUrl: null,
  description: L(
    'ဒီသင်ခန်းစာမှာ ဗီဒီယို မပါပါဘူး။ သင်ခန်းစာ မှတ်စုနဲ့ အောက်က ကိုယ်ပိုင်မှတ်စုကို သုံးပြီး အစအဆုံး ပြန်လေ့လာပါ။',
    'This final review has no video. Use the study notes and your own notes below to go over everything once more.',
    '영상 없이 진행하는 최종 복습입니다. 학습 노트와 아래의 내 노트로 전체 내용을 다시 정리하세요.',
  ),
  objectives: [
    L('အခန်း ၃ ခန်းလုံးက သင်ခန်းစာတွေ ပြီးမပြီး ပြန်စစ်ရန်', 'Check that you’ve completed the lessons in all three chapters.', '세 장의 강의를 모두 마쳤는지 확인합니다.'),
    L('လေ့ကျင့်ခန်းစာရွက်ကို ဒေါင်းလုဒ်လုပ်ပြီး ကိုယ်တိုင် ဖြေကြည့်ရန်', 'Download the practice worksheet and test yourself.', '연습지를 내려받아 직접 풀어 봅니다.'),
    L('မမေ့သင့်တဲ့ အချက်တွေကို ကိုယ်ပိုင်မှတ်စုမှာ ရေးထားရန်', 'Write down anything you don’t want to forget in your notes.', '마지막으로 기억할 내용을 내 노트에 적습니다.'),
  ],
}

const LESSON_TITLE = L('သင်ခန်းစာ {number} - {title}', 'Lesson {number}: {title}', '{number}강: {title}')
const BURMESE_NUMBERS = ['၁', '၂', '၃', '၄', '၅', '၆', '၇', '၈', '၉']

/**
 * Build a 3-chapter curriculum from an enrolled course's existing lessons
 * (preserving the exact lesson IDs used by the dashboard) plus additional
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
      chapterTitle: chapter.title,
    })),
  )
}
