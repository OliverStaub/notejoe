-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Enable Row Level Security
alter default privileges revoke execute on functions from public;

-- Tasks table
create table public.tasks (
  id uuid primary key default uuid_generate_v4(),
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  title varchar(255) not null,
  description varchar(1000),
  tags varchar(500),
  estimated_time integer not null check (estimated_time >= 1 and estimated_time <= 10080),
  state varchar(10) not null check (state in ('new', 'done')),
  deadline timestamptz not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  global_order bigint
);

-- Collections table
create table public.collections (
  id uuid primary key default uuid_generate_v4(),
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  name varchar(100) not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  parent_id uuid references public.collections(id) on delete cascade,
  collection_type varchar(10) not null check (collection_type in ('system', 'user')),
  collection_key varchar(20) check (collection_key in ('backlog', 'this_sprint', 'success', 'activity')),
  display_order integer check (display_order >= 0 and display_order <= 999999),
  color varchar(10),
  icon varchar(50),
  is_expanded boolean
);

-- Task collections junction table
create table public.task_collections (
  id uuid primary key default uuid_generate_v4(),
  created_at timestamptz default now() not null,
  task_id uuid references public.tasks(id) on delete cascade not null,
  collection_id uuid references public.collections(id) on delete cascade not null,
  display_order integer check (display_order >= 0 and display_order <= 999999),
  user_id uuid references auth.users(id) on delete cascade not null,
  added_at timestamptz,
  unique(task_id, collection_id)
);

-- Successes table
create table public.successes (
  id uuid primary key default uuid_generate_v4(),
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  title varchar(255) not null,
  tags varchar(500),
  success_date timestamptz not null,
  display_order integer check (display_order >= 0 and display_order <= 999999),
  user_id uuid references auth.users(id) on delete cascade not null
);

-- Notes table
create table public.notes (
  id uuid primary key default uuid_generate_v4(),
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  content varchar(2000) not null,
  user_id uuid references auth.users(id) on delete cascade not null
);

-- Note collections junction table
create table public.note_collections (
  id uuid primary key default uuid_generate_v4(),
  created_at timestamptz default now() not null,
  note_id uuid references public.notes(id) on delete cascade not null,
  collection_id uuid references public.collections(id) on delete cascade not null,
  display_order integer check (display_order >= 0 and display_order <= 999999),
  user_id uuid references auth.users(id) on delete cascade not null,
  added_at timestamptz,
  unique(note_id, collection_id)
);

-- Activities table
create table public.activities (
  id uuid primary key default uuid_generate_v4(),
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  title varchar(255) not null,
  description varchar(1000),
  location varchar(500),
  persons varchar(500),
  tags varchar(500),
  display_order integer check (display_order >= 0 and display_order <= 999999),
  user_id uuid references auth.users(id) on delete cascade not null
);

-- Activity plans table
create table public.activity_plans (
  id uuid primary key default uuid_generate_v4(),
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  activity_id uuid references public.activities(id) on delete cascade not null,
  planned_date timestamptz not null,
  user_id uuid references auth.users(id) on delete cascade not null
);

-- Indexes
create index idx_tasks_user_state on public.tasks(user_id, state);
create index idx_collections_user on public.collections(user_id);
create index idx_collections_parent on public.collections(parent_id);
create unique index idx_collections_user_key on public.collections(user_id, collection_key) where collection_key is not null;
create index idx_task_collections_collection_order on public.task_collections(collection_id, display_order);
create index idx_task_collections_user on public.task_collections(user_id);
create index idx_successes_user_date on public.successes(user_id, success_date);
create index idx_notes_user on public.notes(user_id);
create index idx_note_collections_collection_order on public.note_collections(collection_id, display_order);
create index idx_note_collections_user on public.note_collections(user_id);
create index idx_activities_user on public.activities(user_id);
create index idx_activity_plans_user_date on public.activity_plans(user_id, planned_date);
create index idx_activity_plans_activity on public.activity_plans(activity_id);

