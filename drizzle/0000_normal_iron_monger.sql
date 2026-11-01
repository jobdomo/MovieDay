-- NOTE: this project's tables were originally created with `drizzle-kit push` (no
-- migration history), so `drizzle-kit generate` produced a full baseline here.
-- Hand-edited to only include the real delta needed on top of the existing database:
ALTER TABLE "users" ADD COLUMN "last_streak_date" date;