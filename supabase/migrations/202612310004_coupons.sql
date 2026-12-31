-- US-008: training coupons and the coupon applied to a cart.
-- Apply in the Supabase SQL editor after 202612310003_addresses.sql.

create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  discount_type text not null check (discount_type in ('percent', 'fixed')),
  discount_value integer not null check (discount_value >= 0),
  max_discount_paise integer check (max_discount_paise is null or max_discount_paise >= 0),
  min_cart_paise integer not null default 0 check (min_cart_paise >= 0),
  starts_at timestamptz,
  ends_at timestamptz,
  usage_limit integer check (usage_limit is null or usage_limit >= 0),
  per_customer_limit integer check (per_customer_limit is null or per_customer_limit >= 0),
  is_active boolean not null default true,
  eligible_product_ids uuid[],
  eligible_categories text[],
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.carts
  add column if not exists coupon_id uuid references public.coupons (id);

alter table public.coupons enable row level security;

revoke all on table public.coupons from anon, authenticated;
grant select, insert, update, delete on table public.coupons to service_role;

drop trigger if exists coupons_set_updated_at on public.coupons;
create trigger coupons_set_updated_at
before update on public.coupons
for each row
execute function public.set_updated_at();

insert into public.coupons (
  code,
  discount_type,
  discount_value,
  min_cart_paise,
  is_active
)
values ('VWONCTC', 'percent', 10, 0, true)
on conflict (code) do update
set
  discount_type = excluded.discount_type,
  discount_value = excluded.discount_value,
  min_cart_paise = excluded.min_cart_paise,
  is_active = excluded.is_active;
