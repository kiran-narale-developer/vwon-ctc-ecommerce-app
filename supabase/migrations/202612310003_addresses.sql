-- US-007: customer addresses and the current checkout shipping selection.
-- Apply in the Supabase SQL editor after 202612310002_products_and_carts.sql.

create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles (id) on delete cascade,
  recipient_name text not null,
  line1 text not null,
  line2 text,
  city text not null,
  state_region text not null,
  postal_code text not null,
  country text not null,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists addresses_customer_id_idx on public.addresses (customer_id);

create unique index if not exists addresses_one_default_per_customer
  on public.addresses (customer_id)
  where is_default;

create table if not exists public.checkout_shipping (
  customer_id uuid primary key references public.profiles (id) on delete cascade,
  address_id uuid references public.addresses (id) on delete set null,
  recipient_name text not null,
  line1 text not null,
  line2 text,
  city text not null,
  state_region text not null,
  postal_code text not null,
  country text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.addresses enable row level security;
alter table public.checkout_shipping enable row level security;

drop policy if exists addresses_own_rows on public.addresses;
create policy addresses_own_rows
  on public.addresses
  for all
  to authenticated
  using (customer_id = auth.uid())
  with check (customer_id = auth.uid());

drop policy if exists checkout_shipping_own_rows on public.checkout_shipping;
create policy checkout_shipping_own_rows
  on public.checkout_shipping
  for all
  to authenticated
  using (customer_id = auth.uid())
  with check (customer_id = auth.uid());

revoke all on table public.addresses from anon, authenticated;
revoke all on table public.checkout_shipping from anon, authenticated;

grant select, insert, update, delete on table public.addresses to authenticated;
grant select, insert, update, delete on table public.checkout_shipping to authenticated;

grant select, insert, update, delete on table public.addresses to service_role;
grant select, insert, update, delete on table public.checkout_shipping to service_role;

drop trigger if exists addresses_set_updated_at on public.addresses;
create trigger addresses_set_updated_at
before update on public.addresses
for each row
execute function public.set_updated_at();

drop trigger if exists checkout_shipping_set_updated_at on public.checkout_shipping;
create trigger checkout_shipping_set_updated_at
before update on public.checkout_shipping
for each row
execute function public.set_updated_at();
