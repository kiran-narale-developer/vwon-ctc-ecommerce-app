# Agent instructions

These rules apply to every Cursor agent working in this repository.

## Mission

Build and maintain the Vwon CTC E-commerce App as a realistic, training-safe practice system. Prefer maintainability and teachability over unnecessary complexity.

## Current phase

US-001 foundation is in place: JavaScript Next.js App Router, lint/build, `.env.example`, and CI skeleton. Implement one user story per branch and one pull request per story. Do not start US-002 until it is approved.

## Language and stack

- Application code is JavaScript (`.js` / `.jsx`). Do not introduce TypeScript unless a later story explicitly approves it.
- Use Next.js App Router, Next.js Route Handlers, Supabase PostgreSQL, Supabase Auth, Playwright, GitHub Actions, and Vercel QA.
- Pin dependencies and keep the lockfile. Verify compatibility before installing.
- Do not silently switch frameworks or languages.

## Delivery rules

- Read the repository, docs, and Git status before changing anything.
- Preserve working code unless a change is justified by the current story.
- Do not combine unrelated stories.
- Do not claim a feature is done until it is coded, tested, and documented.
- Do not leave TODOs, fake buttons, dead links, placeholder pages, or non-functional controls in a completed story.
- Run the relevant lint, build, unit, API, and end-to-end checks before considering a PR complete. Report exact commands and results. Never fabricate passing tests.

## Security rules

- Never commit secrets, service-role keys, passwords, real payment details, personal data, or production credentials.
- Never print secret values.
- Use environment variables. `.env.example` may contain names and safe placeholders only.
- Enforce authorization on the server. Never trust a role, user ID, price, discount, order total, stock value, or payment status from the browser.
- Use Supabase RLS on every table that holds user or business data.
- Simulated payment only. Never store or log a full card number or CVV.
- Guest users may open `/login` and public error pages only. Catalogue, cart, checkout, and orders require authentication.
- QA reset must be admin-only and disabled unless `QA_RESET_ENABLED=true`.
- Instructor CSV files and `docs/defect-register-instructor-only.md` must not be published to the student-facing site.
- Prefer current Supabase publishable and secret keys. Keep `SUPABASE_SECRET_KEY` on the server only.

## Architecture boundaries

- UI components render data. Pricing, inventory, coupon, and order totals are calculated on the server.
- Privileged seed, reset, and account provisioning run only in trusted server-side code.
- Follow the route map in `docs/architecture.md` and the schema in `docs/database-schema.md`.
- Record any justified deviation in `docs/decisions/architecture-decision-records.md`.

## Test and locator rules

- Use semantic HTML and stable locator attributes (`id`, `name`, `data-testid`). Do not use random IDs or CSS-class-only contracts.
- Playwright tests must not depend on execution order or arbitrary sleeps.
- Keep the default clean suite separate from intentional defect-demonstration tests.

## Git and PR rules

- Default branch is `main`.
- Branch naming: `feature/US-00N-short-name`.
- PR title: `US-00N: short title`.
- Never merge directly to `main`.
- Do not commit unless the user explicitly asks.
- Do not commit instructor credential CSVs.

## Commands

- `npm install`
- `npm run dev`
- `npm run lint`
- `npm run build`

## Definition of done

A story is done only when acceptance criteria, tests, documentation, security, and review requirements are met.

## Useful docs

- `docs/user-stories.md`
- `docs/pr-plan.md`
- `docs/architecture.md`
- `docs/database-schema.md`
- `docs/api/openapi.yaml`
- `docs/decisions/architecture-decision-records.md`
- `docs/runbooks/account-setup.md`
