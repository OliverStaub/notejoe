-- Security Enhancements Migration
-- Adds additional security features and policies

-- Enable pgcrypto extension for encryption functions (if needed in the future)
create extension if not exists pgcrypto;

-- Add additional RLS policies for cross-table validation

-- Ensure tasks can only be added to user's own collections
create policy "Tasks can only be added to user's collections"
  on public.task_collections for insert
  with check (
    exists (
      select 1 from public.collections
      where collections.id = collection_id
      and collections.user_id = auth.uid()
    )
  );

-- Ensure notes can only be added to user's own collections
create policy "Notes can only be added to user's collections"
  on public.note_collections for insert
  with check (
    exists (
      select 1 from public.collections
      where collections.id = collection_id
      and collections.user_id = auth.uid()
    )
  );

-- Prevent system collections from being deleted
create policy "System collections cannot be deleted"
  on public.collections for delete
  using (
    auth.uid() = user_id
    and collection_type = 'user' -- Only user collections can be deleted
  );

-- Add function to validate email domains (example for future use)
create or replace function public.is_valid_email_domain(email text)
returns boolean as $$
begin
  -- Add your email domain validation logic here
  -- For example, only allow certain domains
  return email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$';
end;
$$ language plpgsql security definer;

-- Add function to audit sensitive operations (for future use)
create table if not exists public.audit_log (
  id uuid primary key default uuid_generate_v4(),
  created_at timestamptz default now() not null,
  user_id uuid references auth.users(id) on delete cascade,
  action text not null,
  table_name text not null,
  record_id uuid,
  old_data jsonb,
  new_data jsonb
);

-- Enable RLS on audit log
alter table public.audit_log enable row level security;

-- Only allow reading own audit logs (admins would need separate policy)
create policy "Users can view their own audit logs"
  on public.audit_log for select
  using (auth.uid() = user_id);

-- Function to log sensitive operations
create or replace function public.log_audit()
returns trigger as $$
begin
  insert into public.audit_log (
    user_id,
    action,
    table_name,
    record_id,
    old_data,
    new_data
  ) values (
    auth.uid(),
    TG_OP,
    TG_TABLE_NAME,
    coalesce(NEW.id, OLD.id),
    case when TG_OP = 'DELETE' or TG_OP = 'UPDATE' then to_jsonb(OLD) else null end,
    case when TG_OP = 'INSERT' or TG_OP = 'UPDATE' then to_jsonb(NEW) else null end
  );
  return NEW;
end;
$$ language plpgsql security definer;

-- Add audit triggers for sensitive tables (optional - comment out if not needed)
-- Uncomment these if you want to log all changes to these tables:

-- create trigger audit_tasks
--   after insert or update or delete on public.tasks
--   for each row execute function public.log_audit();

-- create trigger audit_collections
--   after insert or update or delete on public.collections
--   for each row execute function public.log_audit();

-- Add indexes for performance on user_id columns (already done in main migration, but ensuring)
create index if not exists idx_audit_log_user on public.audit_log(user_id, created_at desc);

-- Add check constraints for additional validation
alter table public.tasks
  add constraint check_title_length check (char_length(title) between 1 and 255),
  add constraint check_description_length check (
    description is null or char_length(description) <= 1000
  ),
  add constraint check_tags_length check (
    tags is null or char_length(tags) <= 500
  );

alter table public.collections
  add constraint check_collection_name_length check (char_length(name) between 1 and 100);

alter table public.notes
  add constraint check_note_content_length check (char_length(content) between 1 and 2000);

alter table public.activities
  add constraint check_activity_title_length check (char_length(title) between 1 and 255);

-- Add function to prevent SQL injection in dynamic queries (for future use)
create or replace function public.sanitize_sql_identifier(identifier text)
returns text as $$
begin
  -- Remove any non-alphanumeric characters except underscores
  return regexp_replace(identifier, '[^a-zA-Z0-9_]', '', 'g');
end;
$$ language plpgsql immutable;

-- Add rate limiting table (for tracking API usage - optional)
create table if not exists public.rate_limit (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null,
  action text not null,
  count integer default 1,
  window_start timestamptz default now() not null,
  unique(user_id, action, window_start)
);

alter table public.rate_limit enable row level security;

create policy "Users can view their own rate limits"
  on public.rate_limit for select
  using (auth.uid() = user_id);

-- Function to clean up old rate limit records
create or replace function public.cleanup_old_rate_limits()
returns void as $$
begin
  delete from public.rate_limit
  where window_start < now() - interval '1 hour';
end;
$$ language plpgsql security definer;

-- Add comments for documentation
comment on table public.audit_log is 'Audit log for tracking sensitive operations';
comment on table public.rate_limit is 'Rate limiting tracking table';
comment on function public.log_audit() is 'Trigger function to log data changes';
comment on function public.cleanup_old_rate_limits() is 'Cleanup function for old rate limit records';
