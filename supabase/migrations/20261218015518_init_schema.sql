-- OREMI Skor: initial schema.
-- A tournament has N rounds; each round players are drawn onto tables of 4 (one per suit seat),
-- never two from the same team (province) at one table. A referee submits one result per table per
-- round with a photo; results are locked once submitted and every change is written to
-- private.audit_log. Players are not app users; only staff (admin/referee) sign in.

create schema if not exists private;
grant usage on schema private to authenticated;

-- ---------------------------------------------------------------------------------------------
-- Staff profiles
-- ---------------------------------------------------------------------------------------------
create type public.staff_role as enum ('admin', 'referee');

-- One row per staff account. No signup trigger on purpose: an auth user without a profile row has
-- no access, so accounts must be granted a role explicitly (see supabase/README.md).
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null check (length(trim(full_name)) > 0),
  role public.staff_role not null,
  created_at timestamptz not null default now()
);

-- security definer so policies can read profiles without recursing into profiles' own RLS.
create function private.is_staff() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.profiles where id = auth.uid()) $$;

create function private.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin') $$;

-- ---------------------------------------------------------------------------------------------
-- Tournament, teams (= province/contingent) and players
-- ---------------------------------------------------------------------------------------------
create table public.tournaments (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) > 0),
  round_count integer not null default 6 check (round_count > 0),
  created_at timestamptz not null default now()
);

create table public.teams (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments (id) on delete restrict,
  name text not null check (length(trim(name)) > 0),
  created_at timestamptz not null default now(),
  unique (tournament_id, name),
  unique (id, tournament_id) -- target for same-tournament composite FKs
);
comment on table public.teams is 'Provinsi/kontingen. Skor tim = jumlah skor pemainnya.';

create table public.players (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null,
  team_id uuid not null,
  name text not null check (length(trim(name)) > 0),
  created_at timestamptz not null default now(),
  unique (id, tournament_id, team_id), -- target for seatings FK
  foreign key (team_id, tournament_id) references public.teams (id, tournament_id) on delete restrict
);
create index players_tournament_id_idx on public.players (tournament_id);
create index players_team_id_idx on public.players (team_id);

-- ---------------------------------------------------------------------------------------------
-- Seatings: the draw for each round. team_id is copied from the player (kept in sync by the FK) so
-- a unique constraint can forbid two players of one team at the same table.
-- ---------------------------------------------------------------------------------------------
create type public.seat_suit as enum ('diamond', 'spade', 'heart', 'club');

create table public.seatings (
  tournament_id uuid not null,
  round_no integer not null check (round_no > 0),
  table_no integer not null check (table_no > 0),
  seat public.seat_suit not null,
  player_id uuid not null,
  team_id uuid not null,
  primary key (tournament_id, round_no, table_no, seat),
  unique (tournament_id, round_no, player_id),
  unique (tournament_id, round_no, table_no, team_id),
  foreign key (player_id, tournament_id, team_id)
    references public.players (id, tournament_id, team_id) on delete restrict on update restrict
);
create index seatings_player_id_idx on public.seatings (player_id);

-- ---------------------------------------------------------------------------------------------
-- Results: one match per table per round, one result row per seated player.
-- ---------------------------------------------------------------------------------------------
create table public.matches (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments (id) on delete restrict,
  round_no integer not null check (round_no > 0),
  table_no integer not null check (table_no > 0),
  photo_path text not null, -- object name in the match-photos bucket
  submitted_by uuid not null references public.profiles (id),
  submitted_at timestamptz not null default now(),
  unique (tournament_id, round_no, table_no)
);

create table public.match_results (
  match_id uuid not null references public.matches (id) on delete restrict,
  player_id uuid not null references public.players (id) on delete restrict,
  remaining_cards integer not null check (remaining_cards between 0 and 13), -- 0 = WIN
  lalai_tutup_kartu_count integer not null default 0 check (lalai_tutup_kartu_count >= 0),
  lupa_ceki_count integer not null default 0 check (lupa_ceki_count >= 0),
  salah_banting_count integer not null default 0 check (salah_banting_count >= 0),
  telat_buka_3_wajik_count integer not null default 0 check (telat_buka_3_wajik_count >= 0),
  note text,
  -- Scoring rules live here and nowhere else (the app only displays them).
  base_points integer generated always as (
    case when remaining_cards = 0 then 60 else 13 - remaining_cards end
  ) stored,
  penalty_points integer generated always as (
    5 * lalai_tutup_kartu_count + 10 * lupa_ceki_count
    + 5 * salah_banting_count + 5 * telat_buka_3_wajik_count
  ) stored,
  primary key (match_id, player_id)
);
create index match_results_player_id_idx on public.match_results (player_id);
comment on column public.match_results.remaining_cards is 'Sisa kartu 1-13; 0 = WIN.';
comment on column public.match_results.lalai_tutup_kartu_count is 'Lalai menutup/posisi kartu, -5 per kejadian.';
comment on column public.match_results.lupa_ceki_count is 'Lupa menyebut ceki, -10 per kejadian.';
comment on column public.match_results.salah_banting_count is 'Salah banting, -5 per kejadian.';
comment on column public.match_results.telat_buka_3_wajik_count is 'Pembukaan 3 wajik terlambat, -5 per kejadian.';

