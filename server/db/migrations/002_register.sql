-- Students can make an account themselves.

-- Nobody has checked the phone number of someone who registers alone. It counts as
-- confirmed once a link that staff sent to that person has been used.
ALTER TABLE users
  ADD phone_confirmed boolean NOT NULL DEFAULT true,
  -- The privacy notice this person agreed to. Invited people have none here.
  ADD privacy_version text,
  ADD privacy_agreed_at timestamptz,
  ADD CHECK ((privacy_version IS NULL) = (privacy_agreed_at IS NULL)),
  ADD CHECK (phone_confirmed OR privacy_version IS NOT NULL);

-- Registering is limited in the same way as signing in, but counted apart.
ALTER TABLE login_attempts
  ADD kind text NOT NULL DEFAULT 'login' CHECK (kind IN ('login', 'register'));
