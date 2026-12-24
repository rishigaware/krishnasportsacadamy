# Krishna Sports Academy — Backend API Documentation

**Production Base URL:** `https://krishnasportsacadamy.vercel.app/api`  
**Database:** Google Sheets (`1zf-EtU1npDkT_Ljeco9U3jX3CLv-sCtp9Hs8sXtQb4A`)  
**File Storage:** Google Drive (`Krishna Sports Academy - Submissions/`)  
**Auth:** Single Super Admin — HMAC-SHA256 signed `HttpOnly` cookie (`ksa_admin_session`)

---

## System Health

### `GET /api/health`
Public diagnostic check confirming backend configuration status (never leaks secrets).

**Response (`200`):**
```json
{
  "ok": true,
  "service": "Krishna Sports Academy Backend API",
  "database": "Google Sheets",
  "fileStorage": "Google Drive",
  "sheetsConfigured": true,
  "adminAuthConfigured": true,
  "recipientConfigured": true,
  "adminEmailHint": "t***@gmail.com"
}
```

---

## Super Admin Authentication

| Endpoint | Method | Auth | Description |
| :--- | :--- | :--- | :--- |
| `/api/auth/login` | `POST` | Public | Verifies `ADMIN_EMAIL` + `ADMIN_PASSWORD` / `ADMIN_PASSWORD_HASH` and sets `HttpOnly` session cookie |
| `/api/auth/logout` | `POST` | Public | Clears the `ksa_admin_session` cookie |
| `/api/auth/me` | `GET` | Public | Returns `{ authenticated, authConfigured, user }` |
| `/api/auth/profile` | `PUT` | Super Admin | Updates display profile inside `Admin_Profile` sheet tab (never passwords) |
| `/api/auth/forgot-password` | `POST` | Public | Emails rotation instructions to `ADMIN_EMAIL` via Apps Script |
| `/api/auth/change-password` | `POST` | Super Admin | Verifies current password and returns a salted `scrypt` `ADMIN_PASSWORD_HASH` for Vercel |

---

## Website CMS APIs (`CMS_Data` Sheet Tab)

| Endpoint | Method | Auth | Description |
| :--- | :--- | :--- | :--- |
| `/api/cms` | `GET` | Public | Returns merged live CMS JSON (`Cache-Control: no-store`) |
| `/api/cms` | `PUT` | Super Admin | Upserts each CMS section (`header`, `hero`, `homeSections`, `about`, `courses`, `gallery`, `testimonials`, `contact`, `footer`) as its own row in `CMS_Data` |
| `/api/cms/reset` | `POST` | Super Admin | Clears `CMS_Data` so the site returns to defaults |

---

## Theme Customization APIs (`Theme_Config` Sheet Tab)

| Endpoint | Method | Auth | Description |
| :--- | :--- | :--- | :--- |
| `/api/theme` | `GET` | Public | Returns published global theme (and draft if saved) |
| `/api/theme` | `PUT` | Super Admin | Body `{ theme, slot: "published" \| "draft" }` — persists live theme for all visitors |
| `/api/theme/reset` | `POST` | Super Admin | Resets `Theme_Config` to default Crimson Dojo theme |

---

## File Upload API (Google Drive `Website Assets/`)

### `POST /api/upload` *(Super Admin Required)*
Uploads CMS images (logo, hero banner, course image, gallery photo, instructor portrait, testimonial avatar) directly to Google Drive (`Krishna Sports Academy - Submissions / Website Assets/`), marks them viewable by link, and returns an embeddable URL.

**Request Body:**
```json
{
  "fileName": "hero-banner.jpg",
  "contentType": "image/jpeg",
  "dataUrl": "data:image/jpeg;base64,..."
}
```
**Limits:** JPG, PNG, WEBP, or PDF • Max 3 MB

**Response (`200`):**
```json
{
  "ok": true,
  "file": {
    "fileId": "...",
    "name": "1735000000_hero-banner.jpg",
    "url": "https://drive.google.com/thumbnail?id=...&sz=w1600",
    "viewUrl": "https://drive.google.com/file/d/.../view"
  }
}
```

---

## Contact & Admissions APIs

| Endpoint | Method | Auth | Description |
| :--- | :--- | :--- | :--- |
| `/api/contact` | `POST` | Public | Saves to `Contact Inquiries` tab, creates Drive folder, emails `tyrion.mastermind@gmail.com` |
| `/api/admissions` | `POST` | Public | Saves to `Karate` / `Taekwondo` / `Both (Dual Track)` tab (or auto-created custom tab), creates Application Folder in Drive with uploaded docs, sends styled HTML email with clickable `View File ↗` links |
| `/api/admissions` | `GET` | Super Admin | Reads ALL admissions across all course tabs + latest 30 entries from `Activity_Log` |
| `/api/admissions/:id` | `PATCH` | Super Admin | Updates `status` (`New`, `Under Review`, `Approved`, `Rejected`) and/or `internalNotes` |
| `/api/admissions/:id` | `DELETE` | Super Admin | Deletes matching admission row from its course tab |

---

## Standard Error Codes
- `400 Bad Request` — Missing/invalid fields or unsupported file type/size
- `401 Unauthorized` — Missing, expired, or invalid Super Admin session cookie
- `502 Bad Gateway` — Upstream Google Apps Script webhook error
- `503 Service Unavailable` — Missing required server env vars (`GOOGLE_SHEETS_WEBHOOK_URL` or `ADMIN_PASSWORD`)
