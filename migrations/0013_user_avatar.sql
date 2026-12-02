-- The Google profile picture URL, saved each time someone signs in with Google (shown in the admin sidebar).
ALTER TABLE users ADD COLUMN avatar_url TEXT;
