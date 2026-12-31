-- US-004: catalogue products and the cart rows needed for Add to Cart.
-- Apply in the Supabase SQL editor after 202612310001_profiles.sql.

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  sku text not null unique,
  slug text not null unique,
  name text not null,
  description text not null,
  full_description text not null,
  image_url text not null,
  category text not null,
  price_paise integer not null check (price_paise >= 0),
  stock_quantity integer not null check (stock_quantity >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_category_idx on public.products (category);
create index if not exists products_is_active_idx on public.products (is_active);

create table if not exists public.carts (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null unique references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  cart_id uuid not null references public.carts (id) on delete cascade,
  product_id uuid not null references public.products (id),
  quantity integer not null check (quantity >= 1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (cart_id, product_id)
);

create index if not exists cart_items_cart_id_idx on public.cart_items (cart_id);

alter table public.products enable row level security;
alter table public.carts enable row level security;
alter table public.cart_items enable row level security;

drop policy if exists products_select_active_or_admin on public.products;
create policy products_select_active_or_admin
  on public.products
  for select
  to authenticated
  using (is_active = true or public.is_admin());

drop policy if exists carts_own_rows on public.carts;
create policy carts_own_rows
  on public.carts
  for all
  to authenticated
  using (customer_id = auth.uid())
  with check (customer_id = auth.uid());

drop policy if exists cart_items_own_rows on public.cart_items;
create policy cart_items_own_rows
  on public.cart_items
  for all
  to authenticated
  using (
    exists (
      select 1
      from public.carts
      where carts.id = cart_items.cart_id
        and carts.customer_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1
      from public.carts
      where carts.id = cart_items.cart_id
        and carts.customer_id = auth.uid()
    )
  );

revoke all on table public.products from anon, authenticated;
revoke all on table public.carts from anon, authenticated;
revoke all on table public.cart_items from anon, authenticated;

grant select on table public.products to authenticated;
grant select, insert, update, delete on table public.carts to authenticated;
grant select, insert, update, delete on table public.cart_items to authenticated;

grant select, insert, update, delete on table public.products to service_role;
grant select, insert, update, delete on table public.carts to service_role;
grant select, insert, update, delete on table public.cart_items to service_role;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
before update on public.products
for each row
execute function public.set_updated_at();

drop trigger if exists carts_set_updated_at on public.carts;
create trigger carts_set_updated_at
before update on public.carts
for each row
execute function public.set_updated_at();

drop trigger if exists cart_items_set_updated_at on public.cart_items;
create trigger cart_items_set_updated_at
before update on public.cart_items
for each row
execute function public.set_updated_at();
