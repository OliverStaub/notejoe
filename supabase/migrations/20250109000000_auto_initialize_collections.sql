-- Create a function to initialize collections for a new user
-- This runs with elevated privileges (SECURITY DEFINER) so it can bypass RLS
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
as $$
begin
  -- Create the 4 system collections for the new user
  -- Use explicit schema and handle errors gracefully
  insert into public.collections (name, user_id, collection_type, collection_key, display_order, is_expanded, created_at, updated_at)
  values
    ('Backlog', new.id, 'system', 'backlog', 0, true, now(), now()),
    ('This Sprint', new.id, 'system', 'this_sprint', 1, true, now(), now()),
    ('Success', new.id, 'system', 'success', 2, true, now(), now()),
    ('Activity', new.id, 'system', 'activity', 3, true, now(), now())
  on conflict (user_id, collection_key) do nothing;

  return new;
exception
  when others then
    -- Log error but don't fail the user creation
    raise warning 'Failed to create collections for user %: %', new.id, sqlerrm;
    return new;
end;
$$;

-- Grant necessary permissions
grant usage on schema public to postgres, anon, authenticated, service_role;
grant all on public.collections to postgres, service_role;
grant insert on public.collections to postgres, service_role;

-- Drop existing trigger if it exists
drop trigger if exists on_auth_user_created on auth.users;

-- Create a trigger that runs after a user is created in auth.users
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();