-- Row Level Security Policies

-- Tasks RLS
alter table public.tasks enable row level security;

create policy "Users can view their own tasks"
  on public.tasks for select
  using (auth.uid() = user_id);

create policy "Users can insert their own tasks"
  on public.tasks for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own tasks"
  on public.tasks for update
  using (auth.uid() = user_id);

create policy "Users can delete their own tasks"
  on public.tasks for delete
  using (auth.uid() = user_id);

-- Collections RLS
alter table public.collections enable row level security;

create policy "Users can view their own collections"
  on public.collections for select
  using (auth.uid() = user_id);

create policy "Users can insert their own collections"
  on public.collections for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own collections"
  on public.collections for update
  using (auth.uid() = user_id);

create policy "Users can delete their own collections"
  on public.collections for delete
  using (auth.uid() = user_id);

-- Task Collections RLS
alter table public.task_collections enable row level security;

create policy "Users can view their own task_collections"
  on public.task_collections for select
  using (auth.uid() = user_id);

create policy "Users can insert their own task_collections"
  on public.task_collections for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own task_collections"
  on public.task_collections for update
  using (auth.uid() = user_id);

create policy "Users can delete their own task_collections"
  on public.task_collections for delete
  using (auth.uid() = user_id);

-- Successes RLS
alter table public.successes enable row level security;

create policy "Users can view their own successes"
  on public.successes for select
  using (auth.uid() = user_id);

create policy "Users can insert their own successes"
  on public.successes for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own successes"
  on public.successes for update
  using (auth.uid() = user_id);

create policy "Users can delete their own successes"
  on public.successes for delete
  using (auth.uid() = user_id);

-- Notes RLS
alter table public.notes enable row level security;

create policy "Users can view their own notes"
  on public.notes for select
  using (auth.uid() = user_id);

create policy "Users can insert their own notes"
  on public.notes for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own notes"
  on public.notes for update
  using (auth.uid() = user_id);

create policy "Users can delete their own notes"
  on public.notes for delete
  using (auth.uid() = user_id);

-- Note Collections RLS
alter table public.note_collections enable row level security;

create policy "Users can view their own note_collections"
  on public.note_collections for select
  using (auth.uid() = user_id);

create policy "Users can insert their own note_collections"
  on public.note_collections for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own note_collections"
  on public.note_collections for update
  using (auth.uid() = user_id);

create policy "Users can delete their own note_collections"
  on public.note_collections for delete
  using (auth.uid() = user_id);

-- Activities RLS
alter table public.activities enable row level security;

create policy "Users can view their own activities"
  on public.activities for select
  using (auth.uid() = user_id);

create policy "Users can insert their own activities"
  on public.activities for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own activities"
  on public.activities for update
  using (auth.uid() = user_id);

create policy "Users can delete their own activities"
  on public.activities for delete
  using (auth.uid() = user_id);

-- Activity Plans RLS
alter table public.activity_plans enable row level security;

create policy "Users can view their own activity_plans"
  on public.activity_plans for select
  using (auth.uid() = user_id);

create policy "Users can insert their own activity_plans"
  on public.activity_plans for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own activity_plans"
  on public.activity_plans for update
  using (auth.uid() = user_id);

create policy "Users can delete their own activity_plans"
  on public.activity_plans for delete
  using (auth.uid() = user_id);

-- Function to update updated_at timestamp
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- Triggers for updated_at
create trigger set_updated_at
  before update on public.tasks
  for each row
  execute function public.handle_updated_at();

create trigger set_updated_at
  before update on public.collections
  for each row
  execute function public.handle_updated_at();

create trigger set_updated_at
  before update on public.successes
  for each row
  execute function public.handle_updated_at();

create trigger set_updated_at
  before update on public.notes
  for each row
  execute function public.handle_updated_at();

create trigger set_updated_at
  before update on public.activities
  for each row
  execute function public.handle_updated_at();

create trigger set_updated_at
  before update on public.activity_plans
  for each row
  execute function public.handle_updated_at();
