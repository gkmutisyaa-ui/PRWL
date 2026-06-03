# KenyaWorks 🇰🇪

> The Kenyan work marketplace — for skilled professionals and fundis alike.

## Stack
- **Frontend**: React + Vite
- **Backend**: Supabase (auth, database, RLS)
- **Styling**: Custom CSS design system

## Pages
| Page | Route | Description |
|---|---|---|
| Home | `/` | Landing page with search, categories, jobs |
| Jobs | `/jobs` | Browse & filter all jobs |
| Job detail | `/jobs/:id` | Full job info + proposal form |
| Workers | `/workers` | Browse & filter workers |
| Worker profile | `/workers/:id` | Full profile with reviews |
| Post a job | `/post-job` | 3-step job posting (auth required) |
| Dashboard | `/dashboard` | Overview, jobs, proposals, profile edit |
| Auth | `/auth` | Login & signup |

## Database (Supabase)
Tables: `profiles`, `jobs`, `applications`, `messages`, `reviews`, `transactions`, `notifications`

## Setup

```bash
# 1. Install dependencies
npm install

# 2. The .env file is already configured with your Supabase project
# If you need to update it, edit .env

# 3. Run locally
npm run dev

# 4. Build for production
npm run build
```

## Deploy to Vercel
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

Add these environment variables in Vercel dashboard:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

## Features
- ✅ Auth (signup/login with Supabase)
- ✅ Job posting (3-step form)
- ✅ Job browsing with filters (county, category, type, pay)
- ✅ Worker profiles
- ✅ Proposal submission
- ✅ Client dashboard (manage jobs)
- ✅ Worker dashboard (track proposals)
- ✅ Profile editing
- ✅ Fundi + Professional worker types
- ✅ All 47 counties
- ✅ KES pricing

## Coming next
- 💬 Real-time messaging
- 🔔 Notifications
- ⭐ Reviews after job completion
- 💳 M-Pesa payment integration
- 📱 Mobile app (React Native)
