import { auth } from '@clerk/nextjs/server'
import sql from '@/lib/db'

export async function PATCH(req, { params }) {
  await auth.protect()
  const b = await req.json()
  const { id } = await params

  await sql`
    UPDATE projects SET
      name           = ${b.name},
      description    = ${b.description ?? null},
      mentor_id      = ${b.mentor_id ?? null},
      member_ids     = ${b.member_ids ?? []},
      status         = ${b.status ?? 'idea'},
      idea_date      = ${b.idea_date || null},
      start_date     = ${b.start_date || null},
      target_date    = ${b.target_date || null},
      completed_date = ${b.completed_date || null},
      tech_stack     = ${b.tech_stack ?? []},
      repo_url       = ${b.repo_url ?? null},
      progress       = ${b.progress ?? 0}
    WHERE id = ${id}
  `
  return Response.json({ ok: true })
}

export async function DELETE(_req, { params }) {
  await auth.protect()
  const { id } = await params
  await sql`DELETE FROM projects WHERE id = ${id}`
  return Response.json({ ok: true })
}
