-- An account is now an email address and a password. The phone number is only a way to reach someone.

-- Nothing is deleted, but an account from before cannot sign in any more: staff invite that person with a real address.
-- ".invalid" can never be one.
ALTER TABLE users ADD email text;
UPDATE users SET email = substr(phone, 2) || '@phone.invalid';
ALTER TABLE users
  ALTER email SET NOT NULL,
  ADD CONSTRAINT users_email_key UNIQUE (email),
  ADD CONSTRAINT users_email_check CHECK (email = lower(email) AND email ~ '^[^[:space:]@]+@[^[:space:]@]+$' AND length(email) <= 254),
  ALTER phone DROP NOT NULL,
  DROP CONSTRAINT users_phone_key,
  -- Also drops the rule that used it: every address is now checked with a code or a link.
  DROP phone_confirmed,
  ADD birth_date date,
  -- The student said that a parent or guardian agreed. Asked only below 18.
  ADD guardian_agreed boolean NOT NULL DEFAULT false;

ALTER TABLE invites ADD email text;
UPDATE invites SET email = substr(phone, 2) || '@phone.invalid';
ALTER TABLE invites
  ALTER email SET NOT NULL,
  ALTER phone DROP NOT NULL;

ALTER TABLE applications ADD email text;
UPDATE applications SET email = substr(phone, 2) || '@phone.invalid';
ALTER TABLE applications ALTER email SET NOT NULL;

ALTER TABLE login_attempts RENAME phone_key TO login_key;
ALTER INDEX login_attempts_phone RENAME TO login_attempts_login;
ALTER TABLE login_attempts
  DROP CONSTRAINT login_attempts_kind_check,
  ADD CONSTRAINT login_attempts_kind_check CHECK (kind IN ('login', 'register', 'apply', 'forgot'));

-- A code of 6 digits, sent by mail. `details` is the account that waits for it, with the password already hashed.
CREATE TABLE email_codes (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind       text NOT NULL CHECK (kind IN ('register', 'reset')),
  email      text NOT NULL,
  -- Keyed with the server's secret, because six digits alone are quickly guessed from a hash.
  code_hash  text NOT NULL,
  tries      int NOT NULL DEFAULT 0,
  sent       int NOT NULL DEFAULT 1,
  lang       text NOT NULL DEFAULT 'en',
  details    jsonb,
  -- Empty for a reset when nobody has this address. The answer to the visitor is the same.
  user_id    uuid REFERENCES users (id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  sent_at    timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  used_at    timestamptz
);
CREATE INDEX email_codes_email ON email_codes (email, created_at);
CREATE INDEX email_codes_created ON email_codes (created_at);
