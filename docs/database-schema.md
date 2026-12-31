# Database schema

This document describes the planned Supabase PostgreSQL schema for the Vwon CTC E-commerce App. SQL migrations will be added in later stories. Do not change the live schema only through the dashboard.

Money is stored as integer paise. Timestamps are stored in UTC.

## Entity relationship diagram

```mermaid
erDiagram
  auth_users ||--|| profiles : has
  profiles ||--o| carts : owns
  carts ||--o{ cart_items : contains
  products ||--o{ cart_items : referenced_by
  profiles ||--o{ addresses : owns
  profiles ||--o| checkout_shipping : selects
  profiles ||--o{ orders : places
  orders ||--o{ order_items : contains
  products ||--o{ order_items : snapshotted_from
  coupons ||--o{ coupon_redemptions : redeemed_as
  profiles ||--o{ coupon_redemptions : uses
  orders ||--o| coupon_redemptions : applies
  profiles ||--o{ audit_logs : acts
  profiles ||--o{ idempotency_keys : submits
```

## Beginner-friendly overview

- `auth.users` is managed by Supabase Auth. The app does not store passwords.
- `profiles` adds the training username, display name, and role to each Auth user.
- `products` is the catalogue. Price and stock live here, not in the browser.
- Each customer has one `carts` row and many `cart_items`.
- `addresses` belong to one customer. Checkout copies the chosen address onto the order.
- `checkout_shipping` keeps the current checkout shipping choice for each customer.
- `orders` and `order_items` keep a historical snapshot so later catalogue edits do not rewrite past purchases.
- `coupons` defines discount rules. `coupon_redemptions` records actual use.
- `idempotency_keys` stops double-clicks from creating two orders.
- `audit_logs` records sensitive admin actions without secrets or card data.

## Tables

### profiles

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | Equals `auth.users.id` |
| username | text unique not null | `Username1`–`Username30` for students; admin username documented separately |
| display_name | text not null | Safe display label |
| role | text not null | `customer` or `admin` |
| created_at | timestamptz not null | Default `now()` |
| updated_at | timestamptz not null | Default `now()` |

Constraints:

- `role` check: `customer` or `admin`
- Customers cannot update `role` through RLS or API

### products

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| sku | text unique not null | Stable training SKU |
| slug | text unique not null | URL key |
| name | text not null | |
| description | text not null | Short card text |
| full_description | text not null | Detail page text |
| image_url | text not null | Controlled static or approved remote URL |
| category | text not null | For filters |
| price_paise | integer not null | `>= 0` |
| stock_quantity | integer not null | `>= 0` |
| is_active | boolean not null | Inactive products are hidden from students |
| created_at | timestamptz not null | |
| updated_at | timestamptz not null | |

Do not delete products referenced by historical orders. Archive or deactivate instead.

### carts

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| customer_id | uuid unique not null | FK `profiles.id`; one cart per customer |
| coupon_id | uuid null | FK `coupons.id` when a coupon is applied |
| created_at | timestamptz not null | |
| updated_at | timestamptz not null | |

### cart_items

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| cart_id | uuid not null | FK `carts.id` |
| product_id | uuid not null | FK `products.id` |
| quantity | integer not null | `>= 1` |
| created_at | timestamptz not null | |
| updated_at | timestamptz not null | |

Unique `(cart_id, product_id)` so the same product updates quantity instead of creating a second line.

### addresses

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| customer_id | uuid not null | FK `profiles.id` |
| recipient_name | text not null | |
| line1 | text not null | |
| line2 | text null | |
| city | text not null | |
| state_region | text not null | |
| postal_code | text not null | |
| country | text not null | |
| is_default | boolean not null | At most one default per customer |
| created_at | timestamptz not null | |
| updated_at | timestamptz not null | |

### checkout_shipping

| Column | Type | Notes |
| --- | --- | --- |
| customer_id | uuid PK | FK `profiles.id`; one current shipping selection per customer |
| address_id | uuid null | FK `addresses.id`; set when a saved address is chosen |
| recipient_name | text not null | Snapshot of the chosen shipping fields |
| line1 | text not null | |
| line2 | text null | |
| city | text not null | |
| state_region | text not null | |
| postal_code | text not null | |
| country | text not null | |
| created_at | timestamptz not null | |
| updated_at | timestamptz not null | |

US-007 stores the current checkout shipping choice here. Order creation later copies this snapshot onto the order.

### coupons

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| code | text unique not null | Stored uppercase; lookup is trim + case-insensitive |
| discount_type | text not null | `percent` or `fixed` |
| discount_value | integer not null | Percent points, or paise for fixed |
| max_discount_paise | integer null | Cap for percent coupons |
| min_cart_paise | integer not null | Default `0` |
| starts_at | timestamptz null | |
| ends_at | timestamptz null | |
| usage_limit | integer null | Null means unlimited |
| per_customer_limit | integer null | |
| is_active | boolean not null | |
| eligible_product_ids | uuid[] null | Null means all products |
| eligible_categories | text[] null | Null means all categories |
| created_at | timestamptz not null | |
| updated_at | timestamptz not null | |

Seed coupon: code `VWONCTC`, type `percent`, value `10`, active, no minimum, unlimited training use unless an instructor later changes it.

### coupon_redemptions

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| coupon_id | uuid not null | FK `coupons.id` |
| customer_id | uuid not null | FK `profiles.id` |
| order_id | uuid unique not null | FK `orders.id` |
| discount_paise | integer not null | Snapshot of applied discount |
| created_at | timestamptz not null | |

