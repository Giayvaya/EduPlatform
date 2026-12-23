-- EduPlatform database.
-- Four areas, kept apart: accounts, recruitment, production, published.
-- Passwords and tokens are stored only as one-way hashes.

-- ---------------------------------------------------------------- accounts

CREATE TABLE users (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  phone         text NOT NULL UNIQUE CHECK (phone ~ '^\+[0-9]{8,15}$'),
  display_name  text NOT NULL CHECK (length(display_name) BETWEEN 1 AND 80),
  role          text NOT NULL CHECK (role IN ('student', 'instructor', 'staff', 'admin')),
  password_hash text NOT NULL CHECK (password_hash LIKE 'scrypt$%'),
  active        boolean NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT now(),
  last_login_at timestamptz
);

-- One-time links. They create an account, or reset the password of `user_id`.
CREATE TABLE invites (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token_hash     text NOT NULL UNIQUE,
  purpose        text NOT NULL CHECK (purpose IN ('join', 'reset')),
  role           text NOT NULL CHECK (role IN ('student', 'instructor', 'staff', 'admin')),
  phone          text NOT NULL,
  display_name   text NOT NULL,
  user_id        uuid REFERENCES users (id) ON DELETE CASCADE,
  application_id uuid,
  course_slug    text,
  created_by     uuid REFERENCES users (id) ON DELETE SET NULL,
  created_at     timestamptz NOT NULL DEFAULT now(),
  expires_at     timestamptz NOT NULL,
  used_at        timestamptz,
  CHECK (purpose = 'join' OR user_id IS NOT NULL)
);

CREATE TABLE sessions (
  token_hash text PRIMARY KEY,
  user_id    uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL
);
CREATE INDEX sessions_user ON sessions (user_id);

