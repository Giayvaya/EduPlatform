import { useEffect } from 'react'
import Hero from '../components/Hero'
import FeaturedCourses from '../components/FeaturedCourses'
import Categories from '../components/Categories'
import WhyChoose from '../components/WhyChoose'
import { useCourseList } from '../lib/courseList'

/** `section` is { id } of the part to show. It is found again once the courses have come, because they move it. */
export default function HomePage({ section }) {
  const list = useCourseList()
  const { ready } = list
  useEffect(() => {
    if (!section) return
    const timer = setTimeout(() => document.getElementById(section.id)?.scrollIntoView(), 40)
    return () => clearTimeout(timer)
  }, [section, ready])
  return (
    <>
      <Hero list={list} />
      <FeaturedCourses list={list} />
      <Categories list={list} />
      <WhyChoose />
    </>
  )
}
