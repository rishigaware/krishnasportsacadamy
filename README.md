# Krishna Sports Academy — Full-Stack Next.js Website & CMS

A modern martial arts academy website with a complete Admin Dashboard, Content Management System (CMS), Live Theme Customizer, Admission Management, and serverless **Next.js API Routes** — structured for instant **Vercel** deployment.

## Standard Full-Stack Next.js Folder Structure

```text
.
├── docs/
│   ├── CONTACT_INTEGRATION.md    # Setup guide for email (tyrion.mastermind@gmail.com) + Google Sheets
│   └── google-apps-script.js     # Free Google Sheets + MailApp webhook script
├── public/
│   └── images/                   # Academy martial arts imagery
├── src/
│   ├── app/
│   │   ├── layout.js             # Root layout, Google Fonts, AppProviders
│   │   ├── globals.css           # Tailwind layers & dynamic CSS theme variables
│   │   ├── (public)/             # Public website pages
│   │   │   ├── layout.js         # Header, Footer, WhatsApp float button
│   │   │   ├── page.js           # CMS-driven Homepage
│   │   │   ├── about/page.js     # About, Mission/Vision, Instructors, Achievements
│   │   │   ├── courses/page.js   # Karate, Taekwondo & Dual Track
│   │   │   ├── admission/page.js # Multi-section form + local file previews
│   │   │   ├── gallery/page.js   # Filters, lightbox & video reels
│   │   │   └── contact/page.js   # Contact info, map, WhatsApp, form
│   │   ├── admin/                # Admin dashboard & CMS
│   │   │   ├── layout.js         # Guarded admin shell
│   │   │   ├── login/page.js     # Mock demo login
│   │   │   ├── forgot-password/page.js
│   │   │   ├── dashboard/page.js # KPIs, Recharts analytics, activity
│   │   │   ├── admissions/page.js# Filters, doc previews, notes, CSV export
│   │   │   ├── cms/page.js       # 8-tab Website CMS
│   │   │   ├── theme/page.js     # Live Theme Customizer
│   │   │   ├── profile/page.js
│   │   │   └── change-password/page.js
│   │   └── api/                  # Serverless Next.js Backend API Routes
│   │       └── contact/route.js  # Sends email to tyrion.mastermind@gmail.com & stores in Google Sheets
│   ├── components/
│   │   ├── common/               # LogoMark, Modal, StatusBadge, DynamicIcon, SectionHeading, ImageUploadField
│   │   ├── layout/               # PublicHeader, PublicFooter, AdminSidebar, AdminTopbar
│   │   ├── public/               # DynamicHomeSections, CourseCard, FAQAccordion, AdmissionForm
│   │   └── admin/cms/            # Homepage, Header, About, Courses, Gallery, Testimonials, Contact, Footer editors
│   ├── context/                  # AppProviders, ThemeContext, CMSContext, AdmissionsContext, AuthContext, ToastContext
│   ├── hooks/                    # useTheme, useCMS, useAdmissions, useAuth, useToast
│   ├── services/                 # apiClient (Axios), storageService, cmsService, themeService, admissionService, authService
│   ├── mock/                     # defaultCMS, defaultTheme, mockAdmissions, mockAdmin
│   ├── config/                   # appConfig
│   └── utils/                    # csvExport, formatters, validators, themeVars
├── .env.example
├── jsconfig.json
├── next.config.mjs
├── package.json
├── postcss.config.mjs
├── tailwind.config.js
└── vercel.json
```

> **Demo Notice:** CMS content, theme settings, and admissions currently use browser `localStorage` via `src/services/`. Uploaded admission documents are previewed locally only and never stored in `localStorage`. Admin login is a frontend demo UI — replace with Auth.js / Clerk / Supabase Auth before production use.

## Quick Start

```bash
npm install
npm run dev
```

- Public Website: `http://localhost:3000`
- Admin Dashboard (Demo): `http://localhost:3000/admin/login`

## Contact Form (Email + Google Sheets)

See [`docs/CONTACT_INTEGRATION.md`](./docs/CONTACT_INTEGRATION.md) for the 2-minute setup to send inquiries to **`tyrion.mastermind@gmail.com`** and store rows in your Google Sheet.

## Deploying to Vercel

1. Push to GitHub.
2. Import into Vercel with the default **Root Directory** (`.`).
3. Add environment variables from `.env.example` (such as `CONTACT_RECIPIENT_EMAIL` and `GOOGLE_SHEETS_WEBHOOK_URL`) in **Project Settings → Environment Variables**.
4. Deploy!
