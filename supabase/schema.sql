
-- Cafe POS v1 schema. Run in Supabase SQL Editor.
create table if not exists public.cafes(
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references auth.users(id) on delete cascade,
 name text not null, slug text not null unique,
 currency text not null default 'INR', tax_percent numeric not null default 5,
 upi_id text, swiggy_url text, zomato_url text, created_at timestamptz not null default now());
create table if not exists public.menu_items(
 id uuid primary key default gen_random_uuid(),
 cafe_id uuid not null references public.cafes(id) on delete cascade,
 name text not null, price numeric not null check(price>=0),
 category text not null default 'General', is_veg boolean not null default true,
 available boolean not null default true, created_at timestamptz not null default now());
create table if not exists public.orders(
 id uuid primary key default gen_random_uuid(),
 cafe_id uuid not null references public.cafes(id) on delete cascade,
 customer_name text, table_no text,
 status text not null default 'new' check(status in ('new','preparing','done','cancelled')),
 payment_status text not null default 'unpaid' check(payment_status in ('unpaid','paid')),
 payment_method text check(payment_method in ('cash','upi','card')),
 source text not null default 'qr' check(source in ('qr','counter','swiggy','zomato','manual')),
 subtotal numeric not null default 0, tax numeric not null default 0, total numeric not null default 0,
 created_at timestamptz not null default now());
create table if not exists public.order_items(
 id uuid primary key default gen_random_uuid(),
 order_id uuid not null references public.orders(id) on delete cascade,
 menu_item_id uuid references public.menu_items(id) on delete set null,
 name text not null, price numeric not null check(price>=0), qty int not null check(qty>0 and qty<=99));
alter table public.cafes enable row level security;
alter table public.menu_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
-- GRANTS (required, RLS alone is not enough)
grant select,insert,update,delete on public.cafes,public.menu_items,public.orders,public.order_items to authenticated;
grant select on public.cafes,public.menu_items to anon;
grant insert on public.orders,public.order_items to anon;
-- NOTE: anon deliberately has NO select on orders. Order ids are generated
-- server-side; a public read policy would expose every cafe's customer orders.
-- Owner policies
drop policy if exists cafes_owner on public.cafes;
create policy cafes_owner on public.cafes for all using(auth.uid()=owner_id) with check(auth.uid()=owner_id);
drop policy if exists cafes_public_read on public.cafes;
create policy cafes_public_read on public.cafes for select using(true);
drop policy if exists menu_owner on public.menu_items;
create policy menu_owner on public.menu_items for all using(exists(select 1 from public.cafes c where c.id=cafe_id and c.owner_id=auth.uid())) with check(exists(select 1 from public.cafes c where c.id=cafe_id and c.owner_id=auth.uid()));
drop policy if exists menu_public_read on public.menu_items;
create policy menu_public_read on public.menu_items for select using(available=true);
drop policy if exists orders_owner on public.orders;
create policy orders_owner on public.orders for all using(exists(select 1 from public.cafes c where c.id=cafe_id and c.owner_id=auth.uid())) with check(exists(select 1 from public.cafes c where c.id=cafe_id and c.owner_id=auth.uid()));
drop policy if exists orders_public_insert on public.orders;
create policy orders_public_insert on public.orders for insert with check(source='qr' and exists(select 1 from public.cafes c where c.id=cafe_id));
drop policy if exists items_owner on public.order_items;
create policy items_owner on public.order_items for all using(exists(select 1 from public.orders o join public.cafes c on c.id=o.cafe_id where o.id=order_id and c.owner_id=auth.uid())) with check(exists(select 1 from public.orders o join public.cafes c on c.id=o.cafe_id where o.id=order_id and c.owner_id=auth.uid()));
drop policy if exists items_public_insert on public.order_items;
create policy items_public_insert on public.order_items for insert with check(exists(select 1 from public.orders o where o.id=order_id));

-- Multi-outlet ready: one owner can have many cafes/outlets (no unique owner_id).

-- Aggregator Hub migration (safe to re-run on existing DBs)
alter table public.cafes add column if not exists swiggy_url text;
alter table public.cafes add column if not exists zomato_url text;
alter table public.orders drop constraint if exists orders_source_check;
alter table public.orders add constraint orders_source_check check(source in ('qr','counter','swiggy','zomato','manual'));

-- Legal/security hardening migration (safe to re-run on existing DBs)
drop policy if exists orders_public_read on public.orders;
revoke select on public.orders from anon;
alter table public.order_items drop constraint if exists order_items_qty_check;
alter table public.order_items add constraint order_items_qty_check check(qty>0 and qty<=99);
