import { useMemo, useState } from 'react'
import Hero from '../components/Hero'
import FeaturedCourses from '../components/FeaturedCourses'
import Categories from '../components/Categories'
import WhyChoose from '../components/WhyChoose'
import { FEATURED_COURSES } from '../data/homepageData'

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')

  const filteredCourses = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase()

    return FEATURED_COURSES.filter((course) => {
      const matchesCategory =
        !selectedCategory || course.category === selectedCategory

      const matchesSearch =
        !normalizedQuery ||
        course.title.toLowerCase().includes(normalizedQuery) ||
        course.category.toLowerCase().includes(normalizedQuery) ||
        course.instructor.toLowerCase().includes(normalizedQuery) ||
        course.summary.toLowerCase().includes(normalizedQuery)

      return matchesCategory && matchesSearch
    })
  }, [searchQuery, selectedCategory])

  const scrollToCourses = () => {
    const coursesSection = document.getElementById('courses')
    if (coursesSection) {
      coursesSection.scrollIntoView({ behavior: 'smooth' })
    }
  }

  const handleSelectCategory = (categoryName) => {
    setSelectedCategory((prev) => (prev === categoryName ? '' : categoryName))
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
      />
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
