# Deploying aiolymp

Process Integrity Monitor is a single Next.js 16 app backed by Supabase.
It deploys to Vercel with no extra infrastructure. This guide goes from a
local repo to a live production URL.

---

## 0. Before you deploy — do these first

These are not optional.

### Rotate the Supabase service-role key
The service-role key was committed to git history (commit `b5fb6c4`, inside
an old version of `.env.local.example`). Anyone with the repo can read it.

1. Supabase → **Project Settings → API**.
2. Roll / reset the **`service_role`** key.
3. Put the new value in your local `.env.local` (`SUPABASE_SERVICE_ROLE_KEY=`).
4. You will also set the new value in Vercel (step 3 below).

The leaked old key becomes worthless once rotated — that is the fix.

### Apply migration `0002`
`supabase/migrations/0002_harden_signup_role.sql` hardens new-user role
assignment so nobody can sign up as a judge/admin. Run it once:

1. Supabase → **SQL Editor**.
2. Paste the contents of `supabase/migrations/0002_harden_signup_role.sql`.
3. Run. (It is idempotent — safe to re-run.)

`0001_init.sql` is already applied.

### Decide the email-confirmation setting
Supabase → **Authentication → Providers → Email → "Confirm email"**.

- **On** (recommended for production): new users must click an emailed link
  before they can log in. The signup page already shows a "Check your email"
  screen for this case.
- **Off**: signup logs the user straight in. Fine for a quick demo.

The public `/demo` flow is unaffected either way — it provisions its shared
demo user through the admin API, pre-confirmed.

---

## 1. Push the repo to GitHub

The repo currently has **no git remote** — it lives only on your machine.

1. Create a new **private** GitHub repository (do not make it public — see
   the rotation note above; even after rotating, keep it private).
2. Add it as the remote and push:
   ```bash
   git remote add origin git@github.com:<you>/aiolymp.git
   git push -u origin main
   ```

`.env.local` is gitignored, so your real keys are **not** pushed. Secrets
reach production only through the Vercel dashboard (step 3).

---

## 2. Import the project into Vercel

1. Vercel → **Add New… → Project** → import the GitHub repo.
2. Framework preset: **Next.js** (auto-detected).
3. Build command, output directory, install command: leave the defaults —
   no configuration is needed.
4. Do not click Deploy yet — set the environment variables first (step 3).

---

## 3. Set environment variables in Vercel

Vercel → your project → **Settings → Environment Variables**. Add all three,
for the **Production** environment (and **Preview** if you want preview
deploys to work):

| Name | Value | Notes |
|------|-------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | your Supabase project URL | public, safe in the browser |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | your Supabase anon/publishable key | public, safe in the browser |
| `SUPABASE_SERVICE_ROLE_KEY` | the **rotated** service-role key | **secret** — server-only |

Copy the values from your local `.env.local`.

> `SUPABASE_SERVICE_ROLE_KEY` must **not** be prefixed `NEXT_PUBLIC_`. The
> prefix is what exposes a variable to the browser; the service-role key must
> never reach the client. The code already keeps it server-only.

---

## 4. Configure Supabase for the production URL

Once you know your Vercel domain (e.g. `https://aiolymp.vercel.app`):

Supabase → **Authentication → URL Configuration**:

- **Site URL**: `https://your-app.vercel.app`
- **Redirect URLs** — add (keep the localhost entries for local dev):
  - `https://your-app.vercel.app/auth/callback`
  - `http://localhost:3000/auth/callback`

This allowlist is what makes the auth callback work in production — login,
email confirmation, and password-reset links all route through
`/auth/callback`. If a prod URL is missing here, those links fail.

---

## 5. Deploy and verify

1. Trigger the first deploy (Vercel deploys automatically once env vars are
   set, or push a commit / click **Redeploy**).
2. When it is live, smoke-test:
   - `/` — landing page loads.
   - `/demo` → **Start demo session** → run the cheating simulator → result
     page shows the timeline and score. (The demo self-seeds on first use.)
   - `/signup` → create an account → `/login` → `/dashboard`.

### Create your first admin
Signups can no longer self-assign a role — everyone signs up as a student.
To make an admin:

1. Sign up a normal account.
2. Supabase → **Table Editor → `profiles`** → find that user's row → set
   `role` to `admin`.

That admin can then use `/admin` to create contests and promote other users
to judge/admin from the UI.

---

## 6. Ongoing

- **Auto-deploy**: every push to `main` triggers a Vercel deploy.
- **Future migrations**: when a new `supabase/migrations/000N_*.sql` is added,
  run it once in the Supabase SQL Editor — Vercel does not run migrations.
- **Dev-only bits** (no action needed): `/api/dev/seed` is gated to
  `NODE_ENV=development` and is inert in production; `scripts/test-ppm.ts` is
  a local developer harness and is never served.

### Cleaning up test data (optional)
If production uses the same Supabase project you developed against, the dev
test rows are still there — the `Test Olympiad` contest, the
`admin@aiolymp.dev` test account, and the demo sessions. Delete what you do
not want via the Supabase Table Editor, or point production at a separate,
clean Supabase project (repeat steps 0 and 4 for that project).
