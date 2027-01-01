-- Autonomous AI Knowledge Engine: public-only sources, hybrid chunks, sync history, and anonymized health metrics.
begin;
create table if not exists public.ai_knowledge_sources (
  source_id text primary key,
  source_type text not null check (source_type in ('page','policy','article','leadership','programme')),
  classification text not null default 'public_org' check (classification in ('public_org','public_ops')),
  title text not null,
  url text not null,
  content_hash text not null,
  version int not null default 1,
  status text not null default 'indexed' check (status in ('indexed','pending','failed','deleted')),
  last_modified timestamptz not null default now(),
  last_indexed timestamptz not null default now(),
  error_message text
);

create table if not exists public.ai_knowledge_chunks (
  id bigint generated always as identity primary key,
  source_id text not null references public.ai_knowledge_sources(source_id) on delete cascade,
  chunk_index int not null,
  section text not null,
  content text not null,
  token_freq jsonb not null default '{}'::jsonb,
  tsv tsvector generated always as (to_tsvector('english', coalesce(section, '') || ' ' || content)) stored,
  unique(source_id, chunk_index)
);

create index if not exists ai_chunks_tsv_idx on public.ai_knowledge_chunks using gin(tsv);

create table if not exists public.ai_sync_runs (
  id bigint generated always as identity primary key,
  trigger_type text not null check (trigger_type in ('startup','manual','content_change','scheduled')),
  status text not null check (status in ('running','completed','failed')),
  discovered int not null default 0,
  updated int not null default 0,
  removed int not null default 0,
  unchanged int not null default 0,
  error_message text,
  started_at timestamptz not null default now(),
  finished_at timestamptz
);

create table if not exists public.ai_query_logs (
  id bigint generated always as identity primary key,
  retrieval_ms int not null,
  generation_ms int not null,
  top_score real not null,
  source_mode text not null,
  had_error boolean not null default false,
  created_at timestamptz not null default now()
);

revoke all on public.ai_knowledge_sources, public.ai_knowledge_chunks, public.ai_sync_runs, public.ai_query_logs from public;
commit;
