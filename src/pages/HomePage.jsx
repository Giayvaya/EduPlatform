import { useMemo, useState } from 'react'
import Hero from '../components/Hero'
import VideoLessons from '../components/VideoLessons'
import FeaturedCourses from '../components/FeaturedCourses'
import Categories from '../components/Categories'
import WhyChoose from '../components/WhyChoose'
import { FEATURED_COURSES, LEARNING_CATEGORIES } from '../data/homepageData'
import { matches } from '../lib/lang'

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')

  const filteredCourses = useMemo(() => {
    return FEATURED_COURSES.filter((course) => {
      const matchesCategory =
        !selectedCategory || course.category === selectedCategory

      const category = LEARNING_CATEGORIES.find((item) => item.id === course.category)
      const matchesSearch = matches(
        searchQuery,
        course.title,
        course.summary,
        course.instructor,
        category.name,
        category.description,
      )

      return matchesCategory && matchesSearch
    })
  }, [searchQuery, selectedCategory])

  const scrollToCourses = () => {
    const coursesSection = document.getElementById('courses')
    if (coursesSection) {
      coursesSection.scrollIntoView({ behavior: 'smooth' })
    }
  }

  const handleSelectCategory = (categoryId) => {
    setSelectedCategory((prev) => (prev === categoryId ? '' : categoryId))
    scrollToCourses()
  }

  // A popular topic searches every subject, also when one was chosen before.
  const handlePickTopic = (topic) => {
    setSearchQuery(topic)
    setSelectedCategory('')
    scrollToCourses()
  }

  const handleClearFilters = () => {
    setSearchQuery('')
    setSelectedCategory('')
  }

  return (
    <>
      <Hero
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchSubmit={scrollToCourses}
        onPickTopic={handlePickTopic}
      />
      <VideoLessons />
      <FeaturedCourses
        courses={filteredCourses}
        selectedCategory={selectedCategory}
        searchQuery={searchQuery}
        onClearFilters={handleClearFilters}
      />
      <Categories
        selectedCategory={selectedCategory}
        onSelectCategory={handleSelectCategory}
      />
      <WhyChoose />
    </>
  )
}
