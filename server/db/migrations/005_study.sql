-- The course test, questions and answers, the textbook, and what teachers may open.

-- One multiple-choice test for each course, written by staff.
CREATE TABLE exams (
  course_slug  text PRIMARY KEY REFERENCES courses (slug) ON DELETE CASCADE,
  content      jsonb NOT NULL,
  minutes      integer NOT NULL CHECK (minutes BETWEEN 1 AND 300),
  pass_percent integer NOT NULL CHECK (pass_percent BETWEEN 1 AND 100),
  live         boolean NOT NULL DEFAULT false,
  updated_at   timestamptz NOT NULL DEFAULT now(),
  updated_by   uuid REFERENCES users (id) ON DELETE SET NULL
);

-- The server keeps the clock. `content` is the test as it was when this student started.
CREATE TABLE exam_attempts (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  course_slug  text NOT NULL REFERENCES courses (slug) ON DELETE CASCADE,
  content      jsonb NOT NULL,
  pass_percent integer NOT NULL,
  answers      jsonb NOT NULL,
  started_at   timestamptz NOT NULL DEFAULT now(),
  ends_at      timestamptz NOT NULL,
  finished_at  timestamptz,
  score        integer,
  total        integer NOT NULL CHECK (total > 0),
  CHECK ((finished_at IS NULL) = (score IS NULL))
);
CREATE INDEX exam_attempts_user ON exam_attempts (user_id, course_slug, finished_at);
CREATE UNIQUE INDEX exam_attempts_one_open ON exam_attempts (user_id, course_slug) WHERE finished_at IS NULL;

-- Questions about a lesson. Everyone who has the course reads them.
CREATE TABLE questions (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id  uuid NOT NULL REFERENCES lessons (id) ON DELETE CASCADE,
  user_id    uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  body       text NOT NULL,
  hidden     boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  -- When the student last looked. A later answer is a new one.
  seen_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX questions_lesson ON questions (lesson_id, created_at);
CREATE INDEX questions_user ON questions (user_id, created_at);

CREATE TABLE answers (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id uuid NOT NULL REFERENCES questions (id) ON DELETE CASCADE,
  user_id     uuid REFERENCES users (id) ON DELETE SET NULL,
  -- Set when the teacher answered. Otherwise the answer is from the company.
  teacher_id  uuid REFERENCES teachers (id) ON DELETE SET NULL,
  body        text NOT NULL,
  hidden      boolean NOT NULL DEFAULT false,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX answers_question ON answers (question_id, created_at);

-- Both are off until staff switch them on for one person.
ALTER TABLE users ADD can_see_materials boolean NOT NULL DEFAULT false;
ALTER TABLE teachers
  ADD user_id    uuid UNIQUE REFERENCES users (id) ON DELETE SET NULL,
  ADD can_answer boolean NOT NULL DEFAULT false;

-- The students' textbook. The file is in the storage area for materials.
CREATE TABLE course_books (
  course_slug text PRIMARY KEY REFERENCES courses (slug) ON DELETE CASCADE,
  file_id     uuid NOT NULL,
  bytes       bigint NOT NULL CHECK (bytes > 0),
  made_at     timestamptz NOT NULL DEFAULT now(),
  made_by     uuid REFERENCES users (id) ON DELETE SET NULL
);
