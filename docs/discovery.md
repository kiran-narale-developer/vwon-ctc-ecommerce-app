# Phase 0 discovery report

Date: 30 December 2026  
Workspace: `D:\e-commerce web app`  
Application: Vwon CTC E-commerce App

## Repository state

The workspace was empty at discovery:

- No source files, `package.json`, `AGENTS.md`, environment files, or documentation
- Not a Git repository
- No existing code to preserve

Phase 0 then initialised Git on branch `main` and added the documentation package listed in the root `README.md`. Application scaffolding is deferred to US-001.

## Local toolchain

| Tool | Finding |
| --- | --- |
| Node.js | `v24.18.0` (Next.js 16 requires `>=20.9.0`) |
| npm | `11.16.0` |
| Git | `2.53.0` installed at `C:\Program Files\Git\cmd\git.exe`; not on the default PowerShell `PATH` in this environment |
| Playwright CLI | `1.66.1` available via npx |
| GitHub CLI (`gh`) | Not installed |
| Vercel CLI | Not installed |
| Supabase CLI | Not installed |

Package versions observed at discovery time, to be re-checked and pinned in US-001:

- Next.js `16.5.3`
- React `19.3.1`
- `@playwright/test` `1.66.1`
- `@supabase/supabase-js` `2.121.0`
- `@supabase/ssr` `0.12.7`

## Confirmed product decisions

1. Guests may open only `/login` and public error pages. Catalogue, cart, checkout, and orders require a signed-in student or admin.
2. Supabase, GitHub, and Vercel are not ready. Work stays local-first until those accounts exist.
3. Application language is JavaScript, even though `create-next-app` defaults to TypeScript.
4. Footer phone, email, and website remain configurable placeholders. Contact details were not supplied and must not be invented.
5. Branding files exist at `C:\Users\KIRAN\Downloads\Vwon CTC Logo.jpeg` and `C:\Users\KIRAN\Downloads\Vwon Logo.jpeg`. Copy them into `public/` during US-002 after visual confirmation.

## Assumptions

- Training environment uses 30 student accounts: `Username1`–`Username30` with passwords `password1`–`password30`.
- Supabase Auth requires email, so the server maps `UsernameN` to `usernameN@students.vwonctc.training`.
- Admin credentials are provisioned by an instructor procedure and are never hardcoded.
- Simulated payment uses dummy cards only.
- Currency display is INR; authoritative storage is integer paise.
- Seed coupon is `vwonctc`, compared after trim and case-insensitive match.
- Production deployment is out of scope. QA on Vercel is the target shared environment once accounts exist.

## Risks and blockers

- Cloud accounts are not ready. Auth, RLS, CI, and Vercel QA cannot be fully verified until Supabase, GitHub, and Vercel exist.
- Git is missing from `PATH` in some shells. Use the full Git path or add `C:\Program Files\Git\cmd` to `PATH`.
- Next.js 16 defaults to TypeScript. US-001 must scaffold JavaScript and `jsconfig.json`.
- Node 24 works with Next 16; CI should pin a documented Node version for repeatable student setups.
- Training passwords are intentionally weak. Rate limiting and private CSV handling remain mandatory.
- Reset endpoints and defect materials are high-impact and must stay gated and instructor-only.
- `gh`, Vercel CLI, and Supabase CLI will need to be installed before later cloud stories.

## Out of scope for Phase 0

- Next.js application scaffolding
- Database migrations
- Account provisioning
- Playwright suites
- Vercel deployment

## Next step

US-001 foundation was approved after Phase 0. Cloud account setup is documented in `docs/runbooks/account-setup.md`.
