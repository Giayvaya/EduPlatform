import './account.css'
import { ApplyPage, Guard, JoinPage, LoginPage } from './EntryPages'
import { LessonPage } from './ClassPage'
import { LearnPage, SampleStudentPage } from './LearnPage'
import { StaffPage } from './MakerPages'
import RegisterPage from './RegisterPage'
import StudioPage from './StudioPage'
import TestPage from './TestPage'
import WorkPage from './WorkPage'

const PAGES = {
  login: { page: LoginPage },
  register: { page: RegisterPage },
  join: { page: JoinPage },
  apply: { page: ApplyPage },
  lesson: { page: LessonPage },
  learn: { page: LearnPage, roles: ['student', 'instructor', 'staff', 'admin'] },
  test: { page: TestPage, roles: ['student', 'instructor', 'staff', 'admin'] },
  'sample-student': { page: SampleStudentPage },
  studio: { page: StudioPage, roles: ['instructor'] },
  staff: { page: StaffPage, roles: ['staff', 'admin'] },
  work: { page: WorkPage, roles: ['instructor', 'staff', 'admin'] },
}

/** Every account screen. Visitors download this file only when they open one. */
export default function AccountPages({ route }) {
  const { page: Page, roles } = PAGES[route.page]
  return roles ? (
    <Guard roles={roles}>
      <Page route={route} />
    </Guard>
  ) : (
    <Page route={route} />
  )
}
