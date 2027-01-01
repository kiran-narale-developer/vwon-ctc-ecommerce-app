-- US-010: orders, order items, coupon redemptions, and idempotent checkout.
-- Apply in the Supabase SQL editor after 202612310004_coupons.sql.

create sequence if not exists public.order_number_seq;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_id uuid not null references public.profiles (id),
  status text not null check (
    status in ('Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled', 'Failed')
  ),
  currency text not null default 'INR',
  subtotal_paise integer not null check (subtotal_paise >= 0),
  discount_paise integer not null check (discount_paise >= 0),
  shipping_paise integer not null check (shipping_paise >= 0),
  tax_paise integer not null check (tax_paise >= 0),
  total_paise integer not null check (total_paise >= 0),
  coupon_code text,
  shipping_recipient_name text not null,
  shipping_line1 text not null,
  shipping_line2 text,
  shipping_city text not null,
  shipping_state_region text not null,
  shipping_postal_code text not null,
  shipping_country text not null,
  payment_status text not null check (payment_status in ('simulated_paid', 'simulated_failed')),
  payment_mask text,
  stock_restored boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (discount_paise <= subtotal_paise),
  check (total_paise = subtotal_paise - discount_paise + shipping_paise + tax_paise)
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id),
  sku_snapshot text not null,
  name_snapshot text not null,
  image_url_snapshot text not null,
  unit_price_paise integer not null check (unit_price_paise >= 0),
  quantity integer not null check (quantity >= 1),
  line_total_paise integer not null check (line_total_paise >= 0)
);

create table if not exists public.coupon_redemptions (
  id uuid primary key default gen_random_uuid(),
  coupon_id uuid not null references public.coupons (id),
  customer_id uuid not null references public.profiles (id),
  order_id uuid not null unique references public.orders (id),
  discount_paise integer not null check (discount_paise >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.idempotency_keys (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles (id),
  key text not null,
  order_id uuid references public.orders (id),
  created_at timestamptz not null default now(),
  unique (customer_id, key)
);

create index if not exists orders_customer_created_idx
  on public.orders (customer_id, created_at desc);
create index if not exists order_items_order_id_idx
  on public.order_items (order_id);
create index if not exists coupon_redemptions_coupon_customer_idx
  on public.coupon_redemptions (coupon_id, customer_id);

alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.coupon_redemptions enable row level security;
alter table public.idempotency_keys enable row level security;

drop policy if exists orders_select_own on public.orders;
create policy orders_select_own
  on public.orders
  for select
  to authenticated
  using (customer_id = auth.uid() or public.is_admin());

drop policy if exists order_items_select_own on public.order_items;
create policy order_items_select_own
  on public.order_items
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.orders
      where orders.id = order_items.order_id
        and (orders.customer_id = auth.uid() or public.is_admin())
    )
  );

drop policy if exists coupon_redemptions_select_own on public.coupon_redemptions;
create policy coupon_redemptions_select_own
  on public.coupon_redemptions
  for select
  to authenticated
  using (customer_id = auth.uid() or public.is_admin());

revoke all on table public.orders from anon, authenticated;
revoke all on table public.order_items from anon, authenticated;
revoke all on table public.coupon_redemptions from anon, authenticated;
revoke all on table public.idempotency_keys from anon, authenticated;

grant select on table public.orders to authenticated;
grant select on table public.order_items to authenticated;
grant select on table public.coupon_redemptions to authenticated;

grant select, insert, update, delete on table public.orders to service_role;
grant select, insert, update, delete on table public.order_items to service_role;
grant select, insert, update, delete on table public.coupon_redemptions to service_role;
grant select, insert, update, delete on table public.idempotency_keys to service_role;
grant usage, select on sequence public.order_number_seq to service_role;

drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at
before update on public.orders
for each row
execute function public.set_updated_at();

