-- Teachers, their curriculum, and everything a course page shows.
-- Only the company edits these. A teacher here is a profile, not an account:
-- teachers give us recordings and do nothing on the site.
-- In every group of three texts only English may be required. The others fall back to it.

CREATE TABLE teachers (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug        text NOT NULL UNIQUE,
  exam        text NOT NULL CHECK (exam IN ('korean', 'ielts', 'ged', 'igcse')),
  name_my     text NOT NULL DEFAULT '',
  name_en     text NOT NULL CHECK (name_en <> ''),
  name_ko     text NOT NULL DEFAULT '',
  headline_my text NOT NULL DEFAULT '',
  headline_en text NOT NULL DEFAULT '',
  headline_ko text NOT NULL DEFAULT '',
  about_my    text NOT NULL DEFAULT '',
  about_en    text NOT NULL DEFAULT '',
  about_ko    text NOT NULL DEFAULT '',
  -- Small, already reduced in the browser. Large files belong in storage.
  photo       bytea,
  -- Invented for a demonstration. The site says so, and `npm run samples` removes them.
  sample      boolean NOT NULL DEFAULT false,
  live        boolean NOT NULL DEFAULT false,
  position    integer NOT NULL DEFAULT 1 CHECK (position > 0),
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

-- The steps of one teacher's curriculum.
CREATE TABLE stages (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id uuid NOT NULL REFERENCES teachers (id) ON DELETE CASCADE,
  name_my    text NOT NULL DEFAULT '',
  name_en    text NOT NULL CHECK (name_en <> ''),
  name_ko    text NOT NULL DEFAULT '',
  note_my    text NOT NULL DEFAULT '',
  note_en    text NOT NULL DEFAULT '',
  note_ko    text NOT NULL DEFAULT '',
  position   integer NOT NULL DEFAULT 1 CHECK (position > 0),
  UNIQUE (id, teacher_id)
);
CREATE INDEX stages_teacher ON stages (teacher_id, position);

-- The six courses that exist already stay hidden until someone gives them a teacher.
ALTER TABLE courses
  ADD teacher_id  uuid,
  ADD stage_id    uuid,
  ADD intro_my    text NOT NULL DEFAULT '',
  ADD intro_en    text NOT NULL DEFAULT '',
  ADD intro_ko    text NOT NULL DEFAULT '',
  ADD audience_my text NOT NULL DEFAULT '',
  ADD audience_en text NOT NULL DEFAULT '',
  ADD audience_ko text NOT NULL DEFAULT '',
  -- One thing the student learns on each line.
  ADD goals_my    text NOT NULL DEFAULT '',
  ADD goals_en    text NOT NULL DEFAULT '',
  ADD goals_ko    text NOT NULL DEFAULT '',
  ADD level       text NOT NULL DEFAULT 'Beginner' CHECK (level IN ('Beginner', 'Intermediate', 'Advanced')),
  -- Days of access after buying. Empty means it is not decided yet.
  ADD days        integer CHECK (days > 0),
  -- Empty means the price is not decided yet. It is never shown as free.
  ADD price_mmk   integer CHECK (price_mmk > 0),
  -- The one language of the quiz, summary, test and textbook.
  ADD lang        text NOT NULL DEFAULT 'my' CHECK (lang IN ('my', 'en', 'ko')),
  ADD live        boolean NOT NULL DEFAULT false,
  ADD position    integer NOT NULL DEFAULT 1 CHECK (position > 0),
  -- A course can only be in a stage of its own teacher.
  ADD FOREIGN KEY (stage_id, teacher_id) REFERENCES stages (id, teacher_id),
  ADD CHECK ((stage_id IS NULL) = (teacher_id IS NULL)),
  ADD CHECK (NOT live OR stage_id IS NOT NULL);
CREATE INDEX courses_stage ON courses (stage_id, position);

-- Staff write the lesson list first and add the recordings later.
ALTER TABLE lessons
  ALTER submission_id DROP NOT NULL,
  DROP CONSTRAINT lessons_check,
  -- `title` is the English title, or the only one.
  ADD title_my     text NOT NULL DEFAULT '',
  ADD title_ko     text NOT NULL DEFAULT '',
  ADD minutes      integer CHECK (minutes > 0),
  ADD book_page    integer CHECK (book_page > 0),
  -- A short demonstration file that is part of the site itself.
  ADD sample_video text CHECK (sample_video ~ '^/samples/[a-z0-9-]+\.mp4$'),
  ADD CHECK (submission_id IS NULL OR video_file_id IS NOT NULL OR video_embed IS NOT NULL);
