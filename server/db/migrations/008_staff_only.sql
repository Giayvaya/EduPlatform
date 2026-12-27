-- Teachers only provide recordings. Staff do the rest, so no teacher owns a lesson in production
-- and nobody is asked to send one again.
UPDATE submissions SET status = 'submitted' WHERE status = 'changes_requested';
ALTER TABLE submissions
  DROP instructor_id,
  DROP staff_note,
  DROP CONSTRAINT submissions_status_check,
  ADD CONSTRAINT submissions_status_check CHECK (status IN ('submitted', 'in_production', 'ready', 'published', 'unpublished'));

-- Teacher applications are limited in the same way as registering, and counted apart.
ALTER TABLE login_attempts
  DROP CONSTRAINT login_attempts_kind_check,
  ADD CONSTRAINT login_attempts_kind_check CHECK (kind IN ('login', 'register', 'apply'));
