-- Run with: npx supabase start && npx supabase test db
begin;
create extension if not exists pgtap with schema extensions;
select plan(12);

-- Fixtures (as postgres): 1 admin, 1 referee, 4 teams x 4 players = 16 players on 4 tables.
-- That is the tightest case for the draw: every table must hold exactly one player per team.
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'admin@test.local'),
  ('00000000-0000-0000-0000-00000000000b', 'referee@test.local');
insert into public.profiles (id, full_name, role) values
  ('00000000-0000-0000-0000-00000000000a', 'Admin', 'admin'),
  ('00000000-0000-0000-0000-00000000000b', 'Wasit', 'referee');
insert into public.tournaments (id, name) values ('00000000-0000-0000-0000-0000000000f1', 'Test');
insert into public.teams (tournament_id, name)
  select '00000000-0000-0000-0000-0000000000f1', 'Tim ' || i from generate_series(1, 4) as i;
insert into public.players (tournament_id, team_id, name)
  select t.tournament_id, t.id, t.name || ' P' || j from public.teams as t, generate_series(1, 4) as j;
insert into storage.objects (bucket_id, name) values ('match-photos', 'test/r1-t1.jpg');

-- As referee
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-00000000000b", "role": "authenticated"}';

select throws_ok(
  $$ select public.draw_round('00000000-0000-0000-0000-0000000000f1', 1) $$,
  '42501', null, 'referee cannot draw tables'
);

-- As admin
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-00000000000a", "role": "authenticated"}';

select lives_ok(
  $$ select public.draw_round('00000000-0000-0000-0000-0000000000f1', 1) $$,
  'admin draws round 1'
);
select is((select count(*)::integer from public.seatings where round_no = 1), 16, 'every player is seated');
select is(
  (select count(*)::integer from (
     select table_no from public.seatings where round_no = 1 group by table_no having count(*) = 4
   ) as full_tables),
  4, 'four full tables'
);
select is(
  (select count(*)::integer from (
     select 1 from public.seatings where round_no = 1 group by table_no, team_id having count(*) > 1
   ) as clashes),
  0, 'no two players of one team share a table'
);
select throws_ok(
  $$ select public.draw_round('00000000-0000-0000-0000-0000000000f1', 7) $$,
  '22023', null, 'round outside 1..round_count is rejected'
);

-- Back to referee for scoring
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-00000000000b", "role": "authenticated"}';

select throws_ok(
  $$ select public.submit_match('00000000-0000-0000-0000-0000000000f1', 1, 1, 'test/r1-t1.jpg',
       (select jsonb_agg(jsonb_build_object('player_id', player_id, 'remaining_cards', 0))
        from public.seatings where round_no = 1 and table_no = 1)) $$,
  '22023', null, 'more than one WIN per table is rejected'
);
select throws_ok(
  $$ select public.submit_match('00000000-0000-0000-0000-0000000000f1', 1, 1, 'test/missing.jpg',
       (select jsonb_agg(jsonb_build_object('player_id', player_id,
          'remaining_cards', case seat when 'diamond' then 0 else 5 end))
        from public.seatings where round_no = 1 and table_no = 1)) $$,
  '22023', null, 'a result without an uploaded photo is rejected'
);

-- Diamond wins (60), the others keep 5 cards (8 points); spade forgot "ceki" once (-10).
select lives_ok(
  $$ select public.submit_match('00000000-0000-0000-0000-0000000000f1', 1, 1, 'test/r1-t1.jpg',
       (select jsonb_agg(jsonb_build_object('player_id', player_id,
          'remaining_cards', case seat when 'diamond' then 0 else 5 end,
          'lupa_ceki_count', case seat when 'spade' then 1 else 0 end))
        from public.seatings where round_no = 1 and table_no = 1)) $$,
  'referee submits table 1'
);
select results_eq(
  $$ select r.base_points, r.penalty_points from public.match_results as r
     join public.seatings as s on s.player_id = r.player_id and s.round_no = 1
     order by s.seat $$,
  $$ values (60, 0), (8, 10), (8, 0), (8, 0) $$,
  'base and penalty points follow the rules'
);

select throws_ok(
  $$ update public.match_results set remaining_cards = 1 $$,
  '42501', null, 'submitted results cannot be edited'
);
select throws_ok(
  $$ select public.submit_match('00000000-0000-0000-0000-0000000000f1', 1, 1, 'test/r1-t1.jpg',
       (select jsonb_agg(jsonb_build_object('player_id', player_id,
          'remaining_cards', case seat when 'diamond' then 0 else 5 end))
        from public.seatings where round_no = 1 and table_no = 1)) $$,
  '23505', null, 'a table cannot be submitted twice'
);

select * from finish();
rollback;
