# Supabase Setup Guide (Global Live CMS, Theme & Admissions)

Connecting **Supabase** turns Krishna Sports Academy into a true multi-user full-stack site:
- Any edit in **`/admin/cms`** or **`/admin/theme`** updates **every visitor on every device instantly** (zero Vercel redeploys!).
- **`/admin/login`** switches automatically from mock demo login to **real Supabase Auth**.
- **`/admin/admissions`** loads, updates, and deletes real student applications stored in Postgres (in addition to your Google Sheets + Drive + Email pipeline!).

---

## Step 1: Create a Free Supabase Project (1 min)
1. Go to https://supabase.com and sign in.
2. Click **New project**, pick a name (e.g., `krishna-sports-academy`), choose a region close to India (`ap-south-1` Mumbai), and set a database password.

---

## Step 2: Run the Database Schema (30 sec)
1. Inside your Supabase project, open **SQL Editor → New query**.
2. Paste the full contents of [`supabase/schema.sql`](../supabase/schema.sql).
3. Click **Run**. This creates:
   - `public.site_settings` (`cms` & `theme` JSON — public read, admin-only write)
   - `public.admissions` (admin-only read/update/delete, server-side insert)
   - `public.admin_activities` (admin audit feed)

---

## Step 3: Create Your Admin Login Account (30 sec)
1. Go to **Authentication → Users → Add user → Create new user**.
2. Enter your admin email (e.g., `tyrion.mastermind@gmail.com`) and a strong password.
3. Check **Auto Confirm User** and click **Create user**.

---

## Step 4: Copy Your 3 Keys into `.env.local` & Vercel (1 min)
Go to **Project Settings → API** in Supabase and copy:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...your-anon-key...
SUPABASE_SERVICE_ROLE_KEY=eyJ...your-service-role-key...
```

> **Security:** Keep `SUPABASE_SERVICE_ROLE_KEY` strictly server-side (never add `NEXT_PUBLIC_` to it and never commit `.env.local` to Git).

Add all 3 variables to:
1. Your local **`.env.local`** file
2. **Vercel → Project Settings → Environment Variables** (checked for **Production**), then **Redeploy**.

---

## Done! Verify Live Global Sync
1. Open **`/admin/login`** on your live site — the amber Mock Auth warning disappears automatically!
2. Sign in with the Supabase user you created in Step 3.
3. Change any headline in **`/admin/cms`** or color in **`/admin/theme`** and click **Save / Publish**.
4. Open your live site on a **phone or incognito window** — every visitor now sees the updated site instantly with **zero redeploy**!
