-- ============================================================
-- Migration: Add Christmas blog category to the live Supabase
-- blog_categories table (idempotent - safe to run multiple times).
--
-- HOW TO RUN:
--   1. Open your Supabase project dashboard.
--   2. Go to SQL Editor -> New Query.
--   3. Paste this entire file and click Run.
-- ============================================================

INSERT INTO public.blog_categories (name, slug, description, subtopics)
VALUES
(
  'Christmas',
  'christmas',
  'Heartfelt Christmas wishes, holiday card ideas, festive messages, and celebration guides for family, friends, and loved ones.',
  '["Christmas Wishes", "Christmas Cards", "Holiday Ideas", "Christmas Messages", "Family Celebrations"]'::jsonb
)
ON CONFLICT (slug) DO UPDATE SET
  name        = EXCLUDED.name,
  description = EXCLUDED.description,
  subtopics   = EXCLUDED.subtopics,
  updated_at  = timezone('utc'::text, now());

-- Verify the row was inserted / updated:
SELECT id, name, slug, jsonb_array_length(subtopics) AS subtopic_count, created_at
FROM public.blog_categories
WHERE slug = 'christmas';
