create table if not exists places (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  city text not null,
  district text,
  price numeric(10,2) not null,
  score numeric(3,1) not null default 0,
  reviews_count integer not null default 0,
  open_until text,
  vegan boolean not null default false,
  own_meat boolean not null default false,
  delivery boolean not null default false,
  is_24h boolean not null default false,
  description text,
  lat double precision not null,
  lng double precision not null,
  source text not null default 'user',
  created_at timestamptz not null default now()
);

create table if not exists reviews (
  id uuid primary key default gen_random_uuid(),
  place_id uuid not null references places(id) on delete cascade,
  author_id uuid,
  meat_score integer check (meat_score between 1 and 10),
  sauce_score integer check (sauce_score between 1 and 10),
  size_score integer check (size_score between 1 and 10),
  value_score integer check (value_score between 1 and 10),
  body text,
  created_at timestamptz not null default now()
);

create table if not exists favorites (
  user_id uuid not null,
  place_id uuid not null references places(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, place_id)
);

create table if not exists submission_queue (
  id uuid primary key default gen_random_uuid(),
  payload jsonb not null,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);
