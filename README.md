# Mazain Solution — Student Portal

React + TypeScript + Vite + Supabase (Postgres, Auth, Edge Functions) student portal with a separate admin-pages app, sharing one set of backend functions.

## Structure

student-app/ → student-facing app (deploys as student.mazainsolution.com)
admin-pages/ → admin tools (merges into portal.mazainsolution.com later)
supabase/ → shared Edge Functions + database schema

## Setup

1. Create a Supabase project (your own, for dev).
2. Run the schema — Supabase Dashboard → SQL Editor → paste and run supabase/database/schema.sql.
3. Set one secret — Dashboard → Edge Functions → Manage secrets → add STUDENT_SESSION_JWT_SECRET (any long random string).
4. Env files — in both student-app/ and admin-pages/, run: cp .env.example .env
   Then fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY from Project Settings → API.
5. Install & run each app:
   cd student-app && npm install && npm run dev     (localhost:5173)
   cd admin-pages && npm install && npm run dev      (localhost:5174)
6. Deploy Edge Functions:
   npx supabase functions deploy <function-name> --project-ref <your-ref>
   Important: after deploying any function for the first time, go to Dashboard → Edge Functions → that function → Settings → turn off "Enforce JWT Verification". Every function does its own auth check in code, so the platform's check is redundant and actually breaks things (CORS preflights fail if it's left on). This has to be done manually per function — it doesn't always take effect from config.toml alone.
7. Create a test admin login — Dashboard → Authentication → Users → Add user (any email/password) — used to sign into admin-pages.

## Notes

- Student sessions use a custom signed token (sessionStorage), not Supabase Auth — that's what student-login issues.
- Admin sessions use real Supabase Auth (supabase.auth.signInWithPassword).
- Seed test student: username ali.raza.