### orders

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| order_number | text unique not null | Human-readable, for example `VWON-2026-000001` |
| customer_id | uuid not null | FK `profiles.id` |
| status | text not null | See status check |
| currency | text not null | `INR` |
| subtotal_paise | integer not null | |
| discount_paise | integer not null | |
| shipping_paise | integer not null | |
| tax_paise | integer not null | |
| total_paise | integer not null | |
| coupon_code | text null | Snapshot |
| shipping_recipient_name | text not null | Address snapshot |
| shipping_line1 | text not null | |
| shipping_line2 | text null | |
| shipping_city | text not null | |
| shipping_state_region | text not null | |
| shipping_postal_code | text not null | |
| shipping_country | text not null | |
| payment_status | text not null | Simulated: `simulated_paid` or `simulated_failed` |
| payment_mask | text null | Example `demo-card-****1111` |
| stock_restored | boolean not null | Prevents double inventory restore |
| created_at | timestamptz not null | |
| updated_at | timestamptz not null | |

Status check: `Pending`, `Confirmed`, `Processing`, `Shipped`, `Delivered`, `Cancelled`, `Failed`.

Money checks: all paise columns `>= 0`; `total_paise = subtotal_paise - discount_paise + shipping_paise + tax_paise`; discount cannot exceed subtotal.

### order_items

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| order_id | uuid not null | FK `orders.id` |
| product_id | uuid null | FK `products.id`; retained when possible |
| sku_snapshot | text not null | |
| name_snapshot | text not null | |
| image_url_snapshot | text not null | |
| unit_price_paise | integer not null | |
| quantity | integer not null | |
| line_total_paise | integer not null | |

### idempotency_keys

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| customer_id | uuid not null | FK `profiles.id` |
| key | text not null | Client-supplied or server-issued checkout key |
| order_id | uuid null | FK `orders.id` after success |
| created_at | timestamptz not null | |

Unique `(customer_id, key)`.

### audit_logs

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| actor_id | uuid null | FK `profiles.id` |
| action | text not null | |
| target_type | text not null | |
| target_id | text null | |
| metadata | jsonb not null | Safe before/after fields only |
| created_at | timestamptz not null | |

Never write passwords, tokens, PAN, CVV, or full address dumps into `metadata`.

## Indexes

- `profiles.username`
- `products.category`, `products.is_active`
- `cart_items.cart_id`
- `addresses.customer_id`
- `checkout_shipping.customer_id`
- `orders.customer_id, orders.created_at desc`
- `order_items.order_id`
- `coupon_redemptions.coupon_id, coupon_redemptions.customer_id`
- `audit_logs.created_at desc`

## Row Level Security

Enable RLS on every table in this document.

Helper: `is_admin()` returns true when the current `auth.uid()` has `profiles.role = 'admin'`.

| Table | Customer | Admin |
| --- | --- | --- |
| profiles | Select own row; update own display name only | Select all; update roles through protected server actions |
| products | Select active products | Full manage |
| carts / cart_items | CRUD own cart only | Read for support if needed; no silent customer impersonation in UI |
| addresses | CRUD own addresses only | No customer address leakage |
| checkout_shipping | CRUD own current shipping selection | No customer address leakage |
| coupons | No direct table read of all codes; validation goes through the server | Full manage |
| coupon_redemptions | Select own rows | Select all |
| orders / order_items | Select own orders; cancel through server rules | Select all; status updates through protected actions |
| idempotency_keys | Insert/select own keys through server | Operational read |
| audit_logs | No access | Select |

Guest role has no table access. The Next.js server still re-checks authorization even when RLS is enabled.

## Transactions

Use a database transaction or SQL function for:

- Order creation, stock decrement, coupon redemption, and idempotency key write
- Order cancellation and one-time stock restore
- Admin stock adjustments that must not go negative

## Seed data

Idempotent seed must restore:

Nine fictional products:

| SKU | Name | Category |
| --- | --- | --- |
| VW-LAP-001 | Vwon Study Laptop 14 | Laptops |
| VW-MON-001 | Vwon 24-inch IPS Monitor | Monitors |
| VW-KEY-001 | Vwon Mechanical Keyboard | Peripherals |
| VW-MOU-001 | Vwon Wireless Mouse | Peripherals |
| VW-SSD-001 | Vwon 1TB NVMe SSD | Storage |
| VW-RAM-001 | Vwon 16GB DDR4 RAM Kit | Memory |
| VW-GPU-001 | Vwon Training Graphics Card | Components |
| VW-MBD-001 | Vwon ATX Motherboard | Components |
| VW-HDS-001 | Vwon USB Headset | Audio |

Also seed:

- Coupon `VWONCTC` at 10%
- Known stock quantities suitable for oversell tests, including at least one low-stock product

Exact prices and stock numbers will be fixed in the US-004 seed files and reused by tests.

## Migration and reset

- Keep numbered SQL files in `supabase/migrations`
- Keep seed scripts in `supabase/seed`
- Reset is documented later in `docs/runbooks/qa-reset.md`
- Reset requires admin role and `QA_RESET_ENABLED=true`
- Never expose a public reset URL

## Ownership examples for students

- Changing `/orders/VWON-...` to another student's order number must return not found or forbidden
- Changing an address id in a request body must fail if the address belongs to someone else
- Posting a lower price in checkout JSON must be ignored; the server reloads `products.price_paise`