create or replace function public.create_customer_order(
  p_customer_id uuid,
  p_idempotency_key text,
  p_payment_mask text,
  p_coupon_id uuid,
  p_coupon_code text,
  p_subtotal_paise integer,
  p_discount_paise integer,
  p_shipping_paise integer,
  p_tax_paise integer,
  p_total_paise integer,
  p_shipping jsonb,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_existing public.idempotency_keys%rowtype;
  v_order public.orders%rowtype;
  v_cart_id uuid;
  v_item jsonb;
  v_product public.products%rowtype;
  v_order_number text;
  v_inserted_key boolean := false;
begin
  if p_customer_id is null or coalesce(trim(p_idempotency_key), '') = '' then
    raise exception 'IDEMPOTENCY_REQUIRED';
  end if;

  select *
    into v_existing
  from public.idempotency_keys
  where customer_id = p_customer_id
    and key = p_idempotency_key
  for update;

  if found then
    if v_existing.order_id is null then
      raise exception 'ORDER_IN_PROGRESS';
    end if;

    select * into v_order from public.orders where id = v_existing.order_id;
    return jsonb_build_object(
      'replayed', true,
      'orderId', v_order.id,
      'orderNumber', v_order.order_number
    );
  end if;

  insert into public.idempotency_keys (customer_id, key)
  values (p_customer_id, p_idempotency_key);
  v_inserted_key := true;

  select id into v_cart_id
  from public.carts
  where customer_id = p_customer_id
  for update;

  if v_cart_id is null or jsonb_array_length(p_items) = 0 then
    raise exception 'CART_EMPTY';
  end if;

  if (
    select count(*)
    from public.cart_items
    where cart_id = v_cart_id
  ) <> jsonb_array_length(p_items) then
    raise exception 'STOCK_CONFLICT';
  end if;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    if not exists (
      select 1
      from public.cart_items
      where cart_id = v_cart_id
        and product_id = (v_item->>'productId')::uuid
        and quantity = (v_item->>'quantity')::integer
    ) then
      raise exception 'STOCK_CONFLICT';
    end if;

    select * into v_product
    from public.products
    where id = (v_item->>'productId')::uuid
    for update;

    if not found or v_product.is_active is not true then
      raise exception 'STOCK_CONFLICT';
    end if;

    if v_product.price_paise <> (v_item->>'unitPricePaise')::integer then
      raise exception 'PRICE_CHANGED';
    end if;

    if v_product.stock_quantity < (v_item->>'quantity')::integer then
      raise exception 'STOCK_CONFLICT';
    end if;

    if (v_item->>'lineTotalPaise')::integer
      <> v_product.price_paise * (v_item->>'quantity')::integer then
      raise exception 'PRICE_CHANGED';
    end if;

    update public.products
    set stock_quantity = stock_quantity - (v_item->>'quantity')::integer
    where id = v_product.id;
  end loop;

  v_order_number :=
    'VWON-' || to_char(timezone('utc', now()), 'YYYY') || '-' ||
    lpad(nextval('public.order_number_seq')::text, 6, '0');

  insert into public.orders (
    order_number,
    customer_id,
    status,
    currency,
    subtotal_paise,
    discount_paise,
    shipping_paise,
    tax_paise,
    total_paise,
    coupon_code,
    shipping_recipient_name,
    shipping_line1,
    shipping_line2,
    shipping_city,
    shipping_state_region,
    shipping_postal_code,
    shipping_country,
    payment_status,
    payment_mask,
    stock_restored
  )
  values (
    v_order_number,
    p_customer_id,
    'Confirmed',
    'INR',
    p_subtotal_paise,
    p_discount_paise,
    p_shipping_paise,
    p_tax_paise,
    p_total_paise,
    p_coupon_code,
    p_shipping->>'recipientName',
    p_shipping->>'line1',
    nullif(p_shipping->>'line2', ''),
    p_shipping->>'city',
    p_shipping->>'stateRegion',
    p_shipping->>'postalCode',
    p_shipping->>'country',
    'simulated_paid',
    p_payment_mask,
    false
  )
  returning * into v_order;

  insert into public.order_items (
    order_id,
    product_id,
    sku_snapshot,
    name_snapshot,
    image_url_snapshot,
    unit_price_paise,
    quantity,
    line_total_paise
  )
  select
    v_order.id,
    products.id,
    products.sku,
    products.name,
    products.image_url,
    products.price_paise,
    (item->>'quantity')::integer,
    products.price_paise * (item->>'quantity')::integer
  from jsonb_array_elements(p_items) as item
  join public.products on products.id = (item->>'productId')::uuid;

  if p_coupon_id is not null then
    insert into public.coupon_redemptions (
      coupon_id,
      customer_id,
      order_id,
      discount_paise
    )
    values (
      p_coupon_id,
      p_customer_id,
      v_order.id,
      p_discount_paise
    );
  end if;

  delete from public.cart_items where cart_id = v_cart_id;
  update public.carts set coupon_id = null where id = v_cart_id;

  update public.idempotency_keys
  set order_id = v_order.id
  where customer_id = p_customer_id
    and key = p_idempotency_key;

  return jsonb_build_object(
    'replayed', false,
    'orderId', v_order.id,
    'orderNumber', v_order.order_number
  );
exception
  when others then
    if v_inserted_key then
      delete from public.idempotency_keys
      where customer_id = p_customer_id
        and key = p_idempotency_key
        and order_id is null;
    end if;
    raise;
end;
$$;

revoke all on function public.create_customer_order(
  uuid, text, text, uuid, text, integer, integer, integer, integer, integer, jsonb, jsonb
) from public, anon, authenticated;
grant execute on function public.create_customer_order(
  uuid, text, text, uuid, text, integer, integer, integer, integer, integer, jsonb, jsonb
) to service_role;
