-- Fix the handle_new_user trigger to work with the partial unique index
-- The issue: ON CONFLICT can't use partial indexes (with WHERE clause)
-- Solution: Check for existence before inserting instead of using ON CONFLICT

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
as $$
begin
  -- Create the 4 system collections for the new user
  -- Only insert if they don't already exist

  -- Backlog
  IF NOT EXISTS (SELECT 1 FROM public.collections WHERE user_id = new.id AND collection_key = 'backlog') THEN
    INSERT INTO public.collections (name, user_id, collection_type, collection_key, display_order, is_expanded, created_at, updated_at)
    VALUES ('Backlog', new.id, 'system', 'backlog', 0, true, now(), now());
  END IF;

  -- This Sprint
  IF NOT EXISTS (SELECT 1 FROM public.collections WHERE user_id = new.id AND collection_key = 'this_sprint') THEN
    INSERT INTO public.collections (name, user_id, collection_type, collection_key, display_order, is_expanded, created_at, updated_at)
    VALUES ('This Sprint', new.id, 'system', 'this_sprint', 1, true, now(), now());
  END IF;

  -- Success
  IF NOT EXISTS (SELECT 1 FROM public.collections WHERE user_id = new.id AND collection_key = 'success') THEN
    INSERT INTO public.collections (name, user_id, collection_type, collection_key, display_order, is_expanded, created_at, updated_at)
    VALUES ('Success', new.id, 'system', 'success', 2, true, now(), now());
  END IF;

  -- Activity
  IF NOT EXISTS (SELECT 1 FROM public.collections WHERE user_id = new.id AND collection_key = 'activity') THEN
    INSERT INTO public.collections (name, user_id, collection_type, collection_key, display_order, is_expanded, created_at, updated_at)
    VALUES ('Activity', new.id, 'system', 'activity', 3, true, now(), now());
  END IF;

  return new;
exception
  when others then
    -- Log error but don't fail the user creation
    raise warning 'Failed to create collections for user %: %', new.id, sqlerrm;
    return new;
end;
$$;
