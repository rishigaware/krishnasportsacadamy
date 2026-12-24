# Krishna Sports Academy — Next.js Frontend & CMS Platform

A premium, modern martial arts academy website and complete frontend CMS / Admin Dashboard built with **Next.js (App Router, JavaScript)**, **Tailwind CSS**, **Axios**, **Lucide React**, **React Hook Form**, and **Recharts**. Ready for instant **Vercel** deployment.

> **Frontend-Only Demo Notice:** No backend server is connected. Editable CMS content, theme settings, and mock admissions persist in browser `localStorage` via an abstracted service layer. Uploaded documents in the admission form are previewed **locally in the browser only** and are never transmitted to a server or persisted as binary blobs in `localStorage`. Admin login is a **mock UI demonstration** and is not secure production authentication.

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:3000` for the public website, or `http://localhost:3000/admin/login` for the demo admin dashboard.

## Project Structure

```text
src/
├── app/
│   ├── layout.js                 # Root layout, Google Fonts, AppProviders
│   ├── globals.css               # Tailwind layers & CSS theme variables
│   ├── (public)/                 # Public website routes
│   │   ├── layout.js             # Header, Footer, WhatsApp float
│   │   ├── page.js               # CMS-driven Homepage
│   │   ├── about/page.js         # About, Mission/Vision, Instructors, Achievements
│   │   ├── courses/page.js       # Karate, Taekwondo & Dual Track details
│   │   ├── admission/page.js     # Multi-section admission form + local doc preview
│   │   ├── gallery/page.js       # Category filters, lightbox, video reels
│   │   └── contact/page.js       # Info, map embed, form, WhatsApp, socials
│   └── admin/                    # Admin dashboard routes
│       ├── layout.js             # Auth-guarded responsive shell
│       ├── login/page.js         # Mock admin login
│       ├── forgot-password/page.js
│       ├── dashboard/page.js     # Stats, Recharts analytics, activity
│       ├── admissions/page.js    # Search, filters, previews, notes, CSV export
│       ├── cms/page.js           # Complete Website CMS (8 modules)
│       ├── theme/page.js         # Live Theme Customizer + global CSS vars
│       ├── profile/page.js       # Demo admin profile + reset all data
│       └── change-password/page.js
├── components/
│   ├── common/                   # LogoMark, Modal, StatusBadge, DynamicIcon, SectionHeading, ImageUploadField
│   ├── layout/                   # PublicHeader, PublicFooter, AdminSidebar, AdminTopbar
│   ├── public/                   # DynamicHomeSections, CourseCard, FAQAccordion, AdmissionForm
│   └── admin/cms/                # Homepage, Header, About, Courses, Gallery, Testimonials, Contact, Footer editors
├── context/                      # AppProviders, ThemeContext, CMSContext, AdmissionsContext, AuthContext, ToastContext
├── hooks/                        # useTheme, useCMS, useAdmissions, useAuth, useToast
├── services/                     # apiClient (Axios), storageService, cmsService, themeService, admissionService, authService
├── mock/                         # defaultCMS, defaultTheme, mockAdmissions, mockAdmin
├── config/                       # appConfig
└── utils/                        # csvExport, formatters, validators, themeVars
```

## Connecting a Real Backend Later

1. Copy `.env.example` to `.env.local` (or set variables in Vercel Project Settings).
2. Set `NEXT_PUBLIC_USE_MOCK_API=false` and `NEXT_PUBLIC_API_BASE_URL=https://api.your-domain.com/api/v1`.
3. Update the auth interceptor in `src/services/apiClient.js` and replace mock authentication with real server-side sessions (HttpOnly cookies / OAuth / JWT).
4. Replace `storageService` calls inside `src/services/*Service.js` — components remain untouched.

## Deploying to Vercel

1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import into Vercel — `vercel.json` configures Next.js and security headers automatically.
3. Click **Deploy**.
