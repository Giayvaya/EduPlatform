/** The choices of the course filters. The courses are in courses.js and the database. */
import { findLevel } from './courses.js'

export const COURSE_CATEGORIES = ['Korean', 'IELTS', 'GED/IGCSE']

export const DIFFICULTY_LEVELS = ['Beginner', 'Intermediate', 'Advanced']

// The filters use the English words. This is how they are shown.
export const DIFFICULTY_NAMES = Object.fromEntries(
  DIFFICULTY_LEVELS.map((level) => [level, findLevel(level.toLowerCase()).name]),
)
