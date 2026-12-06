-- WhatsApp Paper Sharing (Read-Only Preview & 1-Click Clone)
CREATE TABLE IF NOT EXISTS public.shared_papers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  share_code TEXT UNIQUE NOT NULL,
  client_id TEXT NOT NULL,
  shared_by_name TEXT NOT NULL DEFAULT 'Educator',
  title TEXT NOT NULL,
  institution TEXT NOT NULL DEFAULT '',
  subject TEXT NOT NULL DEFAULT 'General',
  class_name TEXT NOT NULL DEFAULT '',
  syllabus TEXT NOT NULL DEFAULT '',
  language_mode TEXT NOT NULL DEFAULT 'Bilingual' CHECK (language_mode IN ('Bilingual', 'English', 'Urdu')),
  header_style TEXT NOT NULL DEFAULT 'style1' CHECK (header_style IN ('style1', 'style2')),
  time_duration TEXT NOT NULL DEFAULT '2:00 hrs',
  total_marks INTEGER NOT NULL DEFAULT 0,
  paper_version TEXT NOT NULL DEFAULT 'A',
  questions JSONB NOT NULL DEFAULT '[]'::jsonb,
  board_blueprint JSONB,
  allow_clone BOOLEAN NOT NULL DEFAULT TRUE,
  views_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_shared_papers_code
  ON public.shared_papers(share_code);

CREATE INDEX IF NOT EXISTS idx_shared_papers_client
  ON public.shared_papers(client_id, created_at DESC);
