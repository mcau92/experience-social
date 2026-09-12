-- Structured metadata used by Explore and Search. Run after 0008.

alter table experiences add column if not exists activity_type text;
alter table experiences add column if not exists difficulty text;
alter table experiences add column if not exists area_text text;
alter table experiences add column if not exists country_code text;
alter table experiences add column if not exists features text[] not null default '{}';
alter table experiences add column if not exists discovery_status text not null default 'excluded';
alter table experiences add column if not exists source_type text not null default 'community';
alter table experiences add column if not exists verification_status text not null default 'unverified';

alter table experiences drop constraint if exists chk_experience_difficulty;
alter table experiences add constraint chk_experience_difficulty
  check (difficulty is null or difficulty in ('easy', 'medium', 'hard'));

alter table experiences drop constraint if exists chk_experience_country_code;
alter table experiences add constraint chk_experience_country_code
  check (country_code is null or country_code ~ '^[A-Z]{2}$');

alter table experiences drop constraint if exists chk_experience_discovery_status;
alter table experiences add constraint chk_experience_discovery_status
  check (discovery_status in ('excluded', 'eligible', 'featured', 'hidden'));

alter table experiences drop constraint if exists chk_experience_source_type;
alter table experiences add constraint chk_experience_source_type
  check (source_type in ('community', 'editorial'));

alter table experiences drop constraint if exists chk_experience_verification_status;
alter table experiences add constraint chk_experience_verification_status
  check (verification_status in ('unverified', 'reviewed', 'verified'));

update experiences
set activity_type = coalesce(activity_type, lower(category)),
    area_text = coalesce(area_text, location_text),
    discovery_status = case
      when visibility = 'public' and status = 'publishable' then 'eligible'
      else discovery_status
    end;

create or replace function set_experience_discovery_defaults()
returns trigger
language plpgsql
as $$
begin
  new.activity_type := coalesce(nullif(trim(new.activity_type), ''), lower(new.category));
  new.area_text := coalesce(nullif(trim(new.area_text), ''), new.location_text);

  if new.status = 'publishable' and new.visibility = 'public'
    and new.discovery_status = 'excluded' then
    new.discovery_status := 'eligible';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_set_experience_discovery_defaults on experiences;
create trigger trg_set_experience_discovery_defaults
before insert or update of category, location_text, status, visibility,
  activity_type, area_text, discovery_status
on experiences
for each row execute function set_experience_discovery_defaults();

create index if not exists idx_experiences_discovery_catalog
on experiences (discovery_status, activity_type, difficulty, area_text)
where visibility = 'public' and status = 'publishable';

create index if not exists idx_experiences_discovery_features
on experiences using gin (features);