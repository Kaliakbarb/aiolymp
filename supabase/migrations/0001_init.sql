-- Profiles
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text not null,
  role text not null default 'student' check (role in ('student','judge','admin')),
  created_at timestamptz default now()
);

-- Contests
create table public.contests (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  created_by uuid references public.profiles(id),
  is_demo boolean default false,
  created_at timestamptz default now()
);

-- Problems
create table public.problems (
  id uuid primary key default gen_random_uuid(),
  contest_id uuid not null references public.contests(id) on delete cascade,
  title text not null,
  statement_md text not null,
  language text not null default 'python',
  time_limit_min int not null default 60,
  order_idx int not null default 0
);

-- Sessions
create table public.sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  problem_id uuid not null references public.problems(id) on delete cascade,
  started_at timestamptz default now(),
  finished_at timestamptz,
  status text not null default 'active' check (status in ('active','submitted','abandoned'))
);

-- Events
create table public.events (
  id bigserial primary key,
  session_id uuid not null references public.sessions(id) on delete cascade,
  ts bigint not null,
  type text not null check (type in
    ('keydown','keyup','paste','cut','copy','focus','blur','cursor_jump','model_change')),
  key text,
  delta_len int default 0,
  cursor_pos int,
  total_len int
);
create index events_session_ts on public.events(session_id, ts);

-- Snapshots
create table public.snapshots (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.sessions(id) on delete cascade,
  ts bigint not null,
  code text not null,
  v1_score numeric,
  v1_checked_at timestamptz
);
create index snapshots_session_ts on public.snapshots(session_id, ts);

-- Anomalies
create table public.anomalies (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.sessions(id) on delete cascade,
  ts bigint not null,
  kind text not null,
  severity numeric not null check (severity >= 0 and severity <= 1),
  level int not null check (level in (1,2,3)),
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);
create index anomalies_session on public.anomalies(session_id);

-- Results
create table public.results (
  session_id uuid primary key references public.sessions(id) on delete cascade,
  v1_final numeric,
  v2_final numeric not null,
  combined numeric not null,
  computed_at timestamptz default now()
);

-- Reviews
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.sessions(id) on delete cascade,
  judge_id uuid not null references public.profiles(id),
  verdict text not null check (verdict in ('clean','suspicious','cheating')),
  comment text,
  reviewed_at timestamptz default now()
);

-- Auto-create profile on signup
create function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', new.email),
          coalesce(new.raw_user_meta_data->>'role', 'student'));
  return new;
end; $$;

create trigger on_auth_user_created
  after insert on auth.users for each row execute function public.handle_new_user();

-- RLS
alter table public.profiles enable row level security;
alter table public.contests enable row level security;
alter table public.problems enable row level security;
alter table public.sessions enable row level security;
alter table public.events enable row level security;
alter table public.snapshots enable row level security;
alter table public.anomalies enable row level security;
alter table public.results enable row level security;
alter table public.reviews enable row level security;

create policy "profiles_select" on public.profiles for select to authenticated using (true);
create policy "profiles_update_own" on public.profiles for update to authenticated
  using (auth.uid() = id);

create policy "contests_select" on public.contests for select to authenticated using (true);
create policy "problems_select" on public.problems for select to authenticated using (true);

create policy "sessions_select_own_or_judge" on public.sessions for select to authenticated
  using (user_id = auth.uid() or exists (
    select 1 from public.profiles where id = auth.uid() and role in ('judge','admin')));
create policy "sessions_insert_own" on public.sessions for insert to authenticated
  with check (user_id = auth.uid());
create policy "sessions_update_own" on public.sessions for update to authenticated
  using (user_id = auth.uid());

create policy "events_select" on public.events for select to authenticated
  using (exists (select 1 from public.sessions s where s.id = session_id
    and (s.user_id = auth.uid() or exists (
      select 1 from public.profiles where id = auth.uid() and role in ('judge','admin')))));
create policy "events_insert_own" on public.events for insert to authenticated
  with check (exists (select 1 from public.sessions s
    where s.id = session_id and s.user_id = auth.uid()));

create policy "snapshots_select" on public.snapshots for select to authenticated
  using (exists (select 1 from public.sessions s where s.id = session_id
    and (s.user_id = auth.uid() or exists (
      select 1 from public.profiles where id = auth.uid() and role in ('judge','admin')))));
create policy "snapshots_insert_own" on public.snapshots for insert to authenticated
  with check (exists (select 1 from public.sessions s
    where s.id = session_id and s.user_id = auth.uid()));

create policy "anomalies_select" on public.anomalies for select to authenticated
  using (exists (select 1 from public.sessions s where s.id = session_id
    and (s.user_id = auth.uid() or exists (
      select 1 from public.profiles where id = auth.uid() and role in ('judge','admin')))));

create policy "results_select" on public.results for select to authenticated
  using (exists (select 1 from public.sessions s where s.id = session_id
    and (s.user_id = auth.uid() or exists (
      select 1 from public.profiles where id = auth.uid() and role in ('judge','admin')))));

create policy "reviews_judge" on public.reviews for all to authenticated
  using (exists (select 1 from public.profiles where id = auth.uid()
    and role in ('judge','admin')));
