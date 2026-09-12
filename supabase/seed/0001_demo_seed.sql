-- Demo seed data: fake users, profiles, experiences, photos and notes.
-- IMPORTANT: this writes directly into Supabase's internal auth schema (auth.users / auth.identities).
-- This is a pragmatic trick for demo/test data only. Run it on a dev/staging project, not production.
-- If it fails with a column/constraint error, copy the exact error message so the script can be adjusted.
--
-- Run this in the Supabase SQL editor after all migrations, including 0009.

-- 1) Fake auth users -----------------------------------------------------

insert into auth.users
  (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
values
  ('00000000-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000001', 'authenticated', 'authenticated', 'marco.bianchi@demo.experience-social.test', crypt('demo-password-123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{}', now(), now()),
  ('00000000-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000002', 'authenticated', 'authenticated', 'giulia.rossi@demo.experience-social.test',   crypt('demo-password-123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{}', now(), now()),
  ('00000000-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000003', 'authenticated', 'authenticated', 'luca.ferrari@demo.experience-social.test',   crypt('demo-password-123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{}', now(), now()),
  ('00000000-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000004', 'authenticated', 'authenticated', 'sara.conti@demo.experience-social.test',     crypt('demo-password-123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{}', now(), now()),
  ('00000000-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000005', 'authenticated', 'authenticated', 'davide.romano@demo.experience-social.test',  crypt('demo-password-123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{}', now(), now()),
  ('00000000-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000006', 'authenticated', 'authenticated', 'elena.greco@demo.experience-social.test',    crypt('demo-password-123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{}', now(), now()),
  ('00000000-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000007', 'authenticated', 'authenticated', 'francesco.marino@demo.experience-social.test', crypt('demo-password-123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{}', now(), now()),
  ('00000000-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000008', 'authenticated', 'authenticated', 'chiara.villa@demo.experience-social.test',   crypt('demo-password-123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{}', now(), now()),
  ('00000000-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000009', 'authenticated', 'authenticated', 'alessandro.rizzo@demo.experience-social.test', crypt('demo-password-123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{}', now(), now()),
  ('00000000-0000-0000-0000-000000000000', 'a0000000-0000-0000-0000-000000000010', 'authenticated', 'authenticated', 'valentina.costa@demo.experience-social.test', crypt('demo-password-123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{}', now(), now())
on conflict (id) do nothing;

insert into auth.identities
  (id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at)
select
  gen_random_uuid(),
  u.id,
  jsonb_build_object('sub', u.id::text, 'email', u.email),
  'email',
  u.id::text,
  now(), now(), now()
from auth.users u
where u.id in (
  'a0000000-0000-0000-0000-000000000001','a0000000-0000-0000-0000-000000000002',
  'a0000000-0000-0000-0000-000000000003','a0000000-0000-0000-0000-000000000004',
  'a0000000-0000-0000-0000-000000000005','a0000000-0000-0000-0000-000000000006',
  'a0000000-0000-0000-0000-000000000007','a0000000-0000-0000-0000-000000000008',
  'a0000000-0000-0000-0000-000000000009','a0000000-0000-0000-0000-000000000010'
)
on conflict do nothing;

-- 2) Profiles -------------------------------------------------------------

insert into profiles (id, username, display_name, avatar_url, bio)
values
  ('a0000000-0000-0000-0000-000000000001', 'marco.bianchi',   'Marco Bianchi',    'https://i.pravatar.cc/150?img=11', 'Amante dei viaggi lunghi e dello slow travel.'),
  ('a0000000-0000-0000-0000-000000000002', 'giulia.rossi',    'Giulia Rossi',     'https://i.pravatar.cc/150?img=12', 'Escursionista e fotografa di montagna.'),
  ('a0000000-0000-0000-0000-000000000003', 'luca.ferrari',    'Luca Ferrari',     'https://i.pravatar.cc/150?img=13', 'Sempre in bici o in kayak, ovunque ci sia acqua o strada.'),
  ('a0000000-0000-0000-0000-000000000004', 'sara.conti',      'Sara Conti',       'https://i.pravatar.cc/150?img=14', 'Viaggi zaino in spalla in giro per il mondo.'),
  ('a0000000-0000-0000-0000-000000000005', 'davide.romano',   'Davide Romano',    'https://i.pravatar.cc/150?img=15', 'Dolomiti e Alpi sono casa mia.'),
  ('a0000000-0000-0000-0000-000000000006', 'elena.greco',     'Elena Greco',      'https://i.pravatar.cc/150?img=16', 'SUP e kayak nei weekend, sempre vicino al mare o al lago.'),
  ('a0000000-0000-0000-0000-000000000007', 'francesco.marino','Francesco Marino', 'https://i.pravatar.cc/150?img=17', 'Esploratore di citta e culture diverse.'),
  ('a0000000-0000-0000-0000-000000000008', 'chiara.villa',    'Chiara Villa',     'https://i.pravatar.cc/150?img=18', 'Cammini lunghi in alta quota.'),
  ('a0000000-0000-0000-0000-000000000009', 'alessandro.rizzo','Alessandro Rizzo', 'https://i.pravatar.cc/150?img=19', 'Bici da corsa e gravel nel tempo libero.'),
  ('a0000000-0000-0000-0000-000000000010', 'valentina.costa', 'Valentina Costa',  'https://i.pravatar.cc/150?img=20', 'Alla ricerca della prossima meta esotica.')
on conflict (id) do nothing;

-- 3) Experiences (10 viaggi, 10 escursioni, 10 attivita bici/kayak/sup) ---

insert into experiences (id, user_id, title, category, start_date, end_date, location_text, notes, visibility)
values
  ('b0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'Due settimane a Tokyo',        'viaggio',    '2026-01-10', '2026-01-18', 'Tokyo, Giappone',            'Tra quartieri iper moderni e templi antichi, un viaggio pieno di contrasti.', 'public'),
  ('b0000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000002', 'Weekend a Lisbona',            'viaggio',    '2026-02-05', '2026-02-10', 'Lisbona, Portogallo',        'Tram gialli, fado e tramonti sul Tago.', 'public'),
  ('b0000000-0000-0000-0000-000000000007', 'a0000000-0000-0000-0000-000000000003', 'New York in autunno',         'viaggio',    '2026-02-20', '2026-02-27', 'New York, USA',              'Central Park, skyline e tanta energia della citta.', 'public'),
  ('b0000000-0000-0000-0000-000000000010','a0000000-0000-0000-0000-000000000004', 'Marrakech e il deserto',       'viaggio',    '2026-03-08', '2026-03-14', 'Marrakech, Marocco',         'Souk coloratissimi e una notte sotto le stelle nel deserto.', 'public'),
  ('b0000000-0000-0000-0000-000000000013','a0000000-0000-0000-0000-000000000005', 'Bangkok e le isole',           'viaggio',    '2026-03-25', '2026-04-02', 'Bangkok, Tailandia',         'Templi dorati, street food e spiagge cristalline.', 'public'),
  ('b0000000-0000-0000-0000-000000000016','a0000000-0000-0000-0000-000000000006', 'Islanda on the road',          'viaggio',    '2026-04-10', '2026-04-16', 'Reykjavik, Islanda',         'Cascate, geyser e aurore boreali indimenticabili.', 'public'),
  ('b0000000-0000-0000-0000-000000000019','a0000000-0000-0000-0000-000000000007', 'Citta del Capo e dintorni',    'viaggio',    '2026-05-01', '2026-05-10', 'Citta del Capo, Sudafrica',  'Table Mountain, vigneti e oceano a perdita d''occhio.', 'public'),
  ('b0000000-0000-0000-0000-000000000022','a0000000-0000-0000-0000-000000000008', 'Sydney e la costa est',        'viaggio',    '2026-05-20', '2026-05-30', 'Sydney, Australia',          'Spiagge infinite e la baia piu famosa del mondo.', 'public'),
  ('b0000000-0000-0000-0000-000000000025','a0000000-0000-0000-0000-000000000009', 'Buenos Aires e il tango',      'viaggio',    '2026-06-05', '2026-06-14', 'Buenos Aires, Argentina',    'Milonghe, asado e quartieri pieni di storia.', 'public'),
  ('b0000000-0000-0000-0000-000000000028','a0000000-0000-0000-0000-000000000010', 'Bali tra spiagge e risaie',    'viaggio',    '2026-06-20', '2026-06-28', 'Bali, Indonesia',            'Templi, risaie a terrazze e onde perfette per il surf.', 'public'),

  ('b0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'Tre Cime di Lavaredo',         'escursione', '2026-01-20', '2026-01-20', 'Tre Cime di Lavaredo, Dolomiti', 'Anello classico con vista impagabile sulle tre vette.', 'public'),
  ('b0000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000002', 'Alta Via 1 delle Dolomiti',    'escursione', '2026-02-12', '2026-02-14', 'Alta Via 1, Dolomiti',       'Tre giorni di trekking tra rifugi e panorami mozzafiato.', 'public'),
  ('b0000000-0000-0000-0000-000000000008', 'a0000000-0000-0000-0000-000000000003', 'Monte Bianco base camp',       'escursione', '2026-03-01', '2026-03-02', 'Monte Bianco, Alpi',         'Avvicinamento al rifugio con neve fresca sotto i piedi.', 'public'),
  ('b0000000-0000-0000-0000-000000000011','a0000000-0000-0000-0000-000000000004', 'Cinque Torri al tramonto',     'escursione', '2026-03-16', '2026-03-16', 'Cinque Torri, Dolomiti',     'Passeggiata facile con luce dorata sulle guglie di roccia.', 'public'),
  ('b0000000-0000-0000-0000-000000000014','a0000000-0000-0000-0000-000000000005', 'Passo Gavia in inverno',       'escursione', '2026-04-04', '2026-04-05', 'Passo Gavia, Alpi',          'Silenzio assoluto e neve immacolata a perdita d''occhio.', 'public'),
  ('b0000000-0000-0000-0000-000000000017','a0000000-0000-0000-0000-000000000006', 'Alpe di Siusi in fiore',       'escursione', '2026-04-18', '2026-04-19', 'Alpe di Siusi, Dolomiti',    'Il pianoro alpino piu grande d''Europa in piena primavera.', 'public'),
  ('b0000000-0000-0000-0000-000000000020','a0000000-0000-0000-0000-000000000007', 'Gran Paradiso in quota',       'escursione', '2026-05-12', '2026-05-13', 'Gran Paradiso, Alpi',        'Camminata tra stambecchi e laghi alpini.', 'public'),
  ('b0000000-0000-0000-0000-000000000023','a0000000-0000-0000-0000-000000000008', 'Dolomiti di Brenta',           'escursione', '2026-06-01', '2026-06-02', 'Dolomiti di Brenta, Trentino', 'Ferrata leggera con vista sulle guglie piu belle del Trentino.', 'public'),
  ('b0000000-0000-0000-0000-000000000026','a0000000-0000-0000-0000-000000000009', 'Adamello glaciale',            'escursione', '2026-06-16', '2026-06-17', 'Adamello, Alpi',             'Ghiacciaio, rifugi in quota e un panorama a 360 gradi.', 'public'),
  ('b0000000-0000-0000-0000-000000000029','a0000000-0000-0000-0000-000000000010', 'Passo dello Stelvio a piedi',  'escursione', '2026-07-01', '2026-07-01', 'Passo dello Stelvio, Alpi',  'I celebri tornanti visti da un punto di vista insolito.', 'public'),

  ('b0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', 'Bici intorno al Garda',        'attivita',   '2026-01-25', '2026-01-25', 'Lago di Garda',              'Anello in bici con soste panoramiche sul lago.', 'public'),
  ('b0000000-0000-0000-0000-000000000006', 'a0000000-0000-0000-0000-000000000002', 'Kayak alle Cinque Terre',      'attivita',   '2026-02-16', '2026-02-16', 'Cinque Terre',               'Kayak tra i borghi colorati a picco sul mare.', 'public'),
  ('b0000000-0000-0000-0000-000000000009', 'a0000000-0000-0000-0000-000000000003', 'SUP sul Lago di Como',         'attivita',   '2026-03-04', '2026-03-04', 'Lago di Como',               'Acqua piatta e ville storiche viste dal pelo dell''acqua.', 'public'),
  ('b0000000-0000-0000-0000-000000000012','a0000000-0000-0000-0000-000000000004', 'Bici nel Chianti',             'attivita',   '2026-03-19', '2026-03-19', 'Chianti, Toscana',           'Colline, vigneti e cipressi lungo strade sterrate.', 'public'),
  ('b0000000-0000-0000-0000-000000000015','a0000000-0000-0000-0000-000000000005', 'Kayak in Costiera Amalfitana', 'attivita',   '2026-04-07', '2026-04-07', 'Costiera Amalfitana',        'Grotte marine e acqua turchese lungo la costa.', 'public'),
  ('b0000000-0000-0000-0000-000000000018','a0000000-0000-0000-0000-000000000006', 'SUP in Costa Smeralda',        'attivita',   '2026-04-22', '2026-04-22', 'Costa Smeralda, Sardegna',   'Acqua cristallina e calette raggiungibili solo dal mare.', 'public'),
  ('b0000000-0000-0000-0000-000000000021','a0000000-0000-0000-0000-000000000007', 'Bici sulla Ciclabile delle Dolomiti', 'attivita', '2026-05-15', '2026-05-15', 'Ciclabile delle Dolomiti',  'Percorso pianeggiante immerso nelle vette dolomitiche.', 'public'),
  ('b0000000-0000-0000-0000-000000000024','a0000000-0000-0000-0000-000000000008', 'Kayak alle Isole Tremiti',     'attivita',   '2026-06-04', '2026-06-04', 'Isole Tremiti',              'Grotte e falesie esplorate in kayak tra acque limpide.', 'public'),
  ('b0000000-0000-0000-0000-000000000027','a0000000-0000-0000-0000-000000000009', 'SUP sul Lago Maggiore',        'attivita',   '2026-06-19', '2026-06-19', 'Lago Maggiore',              'Isole Borromee viste da un punto di vista diverso.', 'public'),
  ('b0000000-0000-0000-0000-000000000030','a0000000-0000-0000-0000-000000000010', 'Bici sulla Via Claudia Augusta','attivita',  '2026-07-04', '2026-07-04', 'Via Claudia Augusta',        'Antica strada romana percorsa in bici tra Italia e Austria.', 'public')
on conflict (id) do nothing;

-- 3b) Mark demo experiences as completed so they show up in the feed -------
-- All original start_date values are before 2026-08-01, so this keeps the
-- chk_dates_valid (end_date >= start_date) constraint satisfied.
alter table experiences disable trigger trg_block_locked_experience_edit;

update experiences
set end_date = '2026-08-01',
    status = 'publishable',
    overall_rating = 4 + (abs(hashtext(id::text)) % 2),
    activity_type = case
      when category = 'escursione' then 'trekking'
      when title ilike '%bici%' then 'ciclismo'
      when title ilike '%kayak%' then 'kayak'
      when title ilike '%sup%' then 'sup'
      else category
    end,
    difficulty = case
      when category = 'escursione' then 'medium'
      when category = 'attivita' then 'easy'
      else null
    end,
    area_text = location_text,
    country_code = case
      when location_text ilike any (array['%Dolomiti%', '%Alpi%', '%Italia%', '%Toscana%', '%Sardegna%', '%Garda%', '%Como%', '%Maggiore%', '%Tremiti%', '%Cinque Terre%', '%Amalfitana%'])
        then 'IT'
      else null
    end,
    features = case
      when title ilike '%Tre Cime%' then array['pranzo in baita', 'panorama', 'rifugio']
      when category = 'escursione' then array['panorama', 'rifugio']
      when category = 'viaggio' then array['cultura', 'ristoranti']
      else array['outdoor', 'panorama']
    end,
    discovery_status = 'eligible'
where id::text like 'b0000000-0000-0000-0000-%';

  update experiences
  set start_date = '2026-08-01'
  where id = 'b0000000-0000-0000-0000-000000000002';

alter table experiences enable trigger trg_block_locked_experience_edit;

-- 4) Photos (3 per experience, demo images) --------------------------------
-- The anti-FOMO trigger checks auth.uid(), which is null in the SQL editor,
-- so it is temporarily disabled only for this seed insert.

alter table experience_photos disable trigger trg_validate_photo_insert;

insert into experience_photos (experience_id, user_id, storage_path, sort_order)
select
  e.id,
  e.user_id,
  'https://picsum.photos/seed/' || replace(e.id::text, '-', '') || '-' || n || '/900/1100',
  n - 1
from experiences e
cross join generate_series(1, 3) as n;

alter table experience_photos enable trigger trg_validate_photo_insert;

-- 5) Point-by-point notes (one highlight per experience) -------------------
-- Same auth.uid() issue as the photos trigger above, plus these experiences
-- are now 'publishable' (step 3b), which would otherwise be blocked as finalized.

alter table experience_points disable trigger trg_validate_point_day_number;
alter table experience_points disable trigger trg_block_locked_experience_points;

insert into experience_points (experience_id, type, title, rating, note)
select
  e.id,
  case e.category
    when 'viaggio' then 'tappa'
    when 'escursione' then 'punto panoramico'
    else 'attivita'
  end,
  e.title,
  4 + (abs(hashtext(e.id::text)) % 2),
  'Esperienza consigliata, da rifare.'
from experiences e;

alter table experience_points enable trigger trg_validate_point_day_number;
alter table experience_points enable trigger trg_block_locked_experience_points;
