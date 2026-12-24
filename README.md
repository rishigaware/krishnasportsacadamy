# Krishna Sports Academy

Repository organized into separate `frontend/` and `backend/` folders.

## Folder Structure

```text
.
├── frontend/   # Next.js 15 (App Router, JavaScript) website, Admin Dashboard, CMS & /api/contact route
└── backend/    # Reserved for future standalone backend API service
```

## Running the Frontend Locally

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000` (public website) or `http://localhost:3000/admin/login` (admin CMS demo).

## Vercel Deployment

When deploying on Vercel, set **Root Directory** to `frontend` in **Project Settings → General**.

See [`frontend/README.md`](./frontend/README.md) for architecture details and [`frontend/docs/CONTACT_INTEGRATION.md`](./frontend/docs/CONTACT_INTEGRATION.md) for configuring contact form emails (`admin@techyugam.com`) and Google Sheets storage.
