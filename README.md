# Mazain Solution — Student Portal

Monorepo for `student.mazainsolution.com` and the new admin pages that get
merged into `portal.mazainsolution.com`. See the full build guide for the
complete spec — this README just covers setup and where things stand.

## Structure

```
student-app/       -> deploys as its own site: student.mazainsolution.com
admin-pages/        -> merged into the existing portal later (Arslan)
supabase/functions/  -> Edge Functions shared by both frontends
supabase/database/schema.sql -> run this in your own dev Supabase project
```

## Setup

1. Create your own free Supabase project.
2. Open the SQL Editor and run `supabase/database/schema.sql` — this
   creates all 7 tables (4 existing + 3 new) and seeds one test student
   (`ali.raza`).
3. In the Supabase dashboard, add an Edge Function secret
   `STUDENT_SESSION_JWT_SECRET` (any long random string) — `student-login`
   uses it to sign session tokens.
4. `cd student-app && cp .env.example .env` and fill in your project's URL
   and anon key from Project Settings -> API.
5. `npm install && npm run dev` inside `student-app/`.
6. Deploy the Edge Functions with the Supabase CLI:
   `supabase functions deploy student-login` (repeat per function as each
   phase builds it).

## Phase status

- [x] Phase 1 — Login & session (this commit)
- [ ] Phase 2 — Profile & attendance
- [x] Phase 3 — Courses, fees & due-date alerts
- [ ] Phase 4 — Edit-request workflow
- [ ] Phase 5 — Admin login management & certificate issuing
- [ ] Phase 6 — Certificate download
- [ ] Phase 7 — Extra polish

Per the guide's Golden Rule 2: don't start the next phase until the
current one is fully complete and pushed.
