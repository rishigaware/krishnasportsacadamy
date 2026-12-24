# Contact Form Setup: Free Email (`admin@techyugam.com`) + Google Sheets

Your Next.js project now includes a server-side endpoint at `src/app/api/contact/route.js` that:
1. Validates every submission from `/contact` (with basic spam honeypot protection).
2. Sends an email notification to **`admin@techyugam.com`** using your choice of **100% free** email service.
3. Saves every inquiry as a new row in your **Google Sheet**.

## Your Connected Google Sheet

- **Name:** `Krishna Sports Academy - Contact Inquiries`
- **Spreadsheet ID:** `1zf-EtU1npDkT_Ljeco9U3jX3CLv-sCtp9Hs8sXtQb4A`
- **URL:** https://docs.google.com/spreadsheets/d/1zf-EtU1npDkT_Ljeco9U3jX3CLv-sCtp9Hs8sXtQb4A/edit
- **Tab:** `Contact Inquiries`
- **Columns:** `Timestamp | Inquiry ID | Name | Phone | Email | Subject | Message | Source | Status`

---

## Step 1: Connect Google Sheets (+ Free Email via Google Apps Script — Easiest!)

This single 2-minute step activates **both** Google Sheets row storage **and** free email delivery to `admin@techyugam.com` (100 emails/day free on Gmail, 1,500/day on Google Workspace) — no credit card, no domain DNS required!

1. Open your Google Sheet: https://docs.google.com/spreadsheets/d/1zf-EtU1npDkT_Ljeco9U3jX3CLv-sCtp9Hs8sXtQb4A/edit
2. Click **Extensions → Apps Script**.
3. Replace everything in `Code.gs` with the full contents of [`docs/google-apps-script.js`](./google-apps-script.js).
4. *(Optional)* Set `OPTIONAL_SHARED_SECRET` to a random string if you want extra webhook protection (and match it in `GOOGLE_SHEETS_WEBHOOK_SECRET`).
5. Click **Deploy → New deployment**:
   - Type: **Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
6. Click **Deploy**, authorize permissions once, and copy the **Web app URL** (ends with `/exec`).
7. Create `.env.local` in the project root (copy from `.env.example`) and add:
   ```env
   CONTACT_RECIPIENT_EMAIL=admin@techyugam.com
   GOOGLE_SHEETS_WEBHOOK_URL=https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec
   SEND_EMAIL_VIA_APPS_SCRIPT=true
   ```
8. Add the same environment variables in **Vercel → Project Settings → Environment Variables** and redeploy.

---

## Step 2 (Optional): Dedicated Free Email Provider

If you prefer sending emails from your own SMTP / API provider instead of Google Apps Script (`MailApp`), set **any one** of these in `.env.local` and Vercel:

### Option A: Gmail SMTP via Nodemailer (500 emails/day free)
1. Turn on 2-Step Verification on your Gmail account.
2. Create an App Password at Google Account → Security → App Passwords.
3. Add:
   ```env
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=465
   SMTP_SECURE=true
   SMTP_USER=your-gmail@gmail.com
   SMTP_PASS=your-16-char-app-password
   SMTP_FROM="Krishna Sports Academy <your-gmail@gmail.com>"
   CONTACT_RECIPIENT_EMAIL=admin@techyugam.com
   ```

### Option B: Web3Forms (250 emails/month free, no SMTP)
1. Request a free access key at https://web3forms.com using `admin@techyugam.com`.
2. Add:
   ```env
   WEB3FORMS_ACCESS_KEY=your-web3forms-access-key
   CONTACT_RECIPIENT_EMAIL=admin@techyugam.com
   ```

### Option C: FormSubmit.co (free, no signup)
1. Add:
   ```env
   FORMSUBMIT_ENABLED=true
   CONTACT_RECIPIENT_EMAIL=admin@techyugam.com
   ```
2. On the very first submission, click the one-time activation link sent to `admin@techyugam.com`.

> Note: When SMTP, Web3Forms, or FormSubmit successfully sends the email, `/api/contact` automatically tells Google Apps Script `sendEmail: false` so you never receive duplicate emails.
