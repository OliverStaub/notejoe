-- Debug script for collection initialization issue
-- Run this in Supabase SQL Editor (http://localhost:54323)

-- 1. Check if the trigger exists
SELECT
  tgname as trigger_name,
  tgrelid::regclass as table_name,
  tgfoid::regproc as function_name
FROM pg_trigger
WHERE tgname = 'on_auth_user_created';

-- 2. Check if you have any collections
SELECT * FROM public.collections
WHERE user_id = auth.uid()
ORDER BY display_order;

-- 3. Check your user ID
SELECT auth.uid() as your_user_id;

-- 4. Manually create collections for your user (run this if you have no collections)
-- Replace 'YOUR_USER_ID' with the actual UUID from step 3

/*
INSERT INTO public.collections (name, user_id, collection_type, collection_key, display_order, is_expanded)
VALUES
  ('Backlog', auth.uid(), 'system', 'backlog', 0, true),
  ('This Sprint', auth.uid(), 'system', 'this_sprint', 1, true),
  ('Success', auth.uid(), 'system', 'success', 2, true),
  ('Activity', auth.uid(), 'system', 'activity', 3, true)
ON CONFLICT (user_id, collection_key) DO NOTHING
RETURNING *;
*/
