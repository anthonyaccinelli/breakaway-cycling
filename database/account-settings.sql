-- Ride Breakaway accounts: cloud saves for every app (Classic + Coach, Pedalborne, Spindlkin, Wattbound).
-- Run once in Supabase → SQL Editor. Safe to re-run.

create table if not exists public.account_settings (
  user_id uuid not null references auth.users (id) on delete cascade,
  setting_key text not null check (char_length(setting_key) between 1 and 200),
  setting_value text not null check (octet_length(setting_value) <= 1048576),
  updated_at timestamptz not null default now(),
  primary key (user_id, setting_key)
);

alter table public.account_settings enable row level security;

-- Each rider can only see and change their own rows.
drop policy if exists "own settings: read" on public.account_settings;
drop policy if exists "own settings: insert" on public.account_settings;
drop policy if exists "own settings: update" on public.account_settings;
drop policy if exists "own settings: delete" on public.account_settings;
create policy "own settings: read"   on public.account_settings for select to authenticated using ((select auth.uid()) = user_id);
create policy "own settings: insert" on public.account_settings for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own settings: update" on public.account_settings for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own settings: delete" on public.account_settings for delete to authenticated using ((select auth.uid()) = user_id);

revoke all on public.account_settings from anon;
grant select, insert, update, delete on public.account_settings to authenticated;

-- "Delete account" in the account menu calls this. It removes only the signed-in rider;
-- their saved settings go with it through the cascade above.
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'not signed in';
  end if;
  delete from public.account_settings where user_id = auth.uid();
  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
