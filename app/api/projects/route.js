import { auth } from '@clerk/nextjs/server'
import sql from '@/lib/db'

export async function GET() {
  await auth.protect()
  const projects = await sql`
    SELECT id, name, description, mentor_id, member_ids, status,
           idea_date, start_date, target_date, completed_date,
           tech_stack, repo_url, progress, created_by, created_at
    FROM projects
    ORDER BY created_at DESC
  `
  return Response.json(projects)
}

export async function POST(req) {
  const { userId } = await auth.protect()
  const b = await req.json()

  if (!b.name) return Response.json({ error: 'name required' }, { status: 400 })

  const id = 'pr_' + Date.now()
  await sql`
    INSERT INTO projects
      (id, name, description, mentor_id, member_ids, status,
       idea_date, start_date, target_date, completed_date,
       tech_stack, repo_url, progress, created_by)
    VALUES (
      ${id}, ${b.name}, ${b.description || null}, ${b.mentor_id || null},
      ${b.member_ids || []}, ${b.status || 'idea'},
      ${b.idea_date || null}, ${b.start_date || null},
      ${b.target_date || null}, ${b.completed_date || null},
      ${b.tech_stack || []}, ${b.repo_url || null}, ${b.progress || 0}, ${userId}
    )
  `
  return Response.json({ id }, { status: 201 })
}