-- ---------------------------------------------------------------------------------------------
-- Match photos (private bucket, insert-only like the results)
-- ---------------------------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('match-photos', 'match-photos', false, 5242880, array['image/jpeg', 'image/png', 'image/webp']);

create policy "Staff upload match photos" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'match-photos' and (select private.is_staff()));
create policy "Staff read match photos" on storage.objects
  for select to authenticated
  using (bucket_id = 'match-photos' and (select private.is_staff()));

-- ---------------------------------------------------------------------------------------------
-- draw_round: random seating for one round (admin only). Can be redrawn until a result exists.
-- ---------------------------------------------------------------------------------------------
create function public.draw_round(p_tournament_id uuid, p_round_no integer) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_round_count integer;
  v_players integer;
  v_tables integer;
  v_largest_team integer;
begin
  if not private.is_admin() then
    raise exception 'Hanya admin yang boleh mengundi meja.' using errcode = '42501';
  end if;

  select round_count into v_round_count from public.tournaments where id = p_tournament_id;
  if v_round_count is null then
    raise exception 'Turnamen tidak ditemukan.' using errcode = 'P0002';
  end if;
  if p_round_no not between 1 and v_round_count then
    raise exception 'Ronde harus antara 1 dan %.', v_round_count using errcode = '22023';
  end if;

  if exists (select 1 from public.matches where tournament_id = p_tournament_id and round_no = p_round_no) then
    raise exception 'Ronde ini sudah punya hasil, undian tidak bisa diulang.' using errcode = '55000';
  end if;

  select count(*) into v_players from public.players where tournament_id = p_tournament_id;
  if v_players = 0 or v_players % 4 <> 0 then
    raise exception 'Jumlah peserta (%) harus kelipatan 4.', v_players using errcode = '22023';
  end if;
  v_tables := v_players / 4;

  select max(n) into v_largest_team
  from (select count(*) as n from public.players where tournament_id = p_tournament_id group by team_id) as sizes;
  if v_largest_team > v_tables then
    raise exception 'Ada tim dengan % peserta, padahal hanya ada % meja.', v_largest_team, v_tables
      using errcode = '22023';
  end if;

  delete from public.seatings where tournament_id = p_tournament_id and round_no = p_round_no;

  -- Each team's players sit in one contiguous block of the shuffled list, and the list is dealt
  -- round-robin over the tables. No team has more players than there are tables, so a team's
  -- players always land on different tables. Table numbers and seats are shuffled afterwards.
  -- shortcut: draws are independent per round, so two players may meet again; add a
  -- "minimise repeat opponents" pass if the rules require it.
  insert into public.seatings (tournament_id, round_no, table_no, seat, player_id, team_id)
  with team_order as (
    select team_id, random() as r
    from public.players where tournament_id = p_tournament_id
    group by team_id
  ), dealt as (
    select p.id as player_id, p.team_id,
           (row_number() over (order by o.r, o.team_id, random()) - 1) % v_tables as slot
    from public.players as p
    join team_order as o on o.team_id = p.team_id
    where p.tournament_id = p_tournament_id
  ), table_numbers as (
    select slot, row_number() over (order by random()) as table_no
    from generate_series(0, v_tables - 1) as slot
  )
  select p_tournament_id, p_round_no, n.table_no,
         (enum_range(null::public.seat_suit))[(row_number() over (partition by d.slot order by random()))::integer],
         d.player_id, d.team_id
  from dealt as d
  join table_numbers as n on n.slot = d.slot;
end;
$$;

