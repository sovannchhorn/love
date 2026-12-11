# Our Forever — Sievmey ❤️ Sovann (since 22 Oct 2025)

React + Vite frontend with an Express API backed by Supabase (Postgres + Storage) for Vercel deployment, plus a local JSON/`uploads/` fallback for offline local development.

## Run locally
1. Install Node.js 22+.
2. `npm install`
3. Optional: copy `.env.example` to `.env` and fill in your Supabase credentials (without `.env`, local dev uses `data.json` and `uploads/`).
4. `npm run dev`, then open http://localhost:5173

## Deploy on Vercel + Supabase
1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** in Supabase and run [`supabase/schema.sql`](supabase/schema.sql) to create the `photos`, `songs`, `letters`, and `story` tables.
3. In Vercel Project Settings → **Environment Variables**, add:
   - `SUPABASE_URL` (Project URL)
   - `SUPABASE_SERVICE_ROLE_KEY` (Service role secret key)
4. Redeploy on Vercel. The `uploads` storage bucket and initial `story`/`letters` rows are created automatically on first request.
