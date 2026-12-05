-- Online MCQ Tests & Auto-Grading (Student Mode)
CREATE TABLE IF NOT EXISTS public.online_tests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  share_code TEXT UNIQUE NOT NULL,
  client_id TEXT NOT NULL,
  title TEXT NOT NULL,
  institution TEXT NOT NULL DEFAULT '',
  subject TEXT NOT NULL DEFAULT 'General',
  class_name TEXT NOT NULL DEFAULT '',
  syllabus TEXT NOT NULL DEFAULT '',
  language_mode TEXT NOT NULL DEFAULT 'Bilingual' CHECK (language_mode IN ('Bilingual', 'English', 'Urdu')),
  time_limit_minutes INTEGER NOT NULL DEFAULT 15,
  passing_percentage INTEGER NOT NULL DEFAULT 40,
  shuffle_questions BOOLEAN NOT NULL DEFAULT FALSE,
  show_instant_result BOOLEAN NOT NULL DEFAULT TRUE,
  require_roll_no BOOLEAN NOT NULL DEFAULT TRUE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'closed')),
  questions JSONB NOT NULL DEFAULT '[]'::jsonb,
  total_marks INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_online_tests_client
  ON public.online_tests(client_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_online_tests_code
  ON public.online_tests(share_code);

CREATE TABLE IF NOT EXISTS public.online_test_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  test_id UUID NOT NULL REFERENCES public.online_tests(id) ON DELETE CASCADE,
  share_code TEXT NOT NULL,
  student_name TEXT NOT NULL,
  roll_no TEXT NOT NULL DEFAULT '',
  section TEXT NOT NULL DEFAULT '',
  answers JSONB NOT NULL DEFAULT '{}'::jsonb,
  score INTEGER NOT NULL DEFAULT 0,
  total_marks INTEGER NOT NULL DEFAULT 0,
  correct_count INTEGER NOT NULL DEFAULT 0,
  wrong_count INTEGER NOT NULL DEFAULT 0,
  unanswered_count INTEGER NOT NULL DEFAULT 0,
  percentage NUMERIC(5,2) NOT NULL DEFAULT 0,
  passed BOOLEAN NOT NULL DEFAULT FALSE,
  time_taken_seconds INTEGER NOT NULL DEFAULT 0,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_online_test_attempts_test
  ON public.online_test_attempts(test_id, submitted_at DESC);
