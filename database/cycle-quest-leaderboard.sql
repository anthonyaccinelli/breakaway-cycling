-- Cycle Quest Spire leaderboard. Run once in the Supabase SQL editor.
-- One row per rider, keyed like cloud saves by a SHA-256 hash of their private save code:
-- their best Spire floor, with the tested FTP it was judged against.
-- Row level security is on with no policies, so only the server's service role key can
-- read or write (api/_quest-board.js). Browsers never talk to this table directly.
create table if not exists public.cycle_quest_leaderboard (
  code_hash text primary key,
  name text not null check (char_length(name) between 2 and 20),
  floor integer not null check (floor >= 1),
  ftp integer not null check (ftp between 50 and 700),
  tested_at timestamptz not null,
  watts integer not null,
  cleared_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists cycle_quest_leaderboard_floor on public.cycle_quest_leaderboard (floor desc, cleared_at);
alter table public.cycle_quest_leaderboard enable row level security;
