import { auth } from '@clerk/nextjs/server'
import sql from '@/lib/db'

export async function PATCH(req, { params }) {
  await auth.protect()
  const body = await req.json()
  const { id } = await params

  // Quick column-only move
  if (Object.keys(body).length === 1 && body.column !== undefined) {
    await sql`UPDATE tasks SET "column" = ${body.column} WHERE id = ${id}`
  } else {
    await sql`
      UPDATE tasks SET
        title       = ${body.title},
        description = ${body.description ?? null},
        "column"    = ${body.column},
        assignee_id = ${body.assignee_id ?? null},
        priority    = ${body.priority    ?? 'medium'},
        due_date    = ${body.due_date    ?? null},
        tags        = ${body.tags        ?? []}
      WHERE id = ${id}
    `
  }
  return Response.json({ ok: true })
}

export async function DELETE(_req, { params }) {
  await auth.protect()
  const { id } = await params
  await sql`DELETE FROM tasks WHERE id = ${id}`
  return Response.json({ ok: true })
}
