# Krishna Sports Academy — Backend Setup Guide (Google Sheets + Drive + Vercel)

No MongoDB, PostgreSQL, Supabase, or Firebase needed. Everything runs in **one Vercel project** backed by your personal Gmail account's **Google Sheets** & **Google Drive**.

---

## Step 1: Update Google Apps Script to v2.0 (1 min)
1. Open your Google Sheet:  
   https://docs.google.com/spreadsheets/d/1zf-EtU1npDkT_Ljeco9U3jX3CLv-sCtp9Hs8sXtQb4A/edit
2. Go to **Extensions → Apps Script**.
3. Replace **all** code in `Code.gs` with the latest [`docs/google-apps-script.js`](./google-apps-script.js) and click **Save**.
4. *(Optional)* Select **`setupFoldersAndTabs`** from the toolbar and click **Run** once to ensure the `Website Assets` Drive folder and all 8 Sheet tabs exist.
5. Click **Deploy → Manage deployments → Edit (pencil icon) → Version: `New version` → Deploy**.  
   *(Your existing `/exec` URL stays identical!)*

---

## Step 2: Set Environment Variables in Vercel (1 min)
Go to **Vercel → `krishnasportsacadamy` → Settings → Environment Variables** (check **Production** on each row):

| Variable | Value |
| :--- | :--- |
| `ADMIN_EMAIL` | `tyrion.mastermind@gmail.com` |
| `ADMIN_PASSWORD` | *(choose a strong password, e.g. 12+ characters)* |
| `ADMIN_SESSION_SECRET` | *(any random 32+ character secret string)* |
| `CONTACT_RECIPIENT_EMAIL` | `tyrion.mastermind@gmail.com` |
| `GOOGLE_SHEETS_WEBHOOK_URL` | `https://script.google.com/macros/s/AKfycbysi-z_4BlZH9ySRr6y1tOE9V4BQsbmbLyta_lQ5nmsBIbfUgzZZuTqtv59liXS3PyT/exec` |
| `SEND_EMAIL_VIA_APPS_SCRIPT` | `true` |
| `NEXT_PUBLIC_SITE_URL` | `https://krishnasportsacadamy.vercel.app` |
| `NEXT_PUBLIC_APP_NAME` | `Krishna Sports Academy` |
| `NEXT_PUBLIC_API_BASE_URL` | `/api` |

*(Optional: after signing in once, go to `/admin/change-password` to generate a salted `scrypt` `ADMIN_PASSWORD_HASH` and replace plain `ADMIN_PASSWORD` in Vercel for maximum security.)*

---

## Step 3: Redeploy & Verify
1. On Vercel: **Deployments → `⋮` on latest deployment → Redeploy**.
2. Visit **`https://krishnasportsacadamy.vercel.app/api/health`** — confirm:
   - `"sheetsConfigured": true`
   - `"adminAuthConfigured": true`
3. Visit **`https://krishnasportsacadamy.vercel.app/admin/login`** — sign in with `ADMIN_EMAIL` + `ADMIN_PASSWORD`.
4. Edit anything in **`/admin/cms`** or **`/admin/theme`** → open your site on a **phone or incognito window** — changes are **live for every visitor immediately with zero redeploys!**
