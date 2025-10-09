-- Run this in Supabase Studio SQL Editor (http://localhost:54323)
-- to see what collections you have

-- Check which user you're logged in as
SELECT
  auth.uid() as current_user_id,
  (SELECT email FROM auth.users WHERE id = auth.uid()) as email;

-- Show ALL your collections
SELECT
  id,
  name,
  collection_type,
  collection_key,
  display_order,
  is_expanded,
  created_at
FROM public.collections
WHERE user_id = auth.uid()
ORDER BY display_order;

-- Count by type
SELECT
  collection_type,
  COUNT(*) as count
FROM public.collections
WHERE user_id = auth.uid()
GROUP BY collection_type;
