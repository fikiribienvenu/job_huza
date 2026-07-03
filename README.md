# jobHuza — AI Recruitment Screening System

Full-stack recruitment platform with Super Admin, HR portal, and public job board.

## Architecture

```
jobhuza/
├── backend/     Node.js + Express + TypeScript + MongoDB + Gemini AI
└── frontend/    Next.js 14 + Tailwind CSS + TypeScript
```

## Roles

| Role        | Access                                                          |
|-------------|------------------------------------------------------------------|
| Super Admin | Approve/suspend HRs, manage subscriptions, platform analytics   |
| HR          | Post jobs, upload CVs, run AI screening (requires active sub)   |
| Public      | Browse jobs, apply with CV (no login required)                  |

## Quick Start

### 1. Backend

```bash
cd backend
cp .env.example .env          # Fill in MONGO_URI and GEMINI_API_KEY
npm install
npm run dev                   # Starts on :5000, seeds super admin
```

### 2. Frontend

```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev                   # Starts on :3000
```

## Default Super Admin

```
Email:    admin@jobhuza.com
Password: Admin@JobHuza2024!
Login:    http://localhost:3000/admin/login
```

## Key Routes

### Public
- `GET /jobs` — public job board
- `GET /jobs/:id/apply` — apply with CV

### HR Portal
- `POST /auth/register` — HR self-registration
- `POST /auth/login` — login
- `/dashboard` — HR dashboard
- `/jobs` — manage jobs
- `/candidates/upload` — bulk import CVs
- `/results/[jobId]` — AI screening results

### Admin Portal
- `/admin/login` — super admin login
- `/admin/dashboard` — platform stats
- `/admin/hrs` — manage all HR accounts
- `/admin/hrs/:id` — approve/suspend + subscription management

## HR Onboarding Flow

```
HR registers → Status: pending
→ Admin sees notification
→ Admin confirms payment → Approve with plan + duration
→ HR status: active → can post jobs, upload CVs, run screening
→ Published jobs appear on public board
→ Candidates apply → CV goes to HR's candidates pool
→ HR runs AI screening → Gemini ranks candidates
```

## Subscription Plans

| Plan          | Jobs | Screenings |
|---------------|------|------------|
| Basic         | 5    | 50         |
| Professional  | 20   | 200        |
| Enterprise    | ∞    | ∞          |

## Environment Variables

### Backend `.env`
```
PORT=5000
MONGO_URI=mongodb+srv://...
GEMINI_API_KEY=...
JWT_SECRET=...
SUPER_ADMIN_EMAIL=admin@jobhuza.com
SUPER_ADMIN_PASSWORD=Admin@JobHuza2024!
FRONTEND_URL=http://localhost:3000
```

### Frontend `.env.local`
```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```
