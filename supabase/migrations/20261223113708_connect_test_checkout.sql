-- Sandbox data is separate from tips, chapters and live entitlements.
create table public.connect_test_authors (
  author_id uuid primary key references public.profiles(id) on delete cascade,
  account_id text unique not null check (account_id like 'acct_%')
);
create table public.connect_test_chapters (
  id uuid primary key default gen_random_uuid(),
  story_id uuid unique not null references public.stories(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (length(title) between 1 and 120),
  body text not null check (length(body) between 1 and 50000),
  cents integer not null check (cents between 100 and 10000)
);
create index on public.connect_test_chapters(author_id);
create table public.connect_test_orders (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid not null,
  author_id uuid not null,
  account_id text not null,
  chapter_id uuid,
  story_id uuid,
  request_id uuid not null,
  cents integer not null check (cents between 100 and 10000),
  fee integer generated always as ((cents + 5) / 10) stored,
  session_id text unique,
  intent_id text unique,
  state text not null default 'pending' check (state in ('pending','paid','expired','reversed')),
  created_at timestamptz not null default now(),
  unique (buyer_id, request_id),
  check (buyer_id <> author_id),
  check (state <> 'paid' or (session_id is not null and intent_id is not null))
);
create unique index connect_test_one_purchase on public.connect_test_orders(buyer_id,chapter_id)
  where chapter_id is not null and state in ('pending','paid');
create index on public.connect_test_orders(author_id, created_at desc);
alter table public.connect_test_authors enable row level security;
alter table public.connect_test_chapters enable row level security;
alter table public.connect_test_orders enable row level security;
revoke all on public.connect_test_authors, public.connect_test_chapters, public.connect_test_orders from public, anon, authenticated;
grant select,insert on public.connect_test_authors, public.connect_test_chapters to service_role;
grant select,insert,update on public.connect_test_orders to service_role;
