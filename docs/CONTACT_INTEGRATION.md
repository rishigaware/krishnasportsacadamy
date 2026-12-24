# Unified Integration: All Course Forms + Contact Form → Google Sheets Tabs + Drive Folders + Email (`tyrion.mastermind@gmail.com`)

Every public form on **Krishna Sports Academy** now calls a real Next.js server-side API route:

| Form / Request | Backend API Route | Google Sheet Tab | Google Drive Subfolder | Unique ID Format |
| :--- | :--- | :--- | :--- | :--- |
| Contact Form (`/contact`) | `POST /api/contact` | `Contact Inquiries` | `Krishna Sports Academy - Submissions / Contact Inquiries / <ID> - <Name>` | `INQ-YYYYMMDD-XXXX` |
| Karate Admission (`/admission`) | `POST /api/admissions` | `Karate` | `Krishna Sports Academy - Submissions / Karate / <ID> - <Student>` | `KSA-YYYYMMDD-XXXX` |
| Taekwondo Admission (`/admission`) | `POST /api/admissions` | `Taekwondo` | `Krishna Sports Academy - Submissions / Taekwondo / <ID> - <Student>` | `KSA-YYYYMMDD-XXXX` |
| Dual Track Admission (`/admission`) | `POST /api/admissions` | `Both (Dual Track)` | `Krishna Sports Academy - Submissions / Both (Dual Track) / <ID> - <Student>` | `KSA-YYYYMMDD-XXXX` |
| Any future CMS course | `POST /api/admissions` | Auto-created tab | Auto-created subfolder | `KSA-YYYYMMDD-XXXX` |

And **every** request sends a formatted HTML email notification to **`tyrion.mastermind@gmail.com`** (with the clickable Google Drive folder link included!).

---

## Connected Google Sheet

- **Spreadsheet:** `Krishna Sports Academy - Contact Inquiries`
- **Spreadsheet ID:** `1zf-EtU1npDkT_Ljeco9U3jX3CLv-sCtp9Hs8sXtQb4A`
- **URL:** https://docs.google.com/spreadsheets/d/1zf-EtU1npDkT_Ljeco9U3jX3CLv-sCtp9Hs8sXtQb4A/edit
- **Tabs already created & formatted:**
  - `Contact Inquiries`
  - `Karate`
  - `Taekwondo`
  - `Both (Dual Track)`

---

## Segregated Google Drive Folder Structure (Created Automatically)

```text
Google Drive/
└── Krishna Sports Academy - Submissions/
    ├── Contact Inquiries/
    │   └── INQ-20261224-4821A1B2 - John Doe/
    │       └── submission-details.txt
    ├── Karate/
    │   └── KSA-20261224-5102C3D4 - Aarav Deshmukh/
    │       ├── submission-details.txt
    │       └── Student Photograph_aarav.jpg
    ├── Taekwondo/
    │   └── KSA-20261224-6093E5F6 - Neha Kulkarni/
    │       ├── submission-details.txt
    │       └── ...
    └── Both (Dual Track)/
        └── KSA-20261224-7712G7H8 - Vikram Joshi/
            ├── submission-details.txt
            └── ...
```

Each folder URL is automatically written back into the **`Drive Folder URL`** column of that submission's Google Sheet row and included inside the email sent to `tyrion.mastermind@gmail.com`.

---

## One-Time Setup (2 Minutes)

1. Open your Google Sheet: https://docs.google.com/spreadsheets/d/1zf-EtU1npDkT_Ljeco9U3jX3CLv-sCtp9Hs8sXtQb4A/edit
2. Click **Extensions → Apps Script**.
3. Replace everything in `Code.gs` with the full contents of [`docs/google-apps-script.js`](./google-apps-script.js).
4. Click **Deploy → New deployment → Web app**:
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
5. Click **Deploy**, authorize Google Sheets, Drive, and Mail permissions once, and copy the `/exec` URL.
6. Set these env vars in `.env.local` **and** in **Vercel → Project Settings → Environment Variables**:
   ```env
   CONTACT_RECIPIENT_EMAIL=tyrion.mastermind@gmail.com
   GOOGLE_SHEETS_WEBHOOK_URL=https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec
   SEND_EMAIL_VIA_APPS_SCRIPT=true
   ```
7. Redeploy on Vercel.

*(If you already deployed an older version of `google-apps-script.js`, click **Deploy → Manage deployments → Edit → New version → Deploy** so the existing URL picks up the Drive + multi-tab upgrade!)*

---

## Optional Dedicated Free Email Providers

If you prefer sending email via SMTP / API instead of Apps Script `MailApp`, add **any one** from `.env.example` (`SMTP_USER`/`SMTP_PASS`, `WEB3FORMS_ACCESS_KEY`, or `FORMSUBMIT_ENABLED=true`). The backend dispatcher automatically avoids duplicate emails.
