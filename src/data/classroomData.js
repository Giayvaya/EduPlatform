/**
 * Online Classroom Demo Data Layer (Future-Ready for Supabase Integration)
 * ---------------------------------------------------------------------------
 * Reuses existing course metadata from `dashboardData.js` and `coursesData.js`
 * so course titles, categories, and instructors are not duplicated.
 *
 * All video URLs, chapters, lessons, and downloadable files are DEMO content.
 */

import { L, fillText } from '../lib/lang.js'
import { LESSON_MINUTES, findCourse, findExam } from './courses.js'
import { DEMO_COURSES } from './coursesData.js'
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

const CATALOG_LESSONS = [
  [
    {
      title: L('သင်တန်းမှ ကြိုဆိုပါတယ်', 'Welcome to the Course', '강좌를 시작하며'),
      minutes: 12,
      videoUrl: SAMPLE_VIDEO,
      description: L(
        '“{course}” သင်တန်းကို ကြိုဆိုပါတယ်။ သင်ခန်းစာတွေ ဘယ်လို စီစဉ်ထားလဲ၊ အပတ်စဉ် ဘယ်လို လေ့လာရင် အကျိုးအရှိဆုံးလဲဆိုတာ ပြောပြပါမယ်။',
        'Welcome to {course}. Learn how the syllabus is structured and how to get the most out of your weekly study plan.',
        '“{course}”에 오신 것을 환영합니다. 강의가 어떻게 짜여 있고 매주 어떻게 공부하면 좋은지 알려 드립니다.',
      ),
      objectives: [
        L('သင်တန်းရဲ့ အခန်းတွေနဲ့ ဒေါင်းလုဒ်လုပ်ရမယ့် ဖိုင်တွေကို ရှာတတ်ရန်', 'Navigate the course chapters and downloadable resources.', '강좌의 장과 내려받을 자료를 찾아봅니다.'),
        L('တစ်ပတ်စာ လေ့လာချိန်ကို လိုက်နာနိုင်လောက်အောင် သတ်မှတ်ရန်', 'Set a realistic weekly study schedule.', '지킬 수 있는 주간 학습 일정을 세웁니다.'),
      ],
    },
    {
      title: L('သင်တန်း အကျဉ်းနှင့် ရည်ရွယ်ချက်', 'Course Overview & Learning Objectives', '강좌 소개와 학습 목표'),
      minutes: 18,
      videoUrl: SAMPLE_VIDEO,
      objectives: [
        L('{category} အတွက် ဘယ်စွမ်းရည်တွေ လိုအပ်လဲဆိုတာ သိရှိရန်', 'Map out the key competencies for {category}.', '{category}에 필요한 핵심 능력을 정리합니다.'),
        L('သင်ခန်းစာ တိုးတက်မှုကို ဘယ်လို မှတ်တမ်းတင်လဲ နားလည်ရန်', 'Understand how progress is tracked across lessons.', '강의 진도가 어떻게 기록되는지 이해합니다.'),
      ],
    },
  ],
  [
    {
      title: L('အဓိက သဘောတရားများ', 'Core Concepts & Important Principles', '핵심 개념과 중요한 원리'),
      minutes: 28,
      videoUrl: SAMPLE_VIDEO,
      description: L(
        '“{course}” မှာ မသိမဖြစ် သိထားရမယ့် အခြေခံစည်းမျဉ်းနဲ့ သဘောတရားတွေကို သေချာလေ့လာပါမယ်။',
        'Dive into the foundational rules and academic principles at the heart of {course}.',
        '“{course}”의 바탕이 되는 규칙과 원리를 깊이 살펴봅니다.',
      ),
      objectives: [
        L('အဓိကသဘောတရားတွေကို ကိုယ့်စကားနဲ့ကိုယ် ပြန်ရှင်းပြနိုင်ရန်', 'Explain the core principles in your own words.', '핵심 원리를 내 말로 설명합니다.'),
        L('သင်ထားတဲ့ အခြေခံနည်းလမ်းတွေကို ဥပမာတွေမှာ အသုံးချရန်', 'Apply foundational methods to guided examples.', '기본 방법을 예제에 적용합니다.'),
      ],
    },
    {
      title: L('လက်တွေ့ ဥပမာများ', 'Practical Examples & Guided Walkthrough', '실전 예제와 단계별 풀이'),
      minutes: 32,
      videoUrl: SAMPLE_VIDEO,
      description: L(
        'လေ့ကျင့်ခန်းစာရွက်နဲ့ တွဲပြီး ဥပမာတွေကို တစ်ဆင့်ချင်း လုပ်ကြည့်ပါမယ်။ ကိုယ့်ကိုယ်ကိုယ် ပိုယုံကြည်လာပါလိမ့်မယ်။',
        'Step-by-step practice examples paired with the downloadable worksheet to build confidence.',
        '내려받은 활동지와 함께 예제를 한 단계씩 풀며 자신감을 키웁니다.',
      ),
      objectives: [
        L('လေ့ကျင့်ခန်းတွေကို ကိုယ်တိုင် ဖြေရှင်းနိုင်ရန်', 'Solve structured practice problems independently.', '연습 문제를 혼자 힘으로 풉니다.'),
        L('အဖြစ်များတဲ့ အမှားတွေကို သတိထားမိပြီး ပြင်တတ်ရန်', 'Recognize and correct common errors.', '자주 하는 실수를 찾아 고칩니다.'),
      ],
    },
  ],
  [
    {
      title: L('လက်တွေ့ အသုံးချခြင်းနှင့် နောက်ဆုံး ပြန်လှန်လေ့လာခြင်း', 'Real-World Applications & Final Review', '실생활 활용과 최종 복습'),
      minutes: 25,
      videoUrl: null,
      description: L(
        'ဒီသင်ခန်းစာမှာ ဗီဒီယို မပါပါ။ သင်ခန်းစာမှတ်စုကို ဒေါင်းလုဒ်လုပ်ပြီး ကိုယ်ပိုင်မှတ်စုနဲ့အတူ သင်ခဲ့သမျှကို ပြန်ချုပ်ကြည့်ပါ။',
        'Consolidate your learning using the downloadable study guide and personal notes panel. This demo lesson has no video.',
        '학습 노트를 내려받고 내 노트를 활용해 배운 내용을 정리하세요. 이 예시 강의에는 영상이 없습니다.',
      ),
      objectives: [
        L('အခန်း ၁ နဲ့ ၂ မှာ သင်ခဲ့တာတွေကို ပေါင်းစပ်နားလည်ရန်', 'Synthesize concepts from Chapters 1 and 2.', '1장과 2장에서 배운 개념을 하나로 엮습니다.'),
        L('ကိုယ်တိုင်စစ်ဆေးရမယ့် အချက်တွေကို အပြီးသတ်ရန်', 'Complete the final self-review checklist.', '마지막 자기 점검표를 완성합니다.'),
      ],
    },
  ],
]

