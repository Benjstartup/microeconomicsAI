-- ============================================================
-- Migration 00001: Core Schema — Microeconomics Mastery
-- ============================================================

-- Extensions
create extension if not exists "uuid-ossp";

-- ============================================================
-- USER PROFILES (extends Supabase auth.users)
-- ============================================================
create table public.user_profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  display_name  text not null,
  created_at    timestamptz not null default now(),
  settings      jsonb not null default '{
    "dailyGoalMinutes": 45
  }'::jsonb
  -- settings keys: dailyGoalMinutes, preferredSessionTime, examDate (ISO)
);

alter table public.user_profiles enable row level security;

-- ============================================================
-- CONCEPTS
-- ============================================================
create table public.concepts (
  id                    uuid primary key default uuid_generate_v4(),
  slug                  text not null unique,
  name                  text not null,
  topic                 text not null,
  subtopic              text,
  week                  smallint not null,
  source_text           text,
  difficulty            smallint not null check (difficulty between 1 and 5),
  interference_level    text not null check (interference_level in ('low','medium','high')),
  graph_required        boolean not null default false,
  assessment_relevance  text not null check (assessment_relevance in ('low','medium','high','critical')),
  srs_priority          smallint not null default 5 check (srs_priority between 1 and 10),
  common_confusions     jsonb not null default '[]'::jsonb,
  summary               text not null default '',
  key_formulas          text[] not null default '{}',
  created_at            timestamptz not null default now()
);

-- Concepts are public read (no user filter), write is service-role only
alter table public.concepts enable row level security;
create policy "concepts_public_read" on public.concepts
  for select using (true);

-- ============================================================
-- PREREQUISITES (directed graph: concept → required prereq)
-- ============================================================
create table public.prerequisites (
  concept_id       uuid not null references public.concepts(id) on delete cascade,
  prerequisite_id  uuid not null references public.concepts(id) on delete cascade,
  strength         text not null check (strength in ('required','recommended')),
  primary key (concept_id, prerequisite_id)
);

alter table public.prerequisites enable row level security;
create policy "prerequisites_public_read" on public.prerequisites
  for select using (true);

create index idx_prerequisites_prereq on public.prerequisites (prerequisite_id);

-- ============================================================
-- GRAPH TEMPLATES (defined before questions so FK can reference)
-- ============================================================
create table public.graph_templates (
  id          uuid primary key default uuid_generate_v4(),
  slug        text not null unique,
  name        text not null,
  type        text not null check (type in ('supply-demand','elasticity','surplus','ppf','indifference')),
  concept_ids uuid[] not null default '{}',
  definition  jsonb not null,  -- Full GraphTemplate object
  created_at  timestamptz not null default now()
);

alter table public.graph_templates enable row level security;
create policy "graph_templates_public_read" on public.graph_templates
  for select using (true);

-- ============================================================
-- QUESTIONS
-- ============================================================
create table public.questions (
  id                uuid primary key default uuid_generate_v4(),
  concept_id        uuid not null references public.concepts(id) on delete cascade,
  type              text not null check (type in ('mcq','short-answer','numerical','graph-label','graph-draw')),
  stem              text not null,
  difficulty        smallint not null check (difficulty between 1 and 5),
  exam_style        boolean not null default false,
  graph_template_id uuid references public.graph_templates(id),
  payload           jsonb not null,
  explanation       text not null,
  common_errors     text[] not null default '{}',
  marks             smallint not null default 1,
  created_at        timestamptz not null default now()
);

alter table public.questions enable row level security;
create policy "questions_public_read" on public.questions
  for select using (true);

create index idx_questions_concept on public.questions (concept_id);
create index idx_questions_type on public.questions (type);
create index idx_questions_difficulty on public.questions (difficulty);

-- ============================================================
-- SESSIONS
-- ============================================================
create table public.sessions (
  id            uuid primary key default uuid_generate_v4(),
  user_id       uuid not null references public.user_profiles(id) on delete cascade,
  date          date not null,
  plan          jsonb not null,        -- Serialised SessionPlan
  started_at    timestamptz,
  completed_at  timestamptz,
  unique (user_id, date)
);

alter table public.sessions enable row level security;
create policy "sessions_user_select" on public.sessions
  for select using (user_id = auth.uid());
create policy "sessions_user_insert" on public.sessions
  for insert with check (user_id = auth.uid());
create policy "sessions_user_update" on public.sessions
  for update using (user_id = auth.uid());

create index idx_sessions_user_date on public.sessions (user_id, date desc);

