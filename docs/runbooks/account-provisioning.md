# Account provisioning

US-003 stores passwords only in Supabase Auth. The app never writes passwords to PostgreSQL.

## Username mapping

| Login username | Supabase Auth email | Role |
| --- | --- | --- |
| `Username1` … `Username30` | `username1@students.vwonctc.training` … `username30@students.vwonctc.training` | `customer` |
| `Admin` | `admin@staff.vwonctc.training` | `admin` |

Students type the username, not the synthetic email.

Training student passwords are `password1` … `password30`. The admin password is generated during provisioning and is not hardcoded in the app.

## Apply the profiles table

1. Open the Supabase project SQL editor.
2. Run `supabase/migrations/202612310001_profiles.sql`.
3. Confirm Row Level Security is enabled on `public.profiles`.
4. If provisioning reports `permission denied for table profiles`, run:

```sql
grant select, insert, update, delete on table public.profiles to service_role;
```

New Supabase projects require this explicit `service_role` grant before the secret key can write profiles.

## Provision accounts

From the repository root, with `.env.local` filled:

```bash
npm run provision
```

The script:

- creates or updates the 30 student Auth users and the admin Auth user
- upserts matching `profiles` rows
- writes `instructor/student-accounts.csv` for private instructor distribution

Do not commit that CSV. `.gitignore` already excludes `instructor/` and `student-accounts.csv`.

## Login checks

1. Start the app with `npm run dev`.
2. Open `/login`.
3. Sign in with `Username1` / `password1`.
4. Confirm the browser reaches `/products`.
5. Use Logout and confirm `/products` redirects to `/login`.

Invalid credentials must show `Either username or password is incorrect`.
