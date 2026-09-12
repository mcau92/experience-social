 create extension if not exists "pgcrypto";

do $$ begin
  create type experience_status as enum ('planned','active','completed','publishable');
exception when duplicate_object then null; end $$;

do $$ begin
  create type experience_visibility as enum ('private','friends','public');
exception when duplicate_object then null; end $$;

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  display_name text,
  avatar_url text,
  bio text,
  created_at timestamptz not null default now()
);

create table if not exists experiences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  category text not null,
  start_date date not null,
  end_date date not null,
  location_text text not null,
  lat double precision,
  lng double precision,
  notes text,
  status experience_status not null default 'planned',
  visibility experience_visibility not null default 'private',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint chk_dates_valid check (end_date >= start_date)
);

create table if not exists experience_points (
  id uuid primary key default gen_random_uuid(),
  experience_id uuid not null references experiences(id) on delete cascade,
  type text not null,
  name text not null,
  rating int,
  note text,
  occurred_at timestamptz,
  created_at timestamptz not null default now(),
  constraint chk_rating_range check (rating is null or (rating between 1 and 5))
);

create table if not exists experience_photos (
  id uuid primary key default gen_random_uuid(),
  experience_id uuid not null references experiences(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  storage_path text not null,
  caption text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists friendships (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references auth.users(id) on delete cascade,
  addressee_id uuid not null references auth.users(id) on delete cascade,
  status text not null check (status in ('pending','accepted','rejected','blocked')),
  created_at timestamptz not null default now(),
  unique(requester_id, addressee_id),
  constraint chk_no_self_friendship check (requester_id <> addressee_id)
);

create table if not exists imports (
  id uuid primary key default gen_random_uuid(),
  source_experience_id uuid not null references experiences(id) on delete cascade,
  target_experience_id uuid not null references experiences(id) on delete cascade,
  importer_user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_set_updated_at_experiences on experiences;
create trigger trg_set_updated_at_experiences
before update on experiences
for each row execute function set_updated_at();

create or replace function validate_photo_insert()
returns trigger
language plpgsql
as $$
declare
  v_end_date date;
  v_count int;
  v_today date;
begin
  select end_date into v_end_date
  from experiences
  where id = new.experience_id and user_id = auth.uid();

  if v_end_date is null then
    raise exception 'Experience not found or not owned by user';
  end if;

  v_today := (now() at time zone 'UTC')::date;
  if v_today <= v_end_date then
    raise exception 'Photo upload allowed only from day after end_date';
  end if;

  select count(*) into v_count
  from experience_photos
  where experience_id = new.experience_id;

  if v_count >= 5 then
    raise exception 'Max 5 photos allowed per experience';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_validate_photo_insert on experience_photos;
create trigger trg_validate_photo_insert
before insert on experience_photos
for each row execute function validate_photo_insert();

alter table profiles enable row level security;
alter table experiences enable row level security;
alter table experience_points enable row level security;
alter table experience_photos enable row level security;
alter table friendships enable row level security;
alter table imports enable row level security;

drop policy if exists profiles_select_all on profiles;
create policy profiles_select_all
on profiles for select to authenticated
using (true);

drop policy if exists profiles_insert_self on profiles;
create policy profiles_insert_self
on profiles for insert to authenticated
with check (id = auth.uid());

drop policy if exists profiles_update_self on profiles;
create policy profiles_update_self
on profiles for update to authenticated
using (id = auth.uid())
with check (id = auth.uid());

drop policy if exists experiences_insert_own on experiences;
create policy experiences_insert_own
on experiences for insert to authenticated
with check (user_id = auth.uid());

drop policy if exists experiences_update_own on experiences;
create policy experiences_update_own
on experiences for update to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

drop policy if exists experiences_delete_own on experiences;
create policy experiences_delete_own
on experiences for delete to authenticated
using (user_id = auth.uid());

drop policy if exists experiences_select_own on experiences;
create policy experiences_select_own
on experiences for select to authenticated
using (user_id = auth.uid());