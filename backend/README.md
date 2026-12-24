# Krishna Sports Academy — Backend

This folder is reserved for the future standalone backend API (e.g., Node.js / Express, NestJS, or Django REST) to replace the frontend mock services in `frontend/src/services/`.

## Planned Integration Points

When your backend API is ready, point the frontend to it via environment variables in `frontend/.env.local` and Vercel:

```env
NEXT_PUBLIC_USE_MOCK_API=false
NEXT_PUBLIC_API_BASE_URL=https://api.your-domain.com/api/v1
```

Suggested API modules matching `frontend/src/services/`:
- `/api/v1/auth` — Secure session authentication (replace mock login)
- `/api/v1/cms` — Persistent website CMS content
- `/api/v1/theme` — Published & draft theme settings
- `/api/v1/admissions` — Admissions CRUD & secure document uploads
- `/api/v1/inquiries` — Contact inquiries (currently handled by `frontend/src/app/api/contact/route.js`)
