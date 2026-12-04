-- Mich Empire Cakes Supabase foundation
-- Apply manually in the Supabase SQL editor. This preview does not connect by default.

create table if not exists public.categories (
  id text primary key,
  slug text unique not null,
  name text not null,
  blurb text not null,
  image text,
  sort_order integer not null default 0,
  is_active boolean not null default true
);

create table if not exists public.products (
  id text primary key,
  slug text unique not null,
  category_slug text not null references public.categories(slug),
  name text not null,
  short_description text not null,
  image text,
  base_price integer not null,
  price_label text not null default 'From',
  price_model text not null,
  customization jsonb not null default '{}'::jsonb,
  bulk_rules jsonb not null default '[]'::jsonb,
  lead_time_hours integer not null default 0,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  sort_order integer not null default 0
);

create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  phone text not null,
  fulfilment text not null,
  address text not null default '',
  note text not null default '',
  estimated_total integer not null,
  status text not null default 'new',
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_slug text not null,
  product_name text not null,
  qty integer not null,
  selections jsonb not null default '{}'::jsonb,
  line_total integer not null,
  group_label text not null,
  event_date date
);

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
  );
$$;

alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.site_settings enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.admin_users enable row level security;

create policy "Public can read active categories"
on public.categories for select
to anon, authenticated
using (is_active = true);

create policy "Public can read active products"
on public.products for select
to anon, authenticated
using (is_active = true);

create policy "Public can read site settings"
on public.site_settings for select
to anon, authenticated
using (true);

create policy "Public can insert orders"
on public.orders for insert
to anon, authenticated
with check (true);

create policy "Public can insert order items"
on public.order_items for insert
to anon, authenticated
with check (true);

create policy "Admins can read categories"
on public.categories for select
to authenticated
using (public.is_admin());

create policy "Admins can manage categories"
on public.categories for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "Admins can manage products"
on public.products for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "Admins can manage site settings"
on public.site_settings for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "Admins can read and manage orders"
on public.orders for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "Admins can read and manage order items"
on public.order_items for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "Admins can manage admin users"
on public.admin_users for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- Public Storage bucket `product-images` can hold product photos.
-- comment-only setup: run `insert into storage.buckets (id, name, public) values (...)`
-- for the public product-images bucket, without connecting or uploading files here.
