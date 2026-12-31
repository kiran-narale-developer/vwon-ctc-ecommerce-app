# Pull request plan

One user story, one branch, one pull request. Do not combine unrelated stories. Do not merge directly to `main`.

## Conventions

| Item | Rule |
| --- | --- |
| Default branch | `main` |
| Branch name | `feature/US-00N-short-name` |
| PR title | `US-00N: short title` |
| Defect branches | `defect/DEF-00N-short-name`; never merge to `main` |
| Known-good tag after clean baseline | `clean-baseline` created in US-020 |

Each PR includes story reference, summary, screenshots where useful, exact test commands and results, risks, and rollback notes.

## Sequence

| Order | Story | Branch | Prerequisites | Expected checks | Acceptance evidence |
| --- | --- | --- | --- | --- | --- |
| 1 | US-001 | `feature/US-001-repository-foundation` | Phase 0 docs | lint, build | App starts from README |
| 2 | US-002 | `feature/US-002-shared-layout` | US-001 | lint, build, viewport/keyboard checks | Desktop and mobile screenshots |
| 3 | US-003 | `feature/US-003-authentication` | US-002, Supabase | lint, build, auth tests | Login/logout evidence, provisioning notes |
| 4 | US-004 | `feature/US-004-product-listing` | US-003 | lint, build, listing tests | Nine-product grid, seed data |
| 5 | US-005 | `feature/US-005-product-discovery` | US-004 | lint, build, search/filter tests | Detail, search, no-results |
| 6 | US-006 | `feature/US-006-cart` | US-005 | lint, build, cart API/UI tests | Empty and populated cart |
| 7 | US-007 | `feature/US-007-addresses` | US-006 | lint, build, address ownership tests | Address book and checkout shipping |
| 8 | US-008 | `feature/US-008-coupons` | US-006 | lint, build, pricing/coupon tests | Valid and invalid coupon messages |
| 9 | US-009 | `feature/US-009-checkout-payment` | US-007, US-008 | lint, build, checkout validation tests | Demo payment labelling and field rules |
| 10 | US-010 | `feature/US-010-order-creation` | US-009 | lint, build, order/idempotency tests | Confirmation page, stock change |
| 11 | US-011 | `feature/US-011-order-history` | US-010 | lint, build, history isolation tests | History table and empty state |
| 12 | US-012 | `feature/US-012-order-summary-cancel` | US-011 | lint, build, cancel/transition tests | Summary and cancel rules |
| 13 | US-013 | `feature/US-013-admin-catalogue` | US-004, admin account | lint, build, admin authz tests | Admin product/inventory screens |
| 14 | US-014 | `feature/US-014-admin-orders-coupons` | US-013, US-012 | lint, build, status/coupon admin tests | Admin coupon and order status |
| 15 | US-015 | `feature/US-015-api-docs` | US-010, US-014 | lint, build, API contract tests | OpenAPI and Swagger UI |
| 16 | US-016 | `feature/US-016-security-rls` | US-015 | lint, build, RLS/IDOR tests | Security docs and policy evidence |
| 17 | US-017 | `feature/US-017-qa-reset` | US-013, US-016 | lint, build, seed/reset tests | Reset runbook |
| 18 | US-018 | `feature/US-018-playwright-framework` | US-012, US-015 | lint, build, Playwright smoke/API | Report output and locator reference |
| 19 | US-019 | `feature/US-019-ci-qa-deploy` | US-018, GitHub, Vercel, Supabase QA | CI workflow, health check | QA URL and runbooks |
| 20 | US-020 | `feature/US-020-defect-branches` | US-018 | clean suite vs defect suite | Three defect branches, instructor register |
| 21 | US-021 | `feature/US-021-agent-harness` | US-001, US-018 | docs review | Agent instructions and harness walkthrough |
| 22 | US-022 | `feature/US-022-handover-pack` | US-017, US-019, US-020, US-021 | final regression commands | Handover pack and acceptance report |

## Phase gates

- Phase 0: documentation only. Stop for US-001 approval.
- Phase 2: US-001 and US-002.
- Phase 3: US-003 through US-012.
- Phase 4: US-013 through US-017.
- Phase 5: US-018 through US-021.
- Phase 6: US-019 deploy verification if not already done, then US-022.

At the end of each phase, report changed files, commands run, real test results, unresolved risks, and the next PR. Do not start a destructive or high-impact action without approval.

## Current blockers

- US-006 needs the US-004 products and carts tables plus seeded products.
- US-019 needs GitHub, Vercel, and a QA Supabase environment.
- Git must be available on `PATH` or invoked from `C:\Program Files\Git\cmd\git.exe`.

## Review requirements

- Human review is required before merge.
- Bugbot findings are reviewed and resolved or explicitly justified.
- Authorization and ownership are tested at API/server level.
- No secrets or instructor CSVs in the PR.
