# ResumeIQ — AI-Powered Resume Analyzer & Career Recommendation System

A full-stack web application that analyzes resumes with AI, scores them, visualizes results with charts, recommends careers, and shows live job listings.

---

## Tech Stack

| Layer     | Technology                                              |
|-----------|--------------------------------------------------------|
| Frontend  | React 18, Vite, TailwindCSS, Framer Motion, Recharts   |
| Backend   | Node.js, Express, Prisma ORM, Zod, Multer              |
| Database  | SQLite (dev) / PostgreSQL (Docker/prod)                |
| AI        | OpenAI GPT-4o-mini (mock fallback when no key)         |
| Auth      | JWT + bcrypt + Google OAuth (ID token flow)            |
| Jobs      | Adzuna API                                             |

---

## Quick Start (Local Dev)

### 1. Prerequisites
- Node.js 18+
- npm 9+

### 2. Clone and install

```bash
git clone <repo-url>
cd resumeiq
```

**Server:**
```bash
cd server
cp .env.example .env
# Edit .env — add your API keys (see section below)
npm install
npx prisma migrate dev --name init
node prisma/seed.js
npm run dev
```

**Client (new terminal):**
```bash
cd client
cp .env.example .env
# Edit .env — add VITE_GOOGLE_CLIENT_ID if using Google auth
npm install
npm run dev
```

App runs at: http://localhost:5173

---

## Demo Credentials

| Role  | Email                  | Password    |
|-------|------------------------|-------------|
| User  | demo@resumeiq.dev      | password123 |
| Admin | admin@example.com      | admin123    |

Public report (no login needed): http://localhost:5173/report/seed-public-report-uuid-001

---

## Environment Variables

### server/.env

| Variable          | Required | Where to get it                                          |
|-------------------|----------|----------------------------------------------------------|
| `DATABASE_URL`    | Yes      | SQLite: `file:./dev.db` (default) / PostgreSQL URL      |
| `JWT_SECRET`      | Yes      | Any long random string                                   |
| `OPENAI_API_KEY`  | No*      | https://platform.openai.com/api-keys                    |
| `GOOGLE_CLIENT_ID`| No*      | https://console.cloud.google.com/apis/credentials       |
| `ADZUNA_APP_ID`   | No*      | https://developer.adzuna.com                            |
| `ADZUNA_APP_KEY`  | No*      | https://developer.adzuna.com                            |
| `ADMIN_EMAIL`     | No       | Your admin email                                        |

\* Without OpenAI key → realistic mock analysis is returned.  
\* Without Adzuna keys → Jobs page returns empty results (not a crash).  
\* Without Google Client ID → Google sign-in button is disabled.

### client/.env

| Variable               | Required | Description                              |
|------------------------|----------|------------------------------------------|
| `VITE_API_URL`         | Yes      | `http://localhost:5000/api`              |
| `VITE_GOOGLE_CLIENT_ID`| No       | Same as server GOOGLE_CLIENT_ID          |

---

## Run Tests

```bash
cd server
npm test
```

24 tests covering: register, login, Google auth, text import, analysis, public report, careers.

---

## Docker (Full Stack with PostgreSQL)

Create a `.env` file at the project root:

```env
JWT_SECRET=your-secret-here
OPENAI_API_KEY=sk-...
GOOGLE_CLIENT_ID=...apps.googleusercontent.com
VITE_GOOGLE_CLIENT_ID=...apps.googleusercontent.com
ADZUNA_APP_ID=...
ADZUNA_APP_KEY=...
ADMIN_EMAIL=admin@example.com
```

Then:

```bash
docker compose up --build
```

| Service  | URL                          |
|----------|------------------------------|
| Client   | http://localhost:5173        |
| Server   | http://localhost:5000        |
| Postgres | localhost:5432               |

---

## Features

### Authentication
- Email/password registration and login
- Google Sign-In (ID token flow via Google Identity Services)
- Link/unlink Google to an existing password account
- Cannot unlink last auth provider

### Resume Import (4 methods → same analysis pipeline)
- **Upload File** — drag-drop PDF/DOCX (max 5 MB)
- **Paste Text** — min 200 chars, max 50,000
- **Import URL** — fetch PDF/DOCX from URL with SSRF protection
- **Previous Resumes** — reuse any past upload

### AI Analysis (GPT-4o-mini)
Returns 20+ data points:
- Overall, ATS, and Readiness scores (0–100)
- Readiness breakdown (5 dimensions)
- Section scores and feedback (6 sections)
- Skills by importance with in-resume vs missing
- Keyword density table
- Skill gap with learning links
- 5 career recommendations with salary ranges (India + US)
- Improvement suggestions

### Visualizations (Recharts + Framer Motion)
- Animated circular score rings
- Semi-circle readiness gauge with needle
- Skill radar chart (current vs required)
- Horizontal breakdown bars (color-coded)
- Section score bar chart
- Keyword density table with status badges
- Dashboard: score history line chart + skill frequency bar chart

### Live Jobs
- Adzuna API integration (real listings)
- Search by keywords + location
- "Jobs For Me" uses your top skills from latest analysis
- Apply button opens listing in new tab

### Reports
- PDF export via jsPDF (all scores, charts as data, suggestions)
- Shareable public link `/report/:uuid` — no sign-in required

### Admin Panel
- View all users, resume count, analysis count
- Protected by `isAdmin` flag or `ADMIN_EMAIL` env var

---

## Project Structure

```
resumeiq/
├── client/                 React + Vite frontend
│   └── src/
│       ├── pages/          10 pages
│       ├── components/     13 reusable components
│       ├── hooks/          useAuth, useAnalysis
│       └── lib/            api client, PDF export
├── server/                 Node.js + Express backend
│   ├── src/
│   │   ├── routes/         6 route files
│   │   ├── controllers/    5 controllers
│   │   ├── services/       AI, parse, jobs, Google auth
│   │   ├── middleware/     auth, upload, error
│   │   └── validators/     Zod schemas
│   ├── prisma/             Schema + seed
│   └── tests/              24 Jest + Supertest tests
├── samples/                Sample resume text
├── docker-compose.yml
└── postman-collection.json
```

---

## Known Limitations

- **Adzuna India coverage**: Adzuna's India (`in`) index has fewer listings than the UK/US. Try `gb` or `us` as the country code for more results.
- **Free Adzuna tier**: 250 requests/month on the free plan.
- **OpenAI rate limits**: GPT-4o-mini requests are retried once on failure, then return a friendly error toast.
- **SQLite in dev**: SQLite doesn't support `String[]` arrays natively — `authProviders` is stored as a JSON string and parsed in code.
- **Google OAuth**: Requires a configured OAuth consent screen and an authorised JavaScript origin in Google Cloud Console.
- **PDF text extraction**: Scanned/image-only PDFs return no text — user sees a helpful error message.