-- ============================================================
-- ATTEMPTS
-- ============================================================
create table public.attempts (
  id                  uuid primary key default uuid_generate_v4(),
  user_id             uuid not null references public.user_profiles(id) on delete cascade,
  question_id         uuid not null references public.questions(id),
  concept_id          uuid not null references public.concepts(id),
  session_id          uuid references public.sessions(id),
  answered_at         timestamptz not null default now(),
  is_correct          boolean not null,
  partial_score       numeric(4,3),
  response_payload    jsonb,
  time_spent_seconds  smallint,
  phase               text not null check (phase in ('warmup','new-concept','graph-training','interleaved','reflection','exam'))
);

alter table public.attempts enable row level security;
create policy "attempts_user_select" on public.attempts
  for select using (user_id = auth.uid());
create policy "attempts_user_insert" on public.attempts
  for insert with check (user_id = auth.uid());

create index idx_attempts_user_concept on public.attempts (user_id, concept_id, answered_at desc);
create index idx_attempts_session on public.attempts (session_id);

-- ============================================================
-- MASTERY STATES
-- ============================================================
create table public.mastery_states (
  user_id               uuid not null references public.user_profiles(id) on delete cascade,
  concept_id            uuid not null references public.concepts(id) on delete cascade,
  level                 smallint not null default 0 check (level between 0 and 4),
  ease_factor           numeric(4,2) not null default 2.50,
  interval_days         smallint not null default 1,
  next_review_date      date not null default current_date,
  consecutive_correct   smallint not null default 0,
  total_attempts        int not null default 0,
  last_attempt_date     date,
  prerequisites_met     boolean not null default false,
  updated_at            timestamptz not null default now(),
  primary key (user_id, concept_id)
);

alter table public.mastery_states enable row level security;
create policy "mastery_user_select" on public.mastery_states
  for select using (user_id = auth.uid());
create policy "mastery_user_insert" on public.mastery_states
  for insert with check (user_id = auth.uid());
create policy "mastery_user_update" on public.mastery_states
  for update using (user_id = auth.uid());

create index idx_mastery_user_review on public.mastery_states (user_id, next_review_date);

-- ============================================================
-- REVIEW QUEUE
-- ============================================================
create table public.review_queue (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references public.user_profiles(id) on delete cascade,
  concept_id  uuid not null references public.concepts(id) on delete cascade,
  due_date    date not null,
  priority    numeric(6,3) not null,
  reason      text not null check (reason in ('srs-due','prereq-gap','exam-proximity','interference-risk')),
  created_at  timestamptz not null default now(),
  unique (user_id, concept_id)
);

alter table public.review_queue enable row level security;
create policy "review_queue_user_select" on public.review_queue
  for select using (user_id = auth.uid());
create policy "review_queue_user_insert" on public.review_queue
  for insert with check (user_id = auth.uid());
create policy "review_queue_user_update" on public.review_queue
  for update using (user_id = auth.uid());
create policy "review_queue_user_delete" on public.review_queue
  for delete using (user_id = auth.uid());

create index idx_review_queue_user_priority on public.review_queue (user_id, due_date, priority desc);

-- ============================================================
-- CASE STUDIES
-- ============================================================
create table public.case_studies (
  id                  uuid primary key default uuid_generate_v4(),
  title               text not null,
  context             text not null,
  concept_ids         uuid[] not null default '{}',
  difficulty          smallint not null check (difficulty between 1 and 5),
  question_ids        uuid[] not null default '{}',
  estimated_minutes   smallint not null default 10,
  created_at          timestamptz not null default now()
);

alter table public.case_studies enable row level security;
create policy "case_studies_public_read" on public.case_studies
  for select using (true);

-- ============================================================
-- EXAM RUNS
-- ============================================================
create table public.exam_runs (
  id              uuid primary key default uuid_generate_v4(),
  user_id         uuid not null references public.user_profiles(id) on delete cascade,
  config          jsonb not null,
  question_ids    uuid[] not null,
  started_at      timestamptz not null default now(),
  submitted_at    timestamptz,
  time_limit_secs int not null,
  answers         jsonb,
  score           numeric(5,2),
  max_score       numeric(5,2),
  breakdown       jsonb
);

alter table public.exam_runs enable row level security;
create policy "exam_runs_user_select" on public.exam_runs
  for select using (user_id = auth.uid());
create policy "exam_runs_user_insert" on public.exam_runs
  for insert with check (user_id = auth.uid());
create policy "exam_runs_user_update" on public.exam_runs
  for update using (user_id = auth.uid());

create index idx_exam_runs_user on public.exam_runs (user_id, started_at desc);

-- ============================================================
-- TRIGGER: auto-create mastery_states rows when new concept added
-- ============================================================
-- (Run on app-side when user first registers; skipped in migration)
