import { useMemo } from 'react'
import { COURSES, countLessons, findCourse } from '../data/courses'
import { useApi } from './account'

/** A planned course in the shape of a course from the server, so one card can show both. */
const asCard = (course) => ({
  slug: course.slug,
  exam: course.exam,
  level: course.level[0].toUpperCase() + course.level.slice(1),
  title: course.title,
  intro: course.summary,
  stage: course.code,
  teacher: null,
  price: null,
  lessons: countLessons(course),
  planned: true,
})

/**
 * The one list of courses, used by the home page, the course list and the level check:
 * the courses on the site first, then the planned ones that are not there yet.
 * Without a database only the planned ones are left, and that is not an error.
 */
export function useCourseList() {
  const { data, error } = useApi('/catalogue')
  return useMemo(() => {
    const open = data?.courses ?? []
    const opened = (plan) => open.some((course) => [plan.slug, plan.openAs].includes(course.slug))
    const ready = Boolean(data || error)
    const courses = ready ? [...open, ...COURSES.filter((plan) => !opened(plan)).map(asCard)] : []
    return {
      ready,
      courses,
      teachers: data?.teachers ?? [],
      error: error?.code === 'not_open' ? null : error,
      /** Finds a planned course also when it is on the site under another address. */
      find: (slug) => courses.find((course) => [slug, findCourse(slug)?.openAs].includes(course.slug)),
    }
  }, [data, error])
}
