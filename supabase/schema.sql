-- brands 테이블 (brand_config 대체)
create table if not exists brands (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  name text not null,
  brand_color text not null default '#6366f1',
  logo_url text,
  service_name text not null,
  is_active boolean not null default true,
  expires_at timestamptz,
  created_at timestamptz default now()
);

-- frames (brand_id 추가)
create table if not exists frames (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references brands(id) on delete cascade,
  name text not null,
  thumbnail_url text not null,
  sort_order integer default 0,
  created_at timestamptz default now()
);

-- ai_styles (brand_id 추가)
create table if not exists ai_styles (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references brands(id) on delete cascade,
  keyword text not null,
  mood_image_url text not null,
  created_at timestamptz default now()
);

-- sessions (brand_id 추가)
create table if not exists sessions (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references brands(id) on delete cascade,
  mode text not null check (mode in ('frame', 'ai')),
  final_image_url text,
  qr_saved boolean default false,
  created_at timestamptz default now()
);

-- ads 테이블
create table if not exists ads (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid references brands(id) on delete cascade,
  title text,
  image_url text not null,
  link_url text,
  is_active boolean not null default true,
  created_at timestamptz default now()
);

-- RLS
alter table brands enable row level security;
alter table frames enable row level security;
alter table ai_styles enable row level security;
alter table sessions enable row level security;
alter table ads enable row level security;

drop policy if exists "brands read" on brands;
drop policy if exists "brands write" on brands;
create policy "brands read" on brands for select using (true);
create policy "brands write" on brands for all using (auth.role() = 'authenticated');

drop policy if exists "frames read" on frames;
drop policy if exists "frames write" on frames;
create policy "frames read" on frames for select using (true);
create policy "frames write" on frames for all using (auth.role() = 'authenticated');

drop policy if exists "ai_styles read" on ai_styles;
drop policy if exists "ai_styles write" on ai_styles;
create policy "ai_styles read" on ai_styles for select using (true);
create policy "ai_styles write" on ai_styles for all using (auth.role() = 'authenticated');

drop policy if exists "sessions insert" on sessions;
drop policy if exists "sessions select" on sessions;
create policy "sessions insert" on sessions for insert with check (true);
create policy "sessions select" on sessions for select using (auth.role() = 'authenticated');

drop policy if exists "ads read" on ads;
drop policy if exists "ads write" on ads;
create policy "ads read" on ads for select using (true);
create policy "ads write" on ads for all using (auth.role() = 'authenticated');

-- Storage buckets
-- insert into storage.buckets (id, name, public) values ('frames', 'frames', true) on conflict do nothing;
-- insert into storage.buckets (id, name, public) values ('ai-styles', 'ai-styles', true) on conflict do nothing;
-- insert into storage.buckets (id, name, public) values ('ads', 'ads', true) on conflict do nothing;
-- insert into storage.buckets (id, name, public) values ('logos', 'logos', true) on conflict do nothing;

-- Migration: 프레임 스타일 가이드, AI 스타일 레퍼런스 + 프롬프트
alter table frames add column if not exists style_guide_url text;
alter table ai_styles add column if not exists reference_image_url text;
alter table ai_styles add column if not exists prompt text;
