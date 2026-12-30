# Architecture

Vwon CTC E-commerce App is a training-safe, production-inspired shop for Vwon CTC students. The system is a Next.js App Router application with server-side authorization, Supabase Auth, and Supabase PostgreSQL protected by Row Level Security.

## System context

```mermaid
flowchart LR
  Student[StudentBrowser] --> App[NextJsApp]
  Instructor[InstructorBrowser] --> App
  App --> Auth[SupabaseAuth]
  App --> Db[(SupabasePostgres)]
  Ci[GitHubActions] --> App
  Qa[VercelQA] --> App
  Qa --> Auth
  Qa --> Db
```

Actors:

- Guest: login page and public error pages only
- Customer/student: catalogue, own cart, checkout, own orders
- Admin/instructor: catalogue, inventory, coupons, orders, users/roles where appropriate, QA reset

## Component architecture

```mermaid
flowchart TB
  Browser[Browser] --> Pages[AppRouterPages]
  Browser --> Api[ApiV1RouteHandlers]
  Pages --> Guards[SessionAndRouteGuards]
  Api --> Authz[ServerAuthorization]
  Authz --> Domain[PricingInventoryOrders]
  Domain --> Db[(PostgresRLS)]
  Guards --> Auth[SupabaseAuth]
  AdminOps[SeedResetProvisioning] --> ServiceRole[ServerOnlyServiceRole]
  ServiceRole --> Db
  ServiceRole --> Auth
```

Layers:

- `app/` pages and layouts for UI
- `app/api/v1/` Route Handlers for the versioned API
- `lib/` auth, validation, pricing, inventory, payments, permissions, logging
- `supabase/migrations` and `supabase/seed` for schema and deterministic data
- `tests/` Playwright UI/API suites in later stories

## Trust boundaries

| Boundary | Rule |
| --- | --- |
| Browser to server | Treat all client input as untrusted, including prices, totals, roles, stock, coupon results, and payment status |
| Next.js server to Supabase | Use the user session for customer operations; use the service role only in trusted server code |
| Secret key | Never expose `SUPABASE_SECRET_KEY` (or legacy `SUPABASE_SERVICE_ROLE_KEY`) to the browser |
| Payment | Dummy validation in the browser; persist only a simulated result and masked indicator |
| Reset | Admin role plus `QA_RESET_ENABLED=true` |
| Instructor materials | Defect register and account CSV stay off the student deployment |

## Route map

### Public

- `/login` — username and password; placeholders `Enter Username` and `Enter Password`; blue Login button with white text; error `Either username or password is incorrect`
- `/unauthorized`
- `/forbidden`
- Branded not-found and server-error pages

### Student, authentication required

- `/` redirects to `/products` when signed in, otherwise `/login`
- `/products` — nine seeded products; 3 columns on desktop, 2 on tablet, 1 on mobile
- `/products/[slug]`
- `/cart`
- `/checkout`
- `/checkout/confirmation/[orderNumber]`
- `/orders`
- `/orders/[orderNumber]`
- `/account/addresses`

### Admin, authentication plus server role check

- `/admin`
- `/admin/products`
- `/admin/inventory`
- `/admin/coupons`
- `/admin/orders`
- `/admin/users`
- `/admin/reset`

### Operations

- `GET /api/health`
- `/api/docs` — Swagger UI in local and QA only
- `/api/v1/*` — versioned JSON API

## Authentication flow

1. Student enters `UsernameN` and password on `/login`.
2. Server accepts only `Username1`–`Username30` as student usernames.
3. Server maps the username to `usernameN@students.vwonctc.training` and signs in with Supabase Auth.
4. Session cookies are stored through `@supabase/ssr`.
5. `profiles.role` is loaded on the server. The browser cannot set the role.
6. Failed login always returns the same generic error.
7. Logout clears the session. Protected pages must not remain usable through browser back navigation.

Admin sign-in uses a separately provisioned account. The login UX remains username/password.

## Data flow for checkout

1. Signed-in customer opens checkout with a non-empty cart.
2. Client collects shipping fields, optional saved address, coupon code, and dummy card fields.
3. Client validates dummy card format and does not send full PAN or CVV to storage APIs.
4. Server reloads cart, current prices, stock, address ownership, and coupon eligibility.
5. Server calculates discount, shipping, tax, and grand total in paise.
6. Server creates the order in a transaction with an idempotency key, decrements stock, and records coupon redemption.
7. Confirmation page shows the snapshot order, not live catalogue prices.

## Environment strategy

Local-first until cloud accounts exist.

| Environment | Purpose | Data |
| --- | --- | --- |
| Local | Development and student practice | Local or dedicated Supabase project with seed data |
| QA | Shared Vercel deployment after US-019 | Isolated QA schema/project; resettable |
| Production | Not required for this training project | Not planned |

`.env.example` names:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SECRET_KEY`
- `APP_ENV`
- `QA_RESET_ENABLED`
- `ADMIN_SETUP_SECRET`

Legacy Supabase dashboards may still show `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY`. New projects should use the publishable and secret keys. See ADR-012.

US-001 and US-002 can start without cloud accounts. US-003 needs Supabase. US-019 needs GitHub and Vercel.

## Proposed project structure

```
app/
  (auth)/login/
  (shop)/products/
  cart/
  checkout/
  orders/
  account/addresses/
  (admin)/admin/
  api/v1/
  api/health/
components/
  layout/
  products/
  cart/
  checkout/
  orders/
  forms/
  ui/
lib/
  auth/
  db/
  validation/
  pricing/
  inventory/
  payments/
  permissions/
  logging/
supabase/
  migrations/
  seed/
tests/
  e2e/
  api/
  fixtures/
  data/
  defect/
docs/
  api/
  decisions/
  runbooks/
.github/workflows/
public/
  images/
```

Deviations must be recorded in the architecture decision records.

## Deployment architecture

```mermaid
flowchart LR
  Dev[LocalNextDev] --> LocalEnv[LocalEnvVars]
  Pr[PullRequest] --> Gha[GitHubActions]
  Gha --> Lint[LintBuildUnitApiSmoke]
  Main[main] --> Vercel[VercelQA]
  Vercel --> QaEnv[QaEnvVars]
  Vercel --> SupabaseQa[SupabaseQA]
```

Preview deployments must use safe test data and must not write uncontrolled data into a shared student dataset. Migration order: apply SQL migrations, then seed, then deploy the app, then run smoke checks.

## Observability

- `GET /api/health` returns a simple readiness payload without secrets
- Request correlation IDs in server logs where practical
- No passwords, tokens, PAN, CVV, or full addresses in logs
- Debug stack traces disabled in deployed environments
