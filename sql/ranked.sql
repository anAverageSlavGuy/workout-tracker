-- Ranked: peso corporeo, nome in classifica e snapshot aggregato per tutti gli utenti.
-- Eseguire nel SQL Editor di Supabase. Idempotente.

-- 1) Peso corporeo nel profilo nutrition (visibile a tutti per la classifica).
alter table public.nutrition_profiles
  add column if not exists body_weight numeric
  check (body_weight is null or (body_weight >= 20 and body_weight <= 400));

-- 2) Profilo pubblico minimo: nome visualizzato in classifica.
create table if not exists public.user_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 2 and 30),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.user_profiles enable row level security;

drop policy if exists user_profiles_select on public.user_profiles;
drop policy if exists user_profiles_insert on public.user_profiles;
drop policy if exists user_profiles_update on public.user_profiles;
drop policy if exists user_profiles_delete on public.user_profiles;

-- Tutti gli utenti autenticati vedono i nomi in classifica; si scrive solo il proprio.
create policy user_profiles_select
  on public.user_profiles for select
  to authenticated
  using (true);

create policy user_profiles_insert
  on public.user_profiles for insert
  to authenticated
  with check (user_id = auth.uid());

create policy user_profiles_update
  on public.user_profiles for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy user_profiles_delete
  on public.user_profiles for delete
  to authenticated
  using (user_id = auth.uid());

-- 3) Peso corporeo leggibile da tutti gli utenti autenticati.
--    La RPC sotto è security definer e restituisce solo dati aggregati,
--    quindi non serve una policy di lettura aperta su nutrition_profiles.

