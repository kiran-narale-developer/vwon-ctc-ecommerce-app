# Vwon CTC E-commerce App

Practice website for Vwon CTC Students.

This repository is the training e-commerce application for Vwon Corporate Training Centre (Vwon CTC), Panvel, Navi Mumbai, Maharashtra, India. Students use it to practise JavaScript, Playwright, API testing, agentic AI, and harness engineering.

**Current status: US-012 order summary and cancellation.** Signed-in students can open a complete Order Summary and cancel only eligible orders.

## What this project includes

- Next.js App Router application in JavaScript
- Supabase PostgreSQL, Auth, and Row Level Security (from US-003)
- Student login with 30 deterministic training accounts (from US-003)
- Nine computer-hardware products on the signed-in catalogue page (from US-004)
- Product details, search, category filter, and sort (from US-005)
- Persistent customer cart with server-calculated totals (from US-006)
- Address book and checkout shipping details (from US-007)
- Coupon validation and server discount calculation (from US-008)
- Demo payment validation with dummy card details (from US-009)
- Order creation, confirmation, and a basic order history link (from US-010)
- Paginated order history table with View, Order Summary, and Cancel (from US-011)
- Complete Order Summary and cancel rules (from US-012)
- Admin (later stories)
- Simulated payment only; no real card processing
- Admin/instructor console, QA reset, Playwright automation, and CI

## Documentation

| Document | Purpose |
| --- | --- |
| [docs/discovery.md](docs/discovery.md) | Phase 0 discovery report |
| [docs/architecture.md](docs/architecture.md) | System context, routes, trust boundaries |
| [docs/database-schema.md](docs/database-schema.md) | Schema, constraints, RLS, ER diagram |
| [docs/api/openapi.yaml](docs/api/openapi.yaml) | Draft OpenAPI 3.x contract |
| [docs/user-stories.md](docs/user-stories.md) | US-001 to US-022 backlog |
| [docs/pr-plan.md](docs/pr-plan.md) | Branch and PR sequence |
| [docs/decisions/architecture-decision-records.md](docs/decisions/architecture-decision-records.md) | Locked architecture decisions |
| [docs/runbooks/account-setup.md](docs/runbooks/account-setup.md) | Git, GitHub, Supabase, and Vercel setup |
| [docs/runbooks/account-provisioning.md](docs/runbooks/account-provisioning.md) | Student and admin account provisioning |
| [docs/runbooks/catalogue-setup.md](docs/runbooks/catalogue-setup.md) | Product tables and catalogue seed |
| [docs/runbooks/cart-setup.md](docs/runbooks/cart-setup.md) | Cart checks and totals |
| [docs/runbooks/address-setup.md](docs/runbooks/address-setup.md) | Address tables and checkout shipping |
| [docs/runbooks/coupon-setup.md](docs/runbooks/coupon-setup.md) | Coupon tables and checkout discount |
| [docs/runbooks/payment-setup.md](docs/runbooks/payment-setup.md) | Demo payment checks |
| [docs/runbooks/order-setup.md](docs/runbooks/order-setup.md) | Order tables and Place Order checks |
| [docs/runbooks/order-history-setup.md](docs/runbooks/order-history-setup.md) | Order history, View, and Cancel checks |
| [docs/runbooks/order-summary-setup.md](docs/runbooks/order-summary-setup.md) | Order Summary fields and cancel rules |
| [AGENTS.md](AGENTS.md) | Instructions for Cursor agents |

## Prerequisites

- Node.js 20.9 or later
- npm 11 or later
- Git available on `PATH`

Cloud accounts are not required to run the US-001 foundation locally. Follow [docs/runbooks/account-setup.md](docs/runbooks/account-setup.md) before US-003 and US-019.

## Setup

From a clean checkout:

```bash
npm install
copy .env.example .env.local
```

On macOS or Linux use `cp .env.example .env.local` instead of `copy`.

Replace the placeholders in `.env.local` only when a later story needs Supabase. Never commit `.env.local`.

## Local run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Checks

```bash
npm run lint
npm run test:unit
npm run build
```

Auth integration checks, after `npm run provision` and `npm run dev`:

```bash
npm run test:auth
```

Catalogue checks, after `npm run seed:products` and `npm run dev`:

```bash
npm run test:products
npm run test:discovery
npm run test:cart
npm run test:addresses
npm run test:coupons
npm run test:payment
npm run test:orders
npm run test:order-history
npm run test:order-summary
```

GitHub Actions runs the same install, lint, and build steps on pull requests.

## Environment variables

`.env.example` lists names and safe placeholders only:

- `APP_ENV`
- `QA_RESET_ENABLED`
- `ADMIN_SETUP_SECRET`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SECRET_KEY`

## Tests

Playwright and unit/API tests arrive in later stories. US-001 evidence is lint and production build.

## Next step

US-012: order summary and cancellation. Confirm the US-010 and US-011 order SQL is already applied.
