-- US-011: cancel an owned training order and restore stock once.
-- Apply in the Supabase SQL editor after 202701010001_orders.sql.

create or replace function public.cancel_customer_order(
  p_customer_id uuid,
  p_order_number text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_item public.order_items%rowtype;
begin
  if p_customer_id is null or coalesce(trim(p_order_number), '') = '' then
    raise exception 'ORDER_NOT_FOUND';
  end if;

  select *
    into v_order
  from public.orders
  where customer_id = p_customer_id
    and order_number = p_order_number
  for update;

  if not found then
    raise exception 'ORDER_NOT_FOUND';
  end if;

  if v_order.status = 'Cancelled' then
    return jsonb_build_object(
      'orderNumber', v_order.order_number,
      'status', v_order.status,
      'alreadyCancelled', true
    );
  end if;

  if v_order.status not in ('Pending', 'Confirmed', 'Processing') then
    raise exception 'CANCEL_NOT_ALLOWED';
  end if;

  if v_order.stock_restored is not true then
    for v_item in
      select *
      from public.order_items
      where order_id = v_order.id
    loop
      if v_item.product_id is not null then
        update public.products
        set stock_quantity = stock_quantity + v_item.quantity
        where id = v_item.product_id;
      end if;
    end loop;
  end if;

  update public.orders
  set status = 'Cancelled',
      stock_restored = true
  where id = v_order.id
  returning * into v_order;

  return jsonb_build_object(
    'orderNumber', v_order.order_number,
    'status', v_order.status,
    'alreadyCancelled', false
  );
end;
$$;

revoke all on function public.cancel_customer_order(uuid, text) from public, anon, authenticated;
grant execute on function public.cancel_customer_order(uuid, text) to service_role;
