-- What the textbook was printed from: its language, title, lessons and materials. When that is no longer
-- the same, staff are told to print it again. Empty for a book from before this was kept.
ALTER TABLE course_books ADD contents text NOT NULL DEFAULT '';