-- ---------------------------------------------------------------------------------------------
-- submit_match: one table's result in one atomic call, so a half-submitted table can never be
-- locked in. The photo must already be uploaded to match-photos.
-- p_results: 4 x { player_id, remaining_cards (0 = WIN), lalai_tutup_kartu_count, lupa_ceki_count,
--                  salah_banting_count, telat_buka_3_wajik_count, note }
-- ---------------------------------------------------------------------------------------------
create function public.submit_match(
  p_tournament_id uuid,
  p_round_no integer,
  p_table_no integer,
  p_photo_path text,
  p_results jsonb
) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_match_id uuid;
  v_inserted integer;
begin
  if not private.is_staff() then
    raise exception 'Hanya admin atau wasit yang boleh mengirim hasil.' using errcode = '42501';
  end if;

  if jsonb_typeof(p_results) is distinct from 'array' or jsonb_array_length(p_results) <> 4 then
    raise exception 'Hasil harus berisi 4 peserta.' using errcode = '22023';
  end if;

  if (select count(*) from jsonb_array_elements(p_results) as r
      where (r ->> 'remaining_cards')::integer = 0) <> 1 then
    raise exception 'Harus ada tepat 1 peserta WIN di setiap meja.' using errcode = '22023';
  end if;

  if not exists (select 1 from storage.objects where bucket_id = 'match-photos' and name = p_photo_path) then
    raise exception 'Foto bukti belum diunggah.' using errcode = '22023';
  end if;

  insert into public.matches (tournament_id, round_no, table_no, photo_path, submitted_by)
  values (p_tournament_id, p_round_no, p_table_no, p_photo_path, auth.uid())
  returning id into v_match_id;

  -- The join keeps only players drawn onto this table; the count check turns a mismatch into an error.
  insert into public.match_results (
    match_id, player_id, remaining_cards, lalai_tutup_kartu_count, lupa_ceki_count,
    salah_banting_count, telat_buka_3_wajik_count, note
  )
  select v_match_id, r.player_id, r.remaining_cards,
         coalesce(r.lalai_tutup_kartu_count, 0), coalesce(r.lupa_ceki_count, 0),
         coalesce(r.salah_banting_count, 0), coalesce(r.telat_buka_3_wajik_count, 0),
         nullif(trim(r.note), '')
  from jsonb_to_recordset(p_results) as r (
    player_id uuid, remaining_cards integer, lalai_tutup_kartu_count integer,
    lupa_ceki_count integer, salah_banting_count integer, telat_buka_3_wajik_count integer, note text
  )
  join public.seatings as s
    on s.tournament_id = p_tournament_id and s.round_no = p_round_no
   and s.table_no = p_table_no and s.player_id = r.player_id;

  get diagnostics v_inserted = row_count;
  if v_inserted <> 4 then
    raise exception 'Peserta tidak sesuai dengan undian meja ini.' using errcode = '22023';
  end if;

  return v_match_id;
end;
$$;

revoke execute on function public.draw_round, public.submit_match from public, anon;
grant execute on function public.draw_round, public.submit_match to authenticated;

-- ---------------------------------------------------------------------------------------------
-- Standings (security_invoker so the caller's RLS applies). Ranking lives here so the tie-break
-- can change in one place: net points, then most WINs, then fewest penalty points; full ties
-- share a rank.
-- ---------------------------------------------------------------------------------------------
create view public.player_standings with (security_invoker = true) as
select
  p.tournament_id,
  p.id as player_id,
  p.name,
  p.team_id,
  t.name as team_name,
  coalesce(sum(r.base_points) - sum(r.penalty_points), 0) as total_points,
  coalesce(sum(r.base_points), 0) as base_points,
  coalesce(sum(r.penalty_points), 0) as penalty_points,
  count(r.match_id) as matches_played,
  count(r.match_id) filter (where r.remaining_cards = 0) as wins,
  rank() over (
    partition by p.tournament_id
    order by coalesce(sum(r.base_points) - sum(r.penalty_points), 0) desc,
             count(r.match_id) filter (where r.remaining_cards = 0) desc,
             coalesce(sum(r.penalty_points), 0) asc
  ) as rank
from public.players as p
join public.teams as t on t.id = p.team_id
left join public.match_results as r on r.player_id = p.id
group by p.id, t.id;

create view public.team_standings with (security_invoker = true) as
select
  t.tournament_id,
  t.id as team_id,
  t.name,
  count(s.player_id) as player_count,
  coalesce(sum(s.total_points), 0) as total_points,
  coalesce(sum(s.wins), 0) as wins,
  coalesce(sum(s.penalty_points), 0) as penalty_points,
  rank() over (
    partition by t.tournament_id
    order by coalesce(sum(s.total_points), 0) desc,
             coalesce(sum(s.wins), 0) desc,
             coalesce(sum(s.penalty_points), 0) asc
  ) as rank
from public.teams as t
left join public.player_standings as s on s.team_id = t.id
group by t.id;

-- ---------------------------------------------------------------------------------------------
-- Privileges. Explicit grants instead of Supabase's defaults; anon gets nothing until the public
-- leaderboard is built. seatings/matches/match_results have no write grant: only the functions
-- above write them, so results cannot be edited or deleted from the app.
-- ---------------------------------------------------------------------------------------------
revoke all on public.profiles, public.tournaments, public.teams, public.players, public.seatings,
  public.matches, public.match_results, public.player_standings, public.team_standings
  from anon, authenticated;

grant select on public.profiles to authenticated;
grant select, insert, update, delete on public.tournaments, public.teams, public.players to authenticated;
grant select on public.seatings, public.matches, public.match_results, public.player_standings,
  public.team_standings to authenticated;

-- ---------------------------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.tournaments enable row level security;
alter table public.teams enable row level security;
alter table public.players enable row level security;
alter table public.seatings enable row level security;
alter table public.matches enable row level security;
alter table public.match_results enable row level security;

create policy "Staff read own profile, admin reads all" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or (select private.is_admin()));

