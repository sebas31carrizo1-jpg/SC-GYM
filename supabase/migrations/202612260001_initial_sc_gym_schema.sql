-- SC-GYM initial schema. Applied to Supabase project igzapbvrlwdlsugsmnfh.
-- RLS is enabled on every public table; users can access only their own rows.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  height_cm numeric(5,2),
  goal_weight_kg numeric(5,2),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.body_metrics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  measured_at date not null default current_date,
  weight_kg numeric(5,2), waist_cm numeric(5,2), abdomen_cm numeric(5,2),
  chest_cm numeric(5,2), neck_cm numeric(5,2), arm_cm numeric(5,2), thigh_cm numeric(5,2),
  notes text, created_at timestamptz not null default now()
);
create index if not exists body_metrics_user_date_idx on public.body_metrics(user_id, measured_at desc);
create table if not exists public.workout_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  workout_date date not null default current_date,
  day_number smallint check (day_number between 1 and 7),
  title text not null default 'Entrenamiento',
  notes text, completed_at timestamptz, created_at timestamptz not null default now()
);
create index if not exists workout_sessions_user_date_idx on public.workout_sessions(user_id, workout_date desc);
create table if not exists public.exercise_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  session_id uuid references public.workout_sessions(id) on delete cascade,
  circuit text, exercise_name text not null, set_number smallint,
  reps integer, weight_kg numeric(6,2), rest_seconds integer,
  completed boolean not null default false, created_at timestamptz not null default now()
);
create index if not exists exercise_logs_user_session_idx on public.exercise_logs(user_id, session_id);
alter table public.profiles enable row level security;
alter table public.body_metrics enable row level security;
alter table public.workout_sessions enable row level security;
alter table public.exercise_logs enable row level security;
create policy "profiles_select_own" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "profiles_insert_own" on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
create policy "profiles_update_own" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "body_metrics_select_own" on public.body_metrics for select to authenticated using ((select auth.uid()) = user_id);
create policy "body_metrics_insert_own" on public.body_metrics for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "body_metrics_update_own" on public.body_metrics for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "body_metrics_delete_own" on public.body_metrics for delete to authenticated using ((select auth.uid()) = user_id);
create policy "workout_sessions_select_own" on public.workout_sessions for select to authenticated using ((select auth.uid()) = user_id);
create policy "workout_sessions_insert_own" on public.workout_sessions for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "workout_sessions_update_own" on public.workout_sessions for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "workout_sessions_delete_own" on public.workout_sessions for delete to authenticated using ((select auth.uid()) = user_id);
create policy "exercise_logs_select_own" on public.exercise_logs for select to authenticated using ((select auth.uid()) = user_id);
create policy "exercise_logs_insert_own" on public.exercise_logs for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "exercise_logs_update_own" on public.exercise_logs for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "exercise_logs_delete_own" on public.exercise_logs for delete to authenticated using ((select auth.uid()) = user_id);
grant select, insert, update, delete on public.profiles, public.body_metrics, public.workout_sessions, public.exercise_logs to authenticated;