/**
 * Build a 3-chapter demo curriculum for any catalog course from `DEMO_COURSES`.
 */
function buildChaptersForCatalogCourse(course, category) {
  let number = 0
  return toChapters(
    course,
    CATALOG_LESSONS.map((lessons) =>
      lessons.map((lesson) => ({
        ...named(lesson, { course: course.title, summary: course.fullDescription, category }),
        id: `${course.id}-l${(number += 1)}`,
      })),
    ),
  )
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

// Lookup helper that resolves an Enrolled Dashboard course, Catalog course, or Planned course slug
export function getClassroomCourseById(courseId) {
  const enrolled = ENROLLED_COURSES.find((item) => item.id === courseId)
  const course = enrolled ?? DEMO_COURSES.find((item) => item.id === courseId)
  if (course) {
    const category = CATEGORY_NAMES[course.category] ?? course.category
    return {
      id: course.id,
      code: enrolled ? course.code : course.thumbnail.code,
      title: course.title,
      category,
      instructorName: enrolled ? course.instructor : course.instructor.name,
      instructorRole: enrolled ? null : course.instructor.role,
      requiresPurchase: false,
      chapters: enrolled
        ? buildChaptersForEnrolledCourse(course, category)
        : buildChaptersForCatalogCourse(course, category),
      materials: MATERIALS,
    }
  }

  // Also support courses from src/data/courses.js (for purchased & free-preview access)
  const planned = findCourse(courseId)
  if (!planned) return null

  const examInfo = findExam(planned.exam)
  const category = examInfo ? examInfo.name : planned.code
  const chapters = planned.units.map((unit, uIdx) => ({
    id: `${planned.slug}-unit-${uIdx + 1}`,
    title: unit.title,
    lessons: unit.lessons.map((item, lIdx) => ({
      id: `${planned.slug}-u${uIdx + 1}-l${lIdx + 1}`,
      title: item.title,
      minutes: LESSON_MINUTES,
      preview: Boolean(item.preview),
      videoUrl: SAMPLE_VIDEO,
      description: planned.summary,
      objectives: [
        L(
          'သင်ခန်းစာရဲ့ အဓိကအချက်တွေကို နားလည်ပြီး လက်တွေ့လေ့ကျင့်ရန်',
          'Understand and practice the core concepts in this lesson.',
          '이 강의의 핵심 개념을 이해하고 연습합니다.',
        ),
      ],
    })),
  }))

  return {
    id: planned.slug,
    code: planned.code,
    title: planned.title,
    category,
    instructorName: 'MiriStudy',
    instructorRole: null,
    requiresPurchase: true,
    chapters,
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
