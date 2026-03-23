-- Media library registry
CREATE TABLE public.media_library (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  filename TEXT NOT NULL,
  path TEXT NOT NULL UNIQUE,
  folder TEXT NOT NULL DEFAULT '',
  alt_text TEXT NOT NULL DEFAULT '',
  mime_type TEXT NOT NULL DEFAULT '',
  file_size INTEGER NOT NULL DEFAULT 0,
  uploaded_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_media_library_folder ON public.media_library(folder);
CREATE INDEX idx_media_library_created ON public.media_library(created_at DESC);

-- RLS: admin only
ALTER TABLE public.media_library ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admin_only_media" ON public.media_library
  FOR ALL USING (
    (SELECT (auth.jwt()->'app_metadata'->>'role') = 'admin')
  );

-- Section duplication tracking
ALTER TABLE public.homepage_sections
  ADD COLUMN IF NOT EXISTS duplicated_from UUID
  REFERENCES public.homepage_sections(id) ON DELETE SET NULL;

-- Admin logs index for listing
CREATE INDEX IF NOT EXISTS idx_admin_logs_action ON public.admin_logs(action);
