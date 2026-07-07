import { auth } from '@clerk/nextjs/server'
import sql from '@/lib/db'

export async function GET() {
  await auth.protect()
  const tasks = await sql`
    SELECT id, title, description, "column", assignee_id, priority,
           due_date, tags, created_by, created_at
    FROM tasks
    ORDER BY created_at DESC
  `
  return Response.json(tasks)
}

export async function POST(req) {
  const { userId } = await auth.protect()
  const body = await req.json()
  const { title, description, column, assignee_id, priority, due_date, tags } = body

  if (!title) return Response.json({ error: 'title required' }, { status: 400 })

  const id = 't_' + Date.now()
  await sql`
    INSERT INTO tasks (id, title, description, "column", assignee_id, priority, due_date, tags, created_by)
    VALUES (
      ${id}, ${title}, ${description || null}, ${column || 'todo'},
      ${assignee_id || null}, ${priority || 'medium'},
      ${due_date || null}, ${tags || []}, ${userId}
    )
  `
  return Response.json({ id }, { status: 201 })
}