-- 4) Snapshot per la classifica.
--    - muscles: volume (kg x rep x attivazione%) e numero di sessioni negli ultimi p_days giorni, per gruppo muscolare.
--    - lifts: miglior e1RM (Epley, storico completo) per ogni esercizio di riferimento.
--    Restituisce solo utenti con nome in user_profiles e peso corporeo impostato.
create or replace function public.ranked_snapshot(p_days int default 30)
returns table (
  user_id uuid,
  display_name text,
  body_weight numeric,
  muscles jsonb,
  lifts jsonb
)
language sql
stable
security definer
set search_path = public
as $$
  with profiles as (
    select up.user_id, up.display_name, np.body_weight
    from public.user_profiles up
    join public.nutrition_profiles np on np.user_id = up.user_id
    where np.body_weight is not null and np.body_weight > 0
  ),
  recent as (
    select s.user_id, s.id as session_id, ss.exercise_id, ss.weight, ss.reps
    from public.sessions s
    join public.session_sets ss on ss.session_id = s.id
    where s.date >= current_date - p_days
      and ss.reps is not null and ss.reps > 0
  ),
  muscle_stats as (
    select r.user_id, mg.name as muscle,
           sum(r.weight * r.reps * em.activation_percentage / 100.0) as volume,
           count(distinct r.session_id) as sessions
    from recent r
    join public.exercise_muscles em on em.exercise_id = r.exercise_id
    join public.muscle_groups mg on mg.id = em.muscle_group_id
    where em.activation_percentage > 0
    group by r.user_id, mg.name
  ),
  -- Esercizi di riferimento per gruppo (vedi MUSCLE_REFERENCES in lib/ranking.ts).
  -- Il "Curl" è distinto per attrezzatura: manubri oppure bilanciere.
  lift_rows as (
    select s.user_id,
           case
             when lower(e.name) = 'panca piana' then 'bench'
             when lower(e.name) = 'squat' then 'squat'
             when lower(e.name) = 'pressa' then 'leg_press'
             when lower(e.name) = 'leg extension' then 'leg_extension'
             when lower(e.name) in ('military press', 'shoulder press', 'overhead press', 'lento avanti') then 'shoulder_press'
             when lower(e.name) in ('lat machine', 'lat pulldown (single)', 'pull down') then 'lat_pulldown'
             when lower(e.name) in ('row', 'row (dorso)', 'lat row', 'low row 2') then 'bent_row'
             when lower(e.name) = 'curl' and et.name = 'Manubri' then 'dumbbell_curl'
             when lower(e.name) = 'curl' and et.name in ('Bilanciere', 'Bilanciere Z') then 'barbell_curl'
             when lower(e.name) = 'french press' then 'lying_tricep'
             when lower(e.name) = 'push down' then 'tricep_pushdown'
             when lower(e.name) in ('leg curl', 'prone leg curl') then 'seated_leg_curl'
             when lower(e.name) = 'rdl' then 'rdl'
             when lower(e.name) = 'hip thrust' then 'hip_thrust'
             when lower(e.name) = 'adductor' then 'hip_adduction'
             when lower(e.name) in ('polpacci', 'calf raises') then 'machine_calf'
             when lower(e.name) = 'crunch' and et.name = 'Cavi' then 'cable_crunch'
             -- Standard senza fonte pubblica (strength_standards_expanded.csv): vedi LIFT_STANDARDS in lib/ranking.ts
             when lower(e.name) = 'panca inclinata' then 'incline_bench'
             when lower(e.name) = 'arm curl' then 'arm_curl'
             when lower(e.name) = 'face pulls' then 'face_pull'
             when lower(e.name) in ('alzate laterali', 'lateral deltoids', 'lateral raise') then 'lateral_raise'
             when lower(e.name) = 'alzate frontali' then 'front_raise'
             when lower(e.name) = 'affondi bulgari' then 'bulgarian'
             when lower(e.name) = 'chest press' then 'chest_press'
             when lower(e.name) = 'incline chest press' then 'incline_chest_press'
             when lower(e.name) in ('pulley presa larga', 'pulley') then 'seated_cable_row'
             when lower(e.name) in ('rear delts', 'reverse fly', 'row (deltoide posteriore)') then 'rear_delt_fly'
             when lower(e.name) = 'curl panca 60' then 'incline_db_curl'
             when lower(e.name) = 'hammer curl' then 'hammer_curl'
             when lower(e.name) = 'spider curl' then 'spider_curl'
             when lower(e.name) = 'scrollate' then 'shrug'
             when lower(e.name) in ('pectoral', 'chest fly') then 'chest_fly'
             when lower(e.name) = 'croci' then 'croci'
             when lower(e.name) = 'abdominal machine' then 'abdominal_machine'
             when lower(e.name) = 'hack squat' then 'hack_squat'
             when lower(e.name) = 'triceps extensions' then 'triceps_extension'
             when lower(e.name) = 'hyperextension' then 'hyperextension'
           end as lift,
           ss.weight, ss.reps
    from public.session_sets ss
    join public.sessions s on s.id = ss.session_id
    join public.exercises e on e.id = ss.exercise_id
    left join public.equipment_types et on et.id = e.equipment_id
    where ss.reps is not null and ss.reps > 0
  ),
  lift_best as (
    select r.user_id, r.lift,
           max(case when r.reps = 1 then r.weight
                    else r.weight * (1 + r.reps / 30.0) end) as e1rm
    from lift_rows r
    where r.lift is not null
    group by r.user_id, r.lift
  )
  select p.user_id,
         p.display_name,
         p.body_weight,
         coalesce((
           select jsonb_object_agg(m.muscle, jsonb_build_object('volume', round(m.volume, 1), 'sessions', m.sessions))
           from muscle_stats m where m.user_id = p.user_id
         ), '{}'::jsonb) as muscles,
         coalesce((
           select jsonb_object_agg(l.lift, round(l.e1rm, 1))
           from lift_best l where l.user_id = p.user_id
         ), '{}'::jsonb) as lifts
  from profiles p;
$$;

revoke all on function public.ranked_snapshot(int) from public, anon;
grant execute on function public.ranked_snapshot(int) to authenticated;