create policy "Staff read tournaments" on public.tournaments
  for select to authenticated using ((select private.is_staff()));
create policy "Admin inserts tournaments" on public.tournaments
  for insert to authenticated with check ((select private.is_admin()));
create policy "Admin updates tournaments" on public.tournaments
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admin deletes tournaments" on public.tournaments
  for delete to authenticated using ((select private.is_admin()));

create policy "Staff read teams" on public.teams
  for select to authenticated using ((select private.is_staff()));
create policy "Admin inserts teams" on public.teams
  for insert to authenticated with check ((select private.is_admin()));
create policy "Admin updates teams" on public.teams
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admin deletes teams" on public.teams
  for delete to authenticated using ((select private.is_admin()));

create policy "Staff read players" on public.players
  for select to authenticated using ((select private.is_staff()));
create policy "Admin inserts players" on public.players
  for insert to authenticated with check ((select private.is_admin()));
create policy "Admin updates players" on public.players
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admin deletes players" on public.players
  for delete to authenticated using ((select private.is_admin()));

create policy "Staff read seatings" on public.seatings
  for select to authenticated using ((select private.is_staff()));
create policy "Staff read matches" on public.matches
  for select to authenticated using ((select private.is_staff()));
create policy "Staff read match results" on public.match_results
  for select to authenticated using ((select private.is_staff()));

-- ---------------------------------------------------------------------------------------------
-- Audit trail: every insert/update/delete, including ones made from the Supabase dashboard.
-- Lives in the private schema, so it is not exposed through the API.
-- ---------------------------------------------------------------------------------------------
create table private.audit_log (
  id bigint generated always as identity primary key,
  table_name text not null,
  operation text not null,
  old_data jsonb,
  new_data jsonb,
  actor uuid, -- auth.uid() of the caller; null for dashboard/service changes
  at timestamptz not null default now()
);

create function private.audit() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into private.audit_log (table_name, operation, old_data, new_data, actor)
  values (
    tg_table_name,
    tg_op,
    case when tg_op <> 'INSERT' then to_jsonb(old) end,
    case when tg_op <> 'DELETE' then to_jsonb(new) end,
    auth.uid()
  );
  return null;
end;
$$;

create trigger audit after insert or update or delete on public.profiles
  for each row execute function private.audit();
create trigger audit after insert or update or delete on public.tournaments
  for each row execute function private.audit();
create trigger audit after insert or update or delete on public.teams
  for each row execute function private.audit();
create trigger audit after insert or update or delete on public.players
  for each row execute function private.audit();
create trigger audit after insert or update or delete on public.seatings
  for each row execute function private.audit();
create trigger audit after insert or update or delete on public.matches
  for each row execute function private.audit();
create trigger audit after insert or update or delete on public.match_results
  for each row execute function private.audit();

-- ---------------------------------------------------------------------------------------------
-- Realtime: clients refetch standings when a result lands (RLS still applies).
-- ---------------------------------------------------------------------------------------------
alter publication supabase_realtime add table public.matches, public.match_results;