-- Every sign-in attempt. Phone and address are keyed hashes, not readable values.
CREATE TABLE login_attempts (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  phone_key  text NOT NULL,
  address_key text NOT NULL,
  user_id    uuid REFERENCES users (id) ON DELETE SET NULL,
  succeeded  boolean NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX login_attempts_phone ON login_attempts (phone_key, created_at);
CREATE INDEX login_attempts_address ON login_attempts (address_key, created_at);

-- ------------------------------------------------------------- recruitment

CREATE TABLE applications (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text NOT NULL CHECK (length(name) BETWEEN 1 AND 80),
  phone       text NOT NULL,
  exam        text NOT NULL CHECK (exam IN ('korean', 'ielts', 'ged', 'igcse')),
  experience  text NOT NULL CHECK (length(experience) BETWEEN 1 AND 4000),
  sample_url  text,
  status      text NOT NULL DEFAULT 'new'
              CHECK (status IN ('new', 'reviewing', 'approved', 'rejected')),
  staff_note  text NOT NULL DEFAULT '',
  created_at  timestamptz NOT NULL DEFAULT now(),
  reviewed_by uuid REFERENCES users (id) ON DELETE SET NULL,
  reviewed_at timestamptz
);

ALTER TABLE invites
  ADD FOREIGN KEY (application_id) REFERENCES applications (id) ON DELETE SET NULL;

CREATE TABLE instructors (
  user_id        uuid PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
  application_id uuid REFERENCES applications (id) ON DELETE SET NULL,
  terms_version  text NOT NULL,
  terms_agreed_at timestamptz NOT NULL DEFAULT now()
);

-- -------------------------------------------------------------- production

CREATE TABLE courses (
  slug     text PRIMARY KEY,
  exam     text NOT NULL CHECK (exam IN ('korean', 'ielts', 'ged', 'igcse')),
  title_my text NOT NULL,
  title_en text NOT NULL,
  title_ko text NOT NULL
);

INSERT INTO courses (slug, exam, title_my, title_en, title_ko) VALUES
  ('korean-basics', 'korean', 'ကိုရီးယားစာ အခြေခံ', 'Korean Basics', '한국어 기초'),
  ('topik-1', 'korean', 'TOPIK I ပြင်ဆင်ရေး', 'TOPIK I Preparation', 'TOPIK I 대비'),
  ('eps-topik', 'korean', 'EPS-TOPIK ပြင်ဆင်ရေး', 'EPS-TOPIK Preparation', 'EPS-TOPIK 대비'),
  ('ielts-academic', 'ielts', 'IELTS Academic အခြေခံ', 'IELTS Academic Foundations', 'IELTS Academic 기초'),
  ('ged-math', 'ged', 'GED သင်္ချာ', 'GED Mathematical Reasoning', 'GED 수학'),
  ('igcse-maths-0580', 'igcse', 'Cambridge IGCSE သင်္ချာ (0580)', 'Cambridge IGCSE Mathematics (0580)', 'Cambridge IGCSE 수학 (0580)');

ALTER TABLE invites ADD FOREIGN KEY (course_slug) REFERENCES courses (slug);

CREATE TABLE submissions (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instructor_id    uuid NOT NULL REFERENCES users (id),
  course_slug      text NOT NULL REFERENCES courses (slug),
  title            text NOT NULL CHECK (length(title) BETWEEN 1 AND 160),
  transcript       text NOT NULL,
  video_link       text,
  rights_confirmed boolean NOT NULL CHECK (rights_confirmed),
  status           text NOT NULL DEFAULT 'submitted'
                   CHECK (status IN ('submitted', 'changes_requested', 'in_production',
                                     'ready', 'published', 'unpublished')),
  staff_note       text NOT NULL DEFAULT '',
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX submissions_instructor ON submissions (instructor_id);
CREATE INDEX submissions_status ON submissions (status);

-- Where each file is, never the file itself. `area` is the storage folder.
CREATE TABLE files (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  area          text NOT NULL CHECK (area IN ('raw-video', 'published-video', 'materials')),
  submission_id uuid NOT NULL REFERENCES submissions (id) ON DELETE CASCADE,
  original_name text NOT NULL,
  mime          text NOT NULL,
  bytes         bigint NOT NULL CHECK (bytes > 0),
  sha256        text NOT NULL,
  uploaded_by   uuid REFERENCES users (id) ON DELETE SET NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX files_submission ON files (submission_id, area, created_at);

-- Summary, handout, workbook and quiz. Editing adds a version and changes nothing old.
CREATE TABLE materials (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id uuid NOT NULL REFERENCES submissions (id) ON DELETE CASCADE,
  kind          text NOT NULL CHECK (kind IN ('summary', 'handout', 'workbook', 'quiz')),
  version       integer NOT NULL CHECK (version > 0),
  lang          text NOT NULL CHECK (lang IN ('my', 'en', 'ko')),
  status        text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'approved', 'rejected')),
  source        text NOT NULL CHECK (source IN ('ai', 'staff')),
  content       jsonb NOT NULL,
  warnings      jsonb NOT NULL DEFAULT '[]',
  created_by    uuid REFERENCES users (id) ON DELETE SET NULL,
  created_at    timestamptz NOT NULL DEFAULT now(),
  reviewed_by   uuid REFERENCES users (id) ON DELETE SET NULL,
  reviewed_at   timestamptz,
  pdf_file_id   uuid REFERENCES files (id) ON DELETE SET NULL,
  UNIQUE (submission_id, kind, version),
  -- Nothing becomes approved without a named moment of review.
  CHECK (status = 'draft' OR reviewed_at IS NOT NULL)
);

CREATE TABLE ai_runs (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id uuid NOT NULL REFERENCES submissions (id) ON DELETE CASCADE,
  kind          text NOT NULL,
  status        text NOT NULL CHECK (status IN ('running', 'done', 'failed')),
  model         text,
  error_code    text,
  input_tokens  integer,
  output_tokens integer,
  started_by    uuid REFERENCES users (id) ON DELETE SET NULL,
  started_at    timestamptz NOT NULL DEFAULT now(),
  finished_at   timestamptz
);
-- Stops two people paying for the same draft at the same time.
CREATE UNIQUE INDEX ai_runs_one_at_a_time ON ai_runs (submission_id, kind) WHERE status = 'running';

-- --------------------------------------------------------------- published

CREATE TABLE lessons (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id uuid NOT NULL UNIQUE REFERENCES submissions (id),
  course_slug   text NOT NULL REFERENCES courses (slug),
  title         text NOT NULL,
  position      integer NOT NULL DEFAULT 1 CHECK (position > 0),
  is_free       boolean NOT NULL DEFAULT false,
  live          boolean NOT NULL DEFAULT true,
  video_file_id uuid REFERENCES files (id),
  video_embed   text,
  published_at  timestamptz NOT NULL DEFAULT now(),
  published_by  uuid REFERENCES users (id) ON DELETE SET NULL,
  CHECK (video_file_id IS NOT NULL OR video_embed IS NOT NULL)
);
CREATE INDEX lessons_course ON lessons (course_slug, position);

CREATE TABLE enrollments (
  user_id     uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  course_slug text NOT NULL REFERENCES courses (slug),
  granted_by  uuid REFERENCES users (id) ON DELETE SET NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, course_slug)
);

CREATE TABLE quiz_attempts (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  lesson_id   uuid NOT NULL REFERENCES lessons (id) ON DELETE CASCADE,
  material_id uuid NOT NULL REFERENCES materials (id),
  answers     jsonb NOT NULL,
  score       integer NOT NULL,
  total       integer NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX quiz_attempts_user ON quiz_attempts (user_id, lesson_id);

-- ---------------------------------------------------------------- history

CREATE TABLE audit_log (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  actor_id   uuid REFERENCES users (id) ON DELETE SET NULL,
  action     text NOT NULL,
  target     text NOT NULL,
  detail     jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX audit_log_target ON audit_log (target, created_at);
