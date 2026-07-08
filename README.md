# Spaceship Logistics Dashboard (Frontend)

Next.js frontend for the AI-powered logistics analytics dashboard. KPI dashboards, Ask AI chat with streaming, and Google SSO.

**Deploy target:** [Vercel](https://vercel.com)  
**Backend:** FastAPI on Railway (separate repository)

---

## Features

- Operations dashboard with KPI cards and Recharts visualizations
- Ask AI — ChatGPT-style interface with conversation history
- SSE streaming for assistant replies
- Google Sign-In (SSO)
- Responsive UI with Tailwind CSS

---

## Quick Start (Local)

### Prerequisites

- Node.js 18+ (Node 22 recommended — see `.nvmrc`)
- Backend API running (see backend repo README)

### Setup

```bash
nvm use 22          # optional
npm install
cp .env.example .env.local
# Edit .env.local — set NEXT_PUBLIC_API_URL and NEXT_PUBLIC_GOOGLE_CLIENT_ID
npm run dev
```

Open **http://localhost:3001** and sign in with Google.

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_API_URL` | Yes | Backend API URL (e.g. `http://localhost:8001` or Railway URL) |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Yes | Google OAuth client ID (same as backend) |

All frontend env vars must be prefixed with `NEXT_PUBLIC_` to be available in the browser.

---

## Deploy to Vercel

### 1. Create a GitHub repo

```bash
git init && git add . && git commit -m "Initial release"
git remote add origin https://github.com/YOUR_USER/spaceship-logistics-dashboard.git
git push -u origin main
```

Ensure `.env.local` is never committed.

### 2. Import to Vercel

1. Go to [vercel.com/new](https://vercel.com/new)
2. Import your **frontend** GitHub repository
3. Framework preset: **Next.js** (auto-detected)
4. Root directory: `/` (this folder is the whole repo)
5. Set environment variables:

   | Variable | Value |
   |----------|-------|
   | `NEXT_PUBLIC_API_URL` | Railway backend URL (e.g. `https://spaceship-api.up.railway.app`) |
   | `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Google OAuth client ID |

6. Deploy

### 3. Google OAuth (Production)

In [Google Cloud Console → Credentials](https://console.cloud.google.com/apis/credentials):

1. Edit your OAuth 2.0 Web client
2. Add **Authorized JavaScript origins:**
   - `https://your-app.vercel.app` (your Vercel production URL)
   - `http://localhost:3001` (local dev)
3. Scopes: `openid`, `email`, `profile`
4. No redirect URI needed for the popup-based sign-in flow

### 4. Backend CORS

Ensure the backend `CORS_ORIGINS` includes your Vercel URL:

```
CORS_ORIGINS=https://your-app.vercel.app
```

### 5. Verify

1. Open your Vercel URL
2. Sign in with Google
3. Dashboard KPIs should load
4. Ask AI should stream responses

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Dev server on port 3001 |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | ESLint |

---

## Project Structure

```
src/
├── app/
│   ├── dashboard/     # KPI dashboard page
│   ├── ask/           # Ask AI page
│   ├── login/         # Google SSO login
│   └── layout.tsx
├── components/
│   ├── QueryChat.tsx
│   ├── ChatSidebar.tsx
│   ├── ChartRenderer.tsx
│   └── ...
└── lib/
    └── api.ts         # API client and auth helpers
```

---

## Related

- **Backend repo:** FastAPI API deployed on Railway (separate GitHub repository)

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| CORS errors | Add Vercel URL to backend `CORS_ORIGINS` |
| Google sign-in fails | Check JS origin in Google Console matches your URL exactly |
| API 401 after login | Verify `NEXT_PUBLIC_API_URL` points to Railway backend |
| Build fails on Vercel | Use Node 18+; check env vars are set in Vercel dashboard |
