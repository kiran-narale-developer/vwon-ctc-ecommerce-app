# Account and tool setup

Use this runbook to make Git, GitHub, Supabase, and Vercel available for later stories. Do not paste secret values into chat, tickets, or committed files.

US-001 can run locally without these cloud accounts. US-003 needs Supabase. US-019 needs GitHub and Vercel.

## 1. Make Git available in PowerShell

Git is already installed on this machine, but some terminals do not see it.

1. Open PowerShell.
2. Run:

```powershell
git --version
```

3. If PowerShell says `git` is not recognised, run:

```powershell
$env:Path = "C:\Program Files\Git\cmd;" + $env:Path
git --version
```

4. To make the fix permanent:
   - Open **Start** and search for **Edit the system environment variables**.
   - Open **Environment Variables**.
   - Under **User variables**, select **Path** → **Edit** → **New**.
   - Add `C:\Program Files\Git\cmd`.
   - Click **OK**, then close and reopen the terminal.
5. Confirm again with `git --version`. Expected result: `git version 2.53.0.windows.2` or newer.

## 2. Create a GitHub account and repository

1. Go to [https://github.com/signup](https://github.com/signup) and create an account, or sign in.
2. Install GitHub CLI in PowerShell:

```powershell
winget install --id GitHub.cli --source winget
```

3. Close the terminal, open a new one, and run:

```powershell
gh --version
gh auth login
```

4. Choose **GitHub.com**, **HTTPS**, and authenticate in the browser.
5. After the project has at least one commit, create a **private** repository from the project folder:

```powershell
cd "D:\e-commerce web app"
gh repo create vwon-ctc-ecommerce-app --private --source=. --remote=origin
```

Do not push until you ask for a commit. Keep the instructor account CSV out of the repository.

## 3. Create a Supabase project

US-003 needs this. Create two projects if you can: one for local/dev experiments and one for QA. If the free plan allows only one, start with a single project named `vwon-ctc-ecommerce-dev`.

1. Go to [https://supabase.com/dashboard](https://supabase.com/dashboard) and sign in.
2. Click **New project**.
3. Set:
   - Name: `vwon-ctc-ecommerce-dev`
   - Database password: generate a strong password and store it in a password manager
   - Region: choose the closest available region, preferably Mumbai or Singapore
4. Click **Create new project** and wait until provisioning finishes.
5. Open **Connect** or **Settings → API Keys**.
6. Copy these three values into a local `.env.local` file. Do not send the secret key in chat.

| Dashboard value | `.env.local` name |
| --- | --- |
| Project URL | `NEXT_PUBLIC_SUPABASE_URL` |
| Publishable key (`sb_publishable_...`) | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` |
| Secret key (`sb_secret_...`) | `SUPABASE_SECRET_KEY` |

7. If the dashboard still shows legacy **anon** and **service_role** keys, they can fill the commented legacy names in `.env.example`. Prefer the new publishable and secret keys.
8. Optional CLI, useful later for migrations:

```powershell
npm install supabase --save-dev
npx supabase --version
```

Tell the agent only that the project exists and that `.env.local` is filled. Do not paste the keys.

## 4. Create a Vercel account

US-019 needs this. Do it after the GitHub repository exists.

1. Go to [https://vercel.com/signup](https://vercel.com/signup).
2. Choose **Continue with GitHub** and authorise Vercel.
3. Optional CLI:

```powershell
npm install -g vercel
vercel --version
vercel login
```

4. Do not import or deploy the project until US-019. QA environment variables will be added in the Vercel dashboard at that time, not in Git.

## 5. What to send back when setup is done

Reply with:

- Git works in a new terminal: yes/no
- GitHub account and private repo created: yes/no, plus the repo URL if it exists
- Supabase project created: yes/no
- `.env.local` filled locally: yes/no
- Vercel account created: yes/no

Do not include passwords, database passwords, or API keys.
