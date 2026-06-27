-- ── Schema ──────────────────────────────────────────────────────────────
create table if not exists parks (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  address text,
  features text
);

create table if not exists kids (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  parent_name text,
  parent_email text,
  parent_phone text          -- E.164, e.g. +12015550123 (for WhatsApp/SMS)
);

create table if not exists checkins (
  id uuid primary key default gen_random_uuid(),
  kid_id uuid references kids(id),
  park_id uuid references parks(id),
  started_at timestamptz default now(),
  expected_end timestamptz,
  ended_at timestamptz,
  status text default 'active'   -- 'active' | 'ended'
);

-- Plans are intentions for later today / tomorrow (vs. checkins = here now).
create table if not exists plans (
  id uuid primary key default gen_random_uuid(),
  kid_id uuid references kids(id),
  park_id uuid references parks(id),   -- nullable: park undecided
  play_date date not null,
  time_note text,                      -- 'morning' | 'after nap' | '3pm' | etc.
  note text,
  created_at timestamptz default now()
);

-- Helps the live kid-facing map subscribe to changes (Supabase Realtime).
-- alter publication supabase_realtime add table checkins;

-- ── Seed: the four Secaucus parks ───────────────────────────────────────
insert into parks (name, address, features) values
  ('Buchmuller Park',        '300 Flanagan Way',        'big playground, splash pad, fields'),
  ('Mill Creek Point Park',  '1 Mill Creek Dr',         'waterfront, small playground, paths'),
  ('Schmidt''s Woods',       '700 Born St',             'shaded playground, picnic area'),
  ('Laurel Hill Park',       '50 New County Rd',         'fields, climbing rock, trails');

-- ── Seed: a few demo families (use FAKE data on stage) ──────────────────
insert into kids (name, parent_name, parent_email, parent_phone) values
  ('Lily',  'You',     'you@example.com',         '+12015550100'),
  ('Emma',  'Dana',    'emma.parent@example.com', '+12015550101'),
  ('Noah',  'Priya',   'noah.parent@example.com', '+12015550102'),
  ('Aria',  'Sam',     'aria.parent@example.com', '+12015550103'),
  ('Leo',   'Marcus',  'leo.parent@example.com',  '+12015550104');
