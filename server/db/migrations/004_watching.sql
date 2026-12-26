-- Buying a course and watching it: periods, purchases, progress, notes and devices.

-- An empty `ends_at` means no limit.
ALTER TABLE enrollments
  ADD starts_at timestamptz NOT NULL DEFAULT now(),
  ADD ends_at   timestamptz;

-- `pending` waits for the payment service. `paid` opened the course at that moment.
CREATE TABLE purchases (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  course_slug text NOT NULL REFERENCES courses (slug),
  -- As they were when the student pressed the button. Later changes do not touch them.
  amount_mmk  integer NOT NULL CHECK (amount_mmk >= 0),
  days        integer CHECK (days > 0),
  method      text NOT NULL,
  status      text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'cancelled')),
  created_at  timestamptz NOT NULL DEFAULT now(),
  paid_at     timestamptz,
  CHECK ((status = 'paid') = (paid_at IS NOT NULL))
);
CREATE INDEX purchases_user ON purchases (user_id, created_at);

CREATE TABLE lesson_progress (
  user_id    uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  lesson_id  uuid NOT NULL REFERENCES lessons (id) ON DELETE CASCADE,
  seconds    integer NOT NULL DEFAULT 0 CHECK (seconds >= 0),
  done       boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, lesson_id)
);

CREATE TABLE lesson_notes (
  user_id    uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  lesson_id  uuid NOT NULL REFERENCES lessons (id) ON DELETE CASCADE,
  body       text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, lesson_id)
);

-- One session is one device. `playing_at` is set on the one that may play now.
ALTER TABLE sessions
  ADD last_seen_at timestamptz NOT NULL DEFAULT now(),
  ADD playing_at   timestamptz;

-- Staff start the production of a listed lesson before it has a recording.
ALTER TABLE lessons DROP CONSTRAINT lessons_check;

-- A bought recording: staff do the work, and there is no teacher account behind it.
ALTER TABLE submissions ALTER instructor_id DROP NOT NULL;
