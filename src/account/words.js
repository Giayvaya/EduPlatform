import { L } from '../lib/lang'

export const ROLES = {
  student: L('ကျောင်းသား', 'Student', '학생'),
  instructor: L('ဆရာ', 'Teacher', '선생님'),
  staff: L('ဝန်ထမ်း', 'Staff', '직원'),
  admin: L('စီမံခန့်ခွဲသူ', 'Admin', '관리자'),
}

/** How a person is addressed. */
export const NAMED = L('{name}', '{name}', '{name}님')

export const STATUS = {
  submitted: L('ရောက်ရှိပြီး', 'Received', '접수됨'),
  in_production: L('ပြုလုပ်နေဆဲ', 'In production', '제작 중'),
  ready: L('ထုတ်ဝေရန် အသင့်', 'Ready to publish', '공개 준비됨'),
  published: L('ထုတ်ဝေပြီး', 'Published', '공개 중'),
  unpublished: L('ထုတ်ဝေမှု ရပ်ထားပါတယ်', 'Taken down', '공개 중지'),
}

export const KINDS = [
  { id: 'summary', name: L('အနှစ်ချုပ်', 'Summary', '핵심 요약') },
  { id: 'handout', name: L('သင်ခန်းစာ စာရွက်', 'Handout', '강의 자료') },
  { id: 'workbook', name: L('လေ့ကျင့်ခန်းစာအုပ်', 'Workbook', '연습 문제') },
  { id: 'quiz', name: L('ဉာဏ်စမ်း', 'Quiz', '퀴즈') },
]

export const APPLICATION = {
  new: L('အသစ်', 'New', '새 지원'),
  reviewing: L('စစ်ဆေးဆဲ', 'Reviewing', '검토 중'),
  approved: L('လက်ခံပြီး', 'Approved', '승인'),
  rejected: L('လက်မခံပါ', 'Declined', '거절'),
}

// An empty text is left out, so the page falls back to English.
const words = (my, en, ko) => ({ en, ...(my && { my }), ...(ko && { ko }) })
export const courseTitle = (row) => words(row.title_my, row.title_en, row.title_ko)
export const lessonTitle = (row) => words(row.title_my, row.title, row.title_ko)

/** The files of a lesson. */
export const PDF_NAMES = {
  summary: L('အနှစ်ချုပ် PDF', 'Summary PDF', '요약 PDF'),
  handout: L('သင်ခန်းစာ စာရွက် PDF', 'Handout PDF', '강의 자료 PDF'),
  workbook: L('လေ့ကျင့်ခန်းစာအုပ် PDF', 'Workbook PDF', '연습 문제 PDF'),
}
