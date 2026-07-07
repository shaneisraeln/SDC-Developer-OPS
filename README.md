# SDC Operations Portal

Internal operations portal for the **Student Developers Cell (SDC), CIT** — team directory, attendance, meeting minutes, a task board, and project tracking.

Built with **Next.js 15** (App Router), **Clerk** authentication, and a **Neon** (Postgres) database.

## Features

- **Dashboard** — greeting, stats, quick links
- **Attendance** — record meetings and mark attendance (admins only)
- **Minutes** — meeting minutes tied to recorded meetings
- **Kanban** — task board with assignees, priorities, due dates
- **Projects** — projects with a mentor + assigned members, status pipeline, dev timeline dates, and progress
- **Team** — members grouped by SDC team (Leadership, Technical, Program Management, Public Relations, Design, Finance)

## Local development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create `.env.local` from the example and fill in your values:
   ```bash
   cp .env.local.example .env.local
   ```
   Required variables:
   - `DATABASE_URL` — Neon (or any Postgres) connection string
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` — from the Clerk dashboard
3. Create the tables and seed members + sample projects:
   ```bash
   node scripts/seed.mjs
   ```
4. Run the dev server:
   ```bash
   npm run dev
   ```
   Open http://localhost:3000.

## Admin access

Members marked as admins in `lib/membersData.js` can record attendance and create/edit projects. Admin is matched by the signed-in user's Clerk first name against the roster.

## Deployment

Deployable to Vercel. Set the same environment variables (`DATABASE_URL`, `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`) in the project settings.
