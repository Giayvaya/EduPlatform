import Hero from '../components/Hero'
import FeaturedCourses from '../components/FeaturedCourses'
import Categories from '../components/Categories'
import WhyChoose from '../components/WhyChoose'
import { useCourseList } from '../lib/courseList'

export default function HomePage() {
  const list = useCourseList()
  return (
    <>
      <Hero list={list} />
      <FeaturedCourses list={list} />
      <Categories list={list} />
      <WhyChoose />
    </>
  )
}
